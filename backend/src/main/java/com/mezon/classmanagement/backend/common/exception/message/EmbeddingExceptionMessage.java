package com.mezon.classmanagement.backend.common.exception.message;

import lombok.experimental.UtilityClass;

@UtilityClass
public class EmbeddingExceptionMessage {

	public static final String CLUSTER_NOT_FOUND = "Không tìm thấy clusterIndex = %s trong danh sách.";
	public static final String DIFFERENT_DIMENSIONS = "Các vector không cùng số chiều D";
	public static final String DIMENSION_MISMATCH = "Expected dimension %s but got %s";
	public static final String EMPTY_API_KEYS = "GEMINI_API_KEY_LIST không được để trống";
	public static final String EMPTY_CHUNK_EMBEDDINGS = "Danh sách chunk embeddings không được rỗng.";
	public static final String EXPECTED_1536 = "Expected 1536 dimensions";
	public static final String GEMINI_HTTP_ERROR = "Gemini embedding HTTP %s";
	public static final String GEMINI_RATE_LIMIT = "Gemini rate limit";
	public static final String GEMINI_REQUEST_FAILED = "Lỗi gọi Gemini API: %s";
	public static final String GEMINI_STATUS_ERROR = "Lỗi gọi Gemini API (HTTP %s): %s";
	public static final String INCONSISTENT_DIMENSIONS = "Tất cả vector embedding phải có cùng số chiều.";
	public static final String MISSING_CHUNK_EMBEDDING = "Danh sách chunk embedding không được rỗng";
	public static final String NON_FINITE_VALUES = "Embedding must contain finite values";
	public static final String QUOTA_EXHAUSTED = "Gemini quota temporarily exhausted";
	public static final String UNSUPPORTED_MEDIA = "LangChain4j GoogleAiEmbeddingModel 1.21.0 chỉ hỗ trợ embedding TEXT và IMAGE, chưa hỗ trợ: %s";
	public static final String VECTOR_DIMENSION_MISMATCH = "Vectors must have the same dimension";
	public static final String VECTOR_LENGTH_MISMATCH = "vectorA.length != vectorB.length";
	public static final String WEIGHT_COUNT_MISMATCH = "Số lượng trọng số phải khớp với số lượng chunk.";
	public static final String ZERO_TOTAL_WEIGHT = "Tổng trọng số bằng 0, không thể chia.";
}
