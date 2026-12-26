package com.mezon.classmanagement.backend.domain.search.service;

import org.springframework.security.access.prepost.PreAuthorize;
import com.mezon.classmanagement.backend.common.constant.WarningConstant;
import com.mezon.classmanagement.backend.common.exception.entity.GlobalException;
import com.mezon.classmanagement.backend.common.exception.message.SearchExceptionMessage;
import com.mezon.classmanagement.backend.domain.document.projection.DocumentDetailProjection;
import com.mezon.classmanagement.backend.domain.history.search_history.service.SearchHistoryService;
import com.mezon.classmanagement.backend.domain.search.dto.response.SearchResultDto;
import com.mezon.classmanagement.backend.domain.search.projection.SearchMatchProjection;
import com.mezon.classmanagement.backend.domain.search.projection.SearchResultProjection;
import com.mezon.classmanagement.backend.domain.search.repository.SearchRepository;
import com.mezon.classmanagement.backend.infrastructure.document_chunk.projection.DocumentChunkSearchProjection;
import com.mezon.classmanagement.backend.infrastructure.document_chunk.repository.DocumentChunkRepository;
import com.mezon.classmanagement.backend.infrastructure.document_tag.tag.service.TagService;
import com.mezon.classmanagement.backend.infrastructure.embedding.service.EmbeddingService;
import com.mezon.classmanagement.backend.infrastructure.vector.entity.BaseVector;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.function.Function;
import java.util.stream.Collectors;

@SuppressWarnings({WarningConstant.SPELL_CHECKING_INSPECTION})
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@RequiredArgsConstructor
@Service
public class SearchService {

	EmbeddingService embeddingService;
	DocumentChunkRepository documentChunkRepository;

	/*
	 * Chức năng tìm kiếm viết ở đây
	 */

	//======================== LỊCH SỬ TÌM KIẾM =================
	SearchHistoryService searchHistoryService;

	// ================= TÌM KIẾM CHO NGƯỜI DÙNG =================

	private static final int MAX_QUERY_TAGS = 5;
	private static final int MIN_TOKEN_LENGTH = 3;
	private static final int CANDIDATE_FACTOR = 3;
	private static final int SEMANTIC_CHUNK_FACTOR = 10;

	private static final String MODE_SEMANTIC = "semantic";
	private static final String MODE_KEYWORD = "keyword";
	private static final String MODE_EXACT = "exact";
	private static final String MODE_AUTOTAG = "autotag";
	private static final String MODE_HYBRID = "hybrid";

	private static final double RRF_K = 60.0;
	private static final double WEIGHT_EXACT = 2.0;
	private static final double WEIGHT_SEMANTIC = 1.5;
	private static final double WEIGHT_AUTOTAG = 1.2;
	private static final double WEIGHT_KEYWORD = 1.0;

	SearchRepository searchRepository;
	TagService tagService;

	@PreAuthorize("@TokenSecurity.isSelf(#userId) and @ClassSecurity.canSearch(#classId, #directoryId, #documentId)")
	public List<SearchResultProjection> searchForUser(
			Long userId,
			String rawQuery,
			Long classId,
			Long directoryId,
			Long documentId,
			String modeParam,
			Integer limit,
			Double minSimilarity
	) {
		SearchCriteria searchCriteria = SearchCriteria.from(rawQuery, limit, minSimilarity);
		String query = searchCriteria.query();
		int size = searchCriteria.size();
		double minScore = searchCriteria.minScore();
		String mode = (modeParam == null) ? MODE_HYBRID : modeParam.trim().toLowerCase();
		if ((MODE_HYBRID.equals(mode) || MODE_SEMANTIC.equals(mode))
				&& !searchRepository.canUseAi(userId, classId, directoryId, documentId)) mode = MODE_KEYWORD;

		if (MODE_HYBRID.equals(mode)) {
			searchHistoryService.saveAsync(userId, query);
			return hybridSearch(userId, query, classId, directoryId, documentId, size, minScore);
		}

		SearchStrategy searchStrategy = switch (mode) {
			case MODE_SEMANTIC -> () -> {
				// chỉ semantic mới cần gọi Gemini
				float[] embedding = embeddingService.embedSingleQueryText(query).getValues();
				return searchRepository.searchForUser(userId, classId, directoryId, documentId,
						embedding, size * SEMANTIC_CHUNK_FACTOR, minScore);
			};
			// keyword không cần embedding
			case MODE_KEYWORD -> () -> searchRepository.keywordSearchForUser(
					userId, keywordPattern(query), classId, directoryId, documentId, size * CANDIDATE_FACTOR);
			case MODE_EXACT -> () -> searchRepository.exactSearchForUser(
					userId, query, classId, directoryId, documentId, size * CANDIDATE_FACTOR);
			case MODE_AUTOTAG -> () -> searchByTags(
					userId, query, classId, directoryId, documentId, size * CANDIDATE_FACTOR);
			default -> throw new GlobalException(GlobalException.Type.INVALID_REQUEST, SearchExceptionMessage.INVALID_MODE);
		};

		List<SearchMatchProjection> rows = searchStrategy.search();
		searchHistoryService.saveAsync(userId, query);

		List<SearchMatchProjection> matches = SearchResultMerger.dedupeById(rows, size);
		return hydrateResults(userId, matches, null);
	}

