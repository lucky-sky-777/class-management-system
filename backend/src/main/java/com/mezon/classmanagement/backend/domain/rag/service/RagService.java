package com.mezon.classmanagement.backend.domain.rag.service;

import com.mezon.classmanagement.backend.common.exception.entity.GlobalException;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.LinkedHashSet;
import java.util.Objects;
import org.springframework.security.access.prepost.PreAuthorize;
import com.mezon.classmanagement.backend.infrastructure.document_chunk.projection.DocumentChunkSearchProjection;
import com.mezon.classmanagement.backend.domain.rag.dto.response.DocumentSourceDto;
import com.mezon.classmanagement.backend.domain.rag.dto.response.RagAnswerResponseDto;
import com.mezon.classmanagement.backend.domain.rag.entity.RagChat;
import com.mezon.classmanagement.backend.domain.rag.projection.RagChatDetailProjection;
import com.mezon.classmanagement.backend.domain.search.service.SearchService;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.stereotype.Service;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.stream.Collectors;

@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@RequiredArgsConstructor
@Service
public class RagService {

	private static final int HISTORY_CONTEXT_TURNS = 6;

	GeminiRagService geminiRagService;
	SearchService searchService;
	HydeService hydeService;
	RagChatService ragChatService;
	int limit = 4;

	@PreAuthorize("@TokenSecurity.isSelf(#userId) and @ClassSecurity.canViewDocumentInClass(#classId, #documentId)")
	public RagAnswerResponseDto askInDocument(
			Long userId,
			Long classId,
			Long documentId,
			String question,
			boolean useHyde
	) throws Exception {
		return ask(userId, RagChat.Scope.DOCUMENT, classId, documentId, question, useHyde);
	}

	@PreAuthorize("@TokenSecurity.isSelf(#userId) and @ClassSecurity.canViewClass(#classId)")
	public RagAnswerResponseDto askInClass(
			Long userId,
			Long classId,
			String question,
			boolean useHyde
	) throws Exception {
		return ask(userId, RagChat.Scope.CLASS, classId, null, question, useHyde);
	}

	@PreAuthorize("@TokenSecurity.isSelf(#userId)")
	public RagAnswerResponseDto askGlobal(
			Long userId,
			String question,
			boolean useHyde
	) throws Exception {
		return ask(userId, RagChat.Scope.GLOBAL, null, null, question, useHyde);
	}

	private RagAnswerResponseDto ask(Long userId, RagChat.Scope scope, Long classId, Long documentId,
			String question, boolean useHyde) throws Exception {
		if (question == null || question.isBlank() || question.length() > 4000) {
			throw new GlobalException(
					GlobalException.Type.INVALID_REQUEST);
		}
		Long contextClass = classId != null && classId == 0 ? null : classId;
		searchService.requireAi(userId, contextClass, documentId);
		var sources = new LinkedHashSet<Long>();
		var history = new ArrayList<RagChatDetailProjection>();
		for (var turn : ragChatService.getRecentHistory(userId, scope, classId, documentId, HISTORY_CONTEXT_TURNS)) {
			var ids = new HashSet<>(ragChatService.sources(userId, turn.getId()));
			if (ids.isEmpty() || ids.size() + sources.size() > 64) continue;
			try {
				ragChatService.requireSources(userId, ids);
				history.add(turn);
				sources.addAll(ids);
			} catch (GlobalException denied) {
				if (denied.getCode() != 403) throw denied;
			}
		}
		String query = useHyde ? hydeService.generateHypotheticalDocument(question) : question;
		var chunks = searchService.searchVisibleChunks(userId, contextClass, documentId, query, limit);
		for (var chunk : chunks) sources.add(Objects.requireNonNull(chunk.getDocumentId()));
		searchService.requireAi(userId, contextClass, documentId);
		ragChatService.requireSources(userId, sources);
		var answer = processChunksAndCallGemini(chunks, question, history);
		ragChatService.saveTurn(userId, scope, classId, documentId, question, answer.getAnswer(), sources);
		return answer;
	}

	private RagAnswerResponseDto ofEmpty(String question) {
		return RagAnswerResponseDto.builder()
				.question(question)
				.answer("Tài liệu hiện tại không đề cập đến thông tin này hoặc đang trong quá trình xử lý.")
				.sources(List.of())
				.build();
	}

	private RagAnswerResponseDto processChunksAndCallGemini(
			List<DocumentChunkSearchProjection> chunkList,
			String question,
			List<RagChatDetailProjection> history
	) throws Exception {
		boolean hasChunks = chunkList != null && !chunkList.isEmpty();
		boolean hasHistory = history != null && !history.isEmpty();

		if (!hasChunks && !hasHistory) {
			return ofEmpty(question);
		}

		List<DocumentChunkSearchProjection> safeChunks = hasChunks ? chunkList : List.of();

		// 1. Trích xuất danh sách nguồn tài liệu độc lập (Lọc trùng an toàn theo ID của Document)
		List<DocumentSourceDto> sources = safeChunks.stream()
				.filter(chunk -> chunk.getDocumentId() != null)
				.collect(Collectors.toMap(
						DocumentChunkSearchProjection::getDocumentId,
						chunk -> DocumentSourceDto.builder()
								.id(chunk.getDocumentId())
								.fileName(chunk.getDocumentFileName())
								.build(),
						(existing, replacement) -> existing,
						LinkedHashMap::new
				))
				.values()
				.stream()
				.toList();

		// 2. Truyền List<DocumentChunkSearchProjection> cùng lịch sử hội thoại vào GeminiRagService
		String answer = geminiRagService.askGeminiRag(question, safeChunks, history);

		// 3. Trả về kết quả hoàn chỉnh kèm sources cho Frontend
		return RagAnswerResponseDto.builder()
				.question(question)
				.answer(answer)
				.sources(sources)
				.build();
	}

}
