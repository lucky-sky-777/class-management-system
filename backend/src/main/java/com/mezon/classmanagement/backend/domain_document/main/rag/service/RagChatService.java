package com.mezon.classmanagement.backend.domain_document.main.rag.service;

import com.mezon.classmanagement.backend.domain.auth.entity.User;
import com.mezon.classmanagement.backend.domain_document.main.rag.dto.reponse.RagChatResponseDto;
import com.mezon.classmanagement.backend.domain_document.main.rag.entity.RagChat;
import com.mezon.classmanagement.backend.domain_document.main.rag.repository.RagChatRepository;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@RequiredArgsConstructor
@Service
public class RagChatService {

	RagChatRepository ragChatRepository;

	@Transactional(readOnly = true)
	public List<RagChat> getRecentHistory(
			Long userId,
			RagChat.Scope scope,
			Long classId,
			Long documentId,
			int limit
	) {
		int safeLimit = Math.max(1, Math.min(limit, 50));
		Pageable pageable = PageRequest.of(0, safeLimit);

		List<RagChat> recentDesc = switch (scope) {
			case DOCUMENT -> {
				if (documentId == null) {
					yield List.of();
				}
				yield ragChatRepository.findByCreatorIdAndScopeAndDocumentIdOrderByCreatedAtDescIdDesc(
						userId, RagChat.Scope.DOCUMENT, documentId, pageable
				);
			}
			case CLASS -> {
				if (classId == null) {
					yield List.of();
				}
				yield ragChatRepository.findByCreatorIdAndScopeAndClassIdOrderByCreatedAtDescIdDesc(
						userId, RagChat.Scope.CLASS, classId, pageable
				);
			}
			case GLOBAL -> ragChatRepository.findByCreatorIdAndScopeOrderByCreatedAtDescIdDesc(
					userId, RagChat.Scope.GLOBAL, pageable
			);
		};

		List<RagChat> chronological = new ArrayList<>(recentDesc);
		Collections.reverse(chronological);
		return chronological;
	}

	@Transactional(readOnly = true)
	public List<RagChatResponseDto> getHistoryDtos(
			Long userId,
			RagChat.Scope scope,
			Long classId,
			Long documentId,
			int limit
	) {
		return getRecentHistory(userId, scope, classId, documentId, limit)
				.stream()
				.map(chat -> RagChatResponseDto.builder()
						.id(chat.getId())
						.question(chat.getQuestion())
						.answer(chat.getAnswer())
						.scope(chat.getScope())
						.classId(chat.getClassId())
						.documentId(chat.getDocumentId())
						.createdAt(chat.getCreatedAt())
						.build())
				.toList();
	}

	@Transactional
	public RagChat saveTurn(
			Long userId,
			RagChat.Scope scope,
			Long classId,
			Long documentId,
			String question,
			String answer
	) {
		Long normalizedClassId = (classId != null && classId > 0) ? classId : null;
		Long normalizedDocId = (documentId != null && documentId > 0) ? documentId : null;

		RagChat chat = RagChat.builder()
				.creator(User.create(userId))
				.scope(scope)
				.classId(normalizedClassId)
				.documentId(normalizedDocId)
				.question(question)
				.answer(answer)
				.build();

		return ragChatRepository.save(chat);
	}

	@Transactional
	public void clearHistory(
			Long userId,
			RagChat.Scope scope,
			Long classId,
			Long documentId
	) {
		switch (scope) {
			case DOCUMENT -> {
				if (documentId != null) {
					ragChatRepository.deleteByCreatorIdAndScopeAndDocumentId(
							userId, RagChat.Scope.DOCUMENT, documentId
					);
				}
			}
			case CLASS -> {
				if (classId != null) {
					ragChatRepository.deleteByCreatorIdAndScopeAndClassId(
							userId, RagChat.Scope.CLASS, classId
					);
				}
			}
			case GLOBAL -> ragChatRepository.deleteByCreatorIdAndScope(
					userId, RagChat.Scope.GLOBAL
			);
		}
	}

}