	@FunctionalInterface
	private interface SearchStrategy {
		List<SearchMatchProjection> search();
	}

	private String keywordPattern(String query) {
		return "%" + SearchResultMerger.escapeLike(query) + "%";
	}

	private List<SearchMatchProjection> searchByTags(
			Long userId, String query, Long classId, Long directoryId, Long documentId, int candidateLimit
	) {
		List<String> queryTags = extractQueryTags(query);
		return queryTags.isEmpty() ? List.of() : searchRepository.autotagSearchForUser(
				userId, String.join(",", queryTags), classId, directoryId, documentId, candidateLimit);
	}

	private List<String> extractQueryTags(String query) {
		try {
			List<String> tags = tagService.extractTagsWithVnCoreNLP(List.of(query), MAX_QUERY_TAGS);
			if (tags != null && !tags.isEmpty()) {
				return tags.stream()
						.map(tag -> tag.toLowerCase().trim())
						.filter(tag -> !tag.isEmpty())
						.distinct()
						.toList();
			}
		} catch (Exception exception) {
			// tokenizer lỗi -> dùng fallback bên dưới
		}
		// fallback: query ngắn (1-2 từ) có thể ra 0 tag
		return Arrays.stream(query.toLowerCase().split("\\s+"))
				.filter(token -> token.length() >= MIN_TOKEN_LENGTH)
				.distinct()
				.limit(MAX_QUERY_TAGS)
				.toList();
	}

	private List<SearchResultProjection> hybridSearch(
			Long userId,
			String query,
			Long classId,
			Long directoryId,
			Long documentId,
			int size,
			double minScore
	) {
		int candidateLimit = size * CANDIDATE_FACTOR;

		float[] embedding = embeddingService.embedSingleQueryText(query).getValues();

		List<SearchMatchProjection> exactRows = SearchResultMerger.dedupeById(
				searchRepository.exactSearchForUser(
						userId, query,
						classId, directoryId, documentId, candidateLimit
				),
				candidateLimit
		);

		List<SearchMatchProjection> keywordRows = searchRepository.keywordSearchForUser(
				userId, keywordPattern(query),
				classId, directoryId, documentId, candidateLimit
		);

		// semantic trả về chunk-level -> phải gom 1 dòng/tài liệu TRƯỚC khi tính rank
		List<SearchMatchProjection> semanticRows = SearchResultMerger.dedupeById(
				searchRepository.searchForUser(
						userId, classId, directoryId, documentId,
						embedding, size * SEMANTIC_CHUNK_FACTOR, minScore
				),
				candidateLimit
		);

		List<String> queryTags = extractQueryTags(query);
		List<SearchMatchProjection> autotagRows = queryTags.isEmpty()
				? List.of()
				: SearchResultMerger.dedupeById(
				searchRepository.autotagSearchForUser(
						userId, String.join(",", queryTags),
						classId, directoryId, documentId, candidateLimit
				),
				candidateLimit
		);

		Map<Long, Double> rrfScores = new HashMap<>();
		Map<Long, Double> bestContribution = new HashMap<>();
		Map<Long, SearchMatchProjection> bestRows = new HashMap<>();

		SearchResultMerger.mergeRrf(rrfScores, bestContribution, bestRows, exactRows, WEIGHT_EXACT, RRF_K);
		SearchResultMerger.mergeRrf(rrfScores, bestContribution, bestRows, keywordRows, WEIGHT_KEYWORD, RRF_K);
		SearchResultMerger.mergeRrf(rrfScores, bestContribution, bestRows, autotagRows, WEIGHT_AUTOTAG, RRF_K);
		SearchResultMerger.mergeRrf(rrfScores, bestContribution, bestRows, semanticRows, WEIGHT_SEMANTIC, RRF_K);

		List<SearchMatchProjection> topMatches = rrfScores.entrySet().stream()
				.sorted((firstEntry, secondEntry) -> {
					int comparison = Double.compare(secondEntry.getValue(), firstEntry.getValue());
					return (comparison != 0) ? comparison : Long.compare(firstEntry.getKey(), secondEntry.getKey());
				})
				.limit(size)
				.map(entry -> bestRows.get(entry.getKey()))
				.toList();

		return hydrateResults(userId, topMatches, rrfScores);
	}

