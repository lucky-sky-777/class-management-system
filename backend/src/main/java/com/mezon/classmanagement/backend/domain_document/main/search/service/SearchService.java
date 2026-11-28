package com.mezon.classmanagement.backend.domain_document.main.search.service;

import com.mezon.classmanagement.backend.common.constant.WarningConstant;
import com.mezon.classmanagement.backend.domain_document.component.document_chunk.entity.DocumentChunk;
import com.mezon.classmanagement.backend.domain_document.component.document_chunk.repository.DocumentChunkRepository;
import com.mezon.classmanagement.backend.domain_document.component.document_tag.tag.service.TagService;
import com.mezon.classmanagement.backend.domain_document.component.embedding.service.EmbeddingService;
import com.mezon.classmanagement.backend.domain_document.component.vector.entity.BaseVector;
import com.mezon.classmanagement.backend.domain_document.main.document.entity.Document;
import com.mezon.classmanagement.backend.domain_document.main.document.repository.DocumentRepository;
import com.mezon.classmanagement.backend.domain_document.main.search.repository.SearchRepository;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.mezon.classmanagement.backend.common.exeption.entity.GlobalException;
import com.mezon.classmanagement.backend.domain_document.main.search.dto.response.SearchResultDtoProjection;
import com.mezon.classmanagement.backend.domain_document.main.search.repository.SearchRepository;

import java.util.*;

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

	// ================= TÌM KIẾM CHO NGƯỜI DÙNG =================

	private static final int MAX_QUERY_LENGTH = 200;
	private static final int DEFAULT_LIMIT = 10;
	private static final int MAX_LIMIT = 50;
	private static final int CANDIDATE_FACTOR = 3;
	private static final double DEFAULT_MIN_SCORE = 0.65;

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


	public List<SearchResultDtoProjection> searchForUser(
			Long userId,
			String q,
			Long classId,
			Long directoryId,
			Long documentId,
			String modeParam,
			Integer limit,
			Double minSimilarity
	) {
		String query = (q == null) ? "" : q.trim();

		if (query.isEmpty()) {
			throw new GlobalException(
					GlobalException.Type.INVALID_REQUEST,
					"Từ khóa tìm kiếm không được để trống"
			);
		}
		if (query.length() > MAX_QUERY_LENGTH) {
			throw new GlobalException(
					GlobalException.Type.INVALID_REQUEST,
					"Từ khóa tối đa " + MAX_QUERY_LENGTH + " ký tự"
			);
		}

		int size = (limit == null) ? DEFAULT_LIMIT : limit;
		if (size < 1 || size > MAX_LIMIT) {
			throw new GlobalException(
					GlobalException.Type.INVALID_REQUEST,
					"limit phải trong khoảng 1 - " + MAX_LIMIT
			);
		}

		double minScore = (minSimilarity == null) ? DEFAULT_MIN_SCORE : minSimilarity;
		if (minScore < 0 || minScore > 1) {
			throw new GlobalException(
					GlobalException.Type.INVALID_REQUEST,
					"minSimilarity phải trong khoảng 0 - 1"
			);
		}

		String mode = (modeParam == null) ? MODE_HYBRID : modeParam.trim().toLowerCase();
		List<SearchResultDtoProjection> rows;

		if (MODE_SEMANTIC.equals(mode)) {
			// chỉ semantic mới cần gọi Gemini
			float[] embedding = embeddingService.embedSingleQueryText(query).getValues();
			rows = searchRepository.searchForUser(
					userId, classId, directoryId, documentId,
					embedding, size * CANDIDATE_FACTOR, minScore
			);
		} else if (MODE_KEYWORD.equals(mode)) {
			// keyword không cần embedding
			rows = searchRepository.keywordSearchForUser(
					userId, "%" + escapeLike(query) + "%",
					classId, directoryId, documentId, size * CANDIDATE_FACTOR
			);
		} else if (MODE_EXACT.equals(mode)) {
			rows = searchRepository.exactSearchForUser(
					userId, normalizeExact(query),
					classId, directoryId, documentId, size * CANDIDATE_FACTOR
			);
		} else if (MODE_AUTOTAG.equals(mode)) {
			List<String> queryTags = extractQueryTags(query);
			rows = queryTags.isEmpty()
					? List.of()
					: searchRepository.autotagSearchForUser(
					userId,
					String.join(",", queryTags),
					classId, directoryId, documentId,
					size * CANDIDATE_FACTOR
			);
		} else if (MODE_HYBRID.equals(mode)) {
			rows = hybridSearch(userId, query, classId, directoryId, documentId, size, minScore);
		} else {
			throw new GlobalException(
					GlobalException.Type.INVALID_REQUEST,
					"mode phải là semantic, keyword, exact, autotag hoặc hybrid"
			);
		}

		return dedupeById(rows, size);
	}

	private List<SearchResultDtoProjection> dedupeById(
			List<SearchResultDtoProjection> rows,
			int max
	) {
		Set<Long> seen = new HashSet<>();
		List<SearchResultDtoProjection> result = new ArrayList<>();

		for (SearchResultDtoProjection row : rows) {
			if (seen.add(row.getId())) {
				result.add(row);
				if (result.size() >= max) break;
			}
		}
		return result;
	}


	private static String escapeLike(String value) {
		return value
				.replace("\\", "\\\\")
				.replace("%", "\\%")
				.replace("_", "\\_");
	}

	private static String normalizeExact(String value) {
		return value
				.toLowerCase()
				.replaceAll("\\.(pdf|docx?|pptx?|xlsx?|txt|md|csv)$", "")
				.replaceAll("[_\\-]+", " ")
				.replaceAll("\\s+", " ")
				.trim();
	}

	private List<String> extractQueryTags(String query) {
		try {
			List<String> tags = tagService.extractTagsWithVnCoreNLP(List.of(query), 5);
			if (tags != null && !tags.isEmpty()) {
				return tags.stream()
						.map(tag -> tag.toLowerCase().trim())
						.filter(tag -> !tag.isEmpty())
						.distinct()
						.toList();
			}
		} catch (Exception ignored) {
			// tokenizer lỗi -> dùng fallback bên dưới
		}

		// fallback: query ngắn (1-2 từ) có thể ra 0 tag
		return Arrays.stream(query.toLowerCase().split("\\s+"))
				.filter(token -> token.length() >= 3)
				.distinct()
				.limit(5)
				.toList();
	}

	private List<SearchResultDtoProjection> hybridSearch(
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

		List<SearchResultDtoProjection> exactRows = searchRepository.exactSearchForUser(
				userId, normalizeExact(query),
				classId, directoryId, documentId, candidateLimit
		);

		List<SearchResultDtoProjection> keywordRows = searchRepository.keywordSearchForUser(
				userId, "%" + escapeLike(query) + "%",
				classId, directoryId, documentId, candidateLimit
		);

		// semantic trả về chunk-level -> phải gom 1 dòng/tài liệu TRƯỚC khi tính rank
		List<SearchResultDtoProjection> semanticRows = dedupeById(
				searchRepository.searchForUser(
						userId, classId, directoryId, documentId,
						embedding, candidateLimit, minScore
				),
				candidateLimit
		);

		List<String> queryTags = extractQueryTags(query);
		List<SearchResultDtoProjection> autotagRows = queryTags.isEmpty()
				? List.of()
				: searchRepository.autotagSearchForUser(
				userId, String.join(",", queryTags),
				classId, directoryId, documentId, candidateLimit
		);

		Map<Long, Double> rrfScores = new HashMap<>();
		Map<Long, Double> bestContribution = new HashMap<>();
		Map<Long, SearchResultDtoProjection> bestRows = new HashMap<>();

		mergeRrf(rrfScores, bestContribution, bestRows, exactRows, WEIGHT_EXACT);
		mergeRrf(rrfScores, bestContribution, bestRows, keywordRows, WEIGHT_KEYWORD);
		mergeRrf(rrfScores, bestContribution, bestRows, autotagRows, WEIGHT_AUTOTAG);
		mergeRrf(rrfScores, bestContribution, bestRows, semanticRows, WEIGHT_SEMANTIC);

		return rrfScores.entrySet().stream()
				.sorted((a, b) -> {
					int cmp = Double.compare(b.getValue(), a.getValue());
					return (cmp != 0) ? cmp : Long.compare(a.getKey(), b.getKey());
				})
				.limit(size)
				.map(entry -> bestRows.get(entry.getKey()))
				.toList();
	}

	private void mergeRrf(
			Map<Long, Double> rrfScores,
			Map<Long, Double> bestContribution,
			Map<Long, SearchResultDtoProjection> bestRows,
			List<SearchResultDtoProjection> rows,
			double weight
	) {
		for (int i = 0; i < rows.size(); i++) {
			SearchResultDtoProjection row = rows.get(i);
			double contribution = weight / (RRF_K + i + 1);

			rrfScores.merge(row.getId(), contribution, Double::sum);

			// giữ dòng của kênh đóng góp nhiều nhất -> match_type có ý nghĩa
			if (contribution > bestContribution.getOrDefault(row.getId(), -1.0)) {
				bestContribution.put(row.getId(), contribution);
				bestRows.put(row.getId(), row);
			}
		}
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
	public List<DocumentChunk> searchAll(
			String query,
			int limit
	) {
		BaseVector queryVector = embeddingService.embedSingleQueryText(query);
		float[] queryEmbedding = queryVector.getValues();
		return searchAll(queryEmbedding, limit);
	}

	public List<DocumentChunk> searchAll(
			float[] queryEmbedding,
			int limit
	) {
		return documentChunkRepository.searchInAllSystemDocument(queryEmbedding, limit);
	}

	/**
	 * Tìm trong tất cả Tài liệu của một Lớp
	 *
	 * @param classId ID lớp
	 * @param query   Nội dung tìm kiếm
	 * @param limit   Giới hạn tìm kiếm (số chunk tối đa)
	 * @return Danh sách chunk
	 */
	public List<DocumentChunk> searchClass(
			Long classId,
			String query,
			int limit
	) {
		BaseVector queryVector = embeddingService.embedSingleQueryText(query);
		float[] queryEmbedding = queryVector.getValues();
		return searchClass(classId, queryEmbedding, limit);
	}

	public List<DocumentChunk> searchClass(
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
	public List<DocumentChunk> searchDocument(
			Long documentId,
			String query,
			int limit
	) {
		BaseVector queryVector = embeddingService.embedSingleQueryText(query);
		float[] queryEmbedding = queryVector.getValues();
		return searchDocument(documentId, queryEmbedding, limit);
	}

	public List<DocumentChunk> searchDocument(
			Long documentId,
			float[] queryEmbedding,
			int limit
	) {
		return documentChunkRepository.searchInOneDocument(documentId, queryEmbedding, limit);
	}

}