	private List<SearchResultProjection> hydrateResults(
			Long userId,
			List<SearchMatchProjection> matches,
			Map<Long, Double> scoreOverrides
	) {
		if (matches.isEmpty()) {
			return List.of();
		}
		List<Long> documentIds = matches.stream()
				.map(SearchMatchProjection::getDocumentId)
				.toList();
		Map<Long, DocumentDetailProjection> detailMap = searchRepository
				.findDocumentDetailsByIds(userId, documentIds)
				.stream()
				.collect(Collectors.toMap(
						DocumentDetailProjection::getId,
						Function.identity(),
						(existing, ignored) -> existing
				));
		return matches.stream()
				.map(match -> {
					DocumentDetailProjection documentDetailProjection = detailMap.get(match.getDocumentId());
					if (documentDetailProjection == null) {
						return null;
					}
					Double finalScore = (scoreOverrides != null)
							? scoreOverrides.get(match.getDocumentId())
							: match.getScore();
					return (SearchResultProjection) SearchResultDto.from(documentDetailProjection, match, finalScore);
				})
				.filter(Objects::nonNull)
				.toList();
	}

	//////////

	/*
	 * Mấy hàm ở dưới dùng cho RAG
	 */

	/**
	 * Tìm trong tất cả tài liệu trên hệ thống
	 *
	 * @param query Nội dung tìm kiếm
	 * @param limit Giới hạn tìm kiếm (số chunk tối đa)
	 * @return Danh sách chunk
	 */
	public List<DocumentChunkSearchProjection> searchAll(
			String query,
			int limit
	) {
		// AI tools without a user context may retrieve public content only.
		return searchVisibleChunks(null, null, null, query, limit);
	}

	@PreAuthorize("@TokenSecurity.isSelf(#userId) and @ClassSecurity.canSearch(#classId, null, #documentId)")
	public List<DocumentChunkSearchProjection> searchVisibleChunks(
			Long userId, Long classId, Long documentId, String query, int limit
	) {
		requireAi(userId, classId, documentId);
		float[] embedding = embeddingService.embedSingleQueryText(query).getValues();
		return documentChunkRepository.searchVisibleChunks(userId, classId, documentId, embedding, limit);
	}

	/**
	 * Tìm trong tất cả Tài liệu của một Lớp
	 *
	 * @param classId ID lớp
	 * @param query   Nội dung tìm kiếm
	 * @param limit   Giới hạn tìm kiếm (số chunk tối đa)
	 * @return Danh sách chunk
	 */
	public List<DocumentChunkSearchProjection> searchClass(
			Long classId,
			String query,
			int limit
	) {
		requireAi(null, classId, null);
		BaseVector baseVector = embeddingService.embedSingleQueryText(query);
		float[] queryEmbedding = baseVector.getValues();
		return searchClass(classId, queryEmbedding, limit);
	}

	public List<DocumentChunkSearchProjection> searchClass(
			Long classId,
			float[] queryEmbedding,
			int limit
	) {
		return documentChunkRepository.searchInAllClassDocument(classId, queryEmbedding, limit);
	}

	/**
	 * Tìm trong một Tài liệu cụ thể
	 *
	 * @param documentId ID tài liệu
	 * @param query      Nội dung tìm kiếm
	 * @param limit      Giới hạn tìm kiếm (số chunk tối đa)
	 * @return Danh sách chunk
	 */
	public List<DocumentChunkSearchProjection> searchDocument(
			Long documentId,
			String query,
			int limit
	) {
		requireAi(null, null, documentId);
		BaseVector baseVector = embeddingService.embedSingleQueryText(query);
		float[] queryEmbedding = baseVector.getValues();
		return searchDocument(documentId, queryEmbedding, limit);
	}

	public List<DocumentChunkSearchProjection> searchDocument(
			Long documentId,
			float[] queryEmbedding,
			int limit
	) {
		return documentChunkRepository.searchInOneDocument(documentId, queryEmbedding, limit);
	}

	public void requireAi(Long userId, Long classId, Long documentId) {
		if (!searchRepository.canUseAi(userId, classId, null, documentId)) {
			throw new GlobalException(GlobalException.Type.PERMISSION_DENIED);
		}
	}
}
