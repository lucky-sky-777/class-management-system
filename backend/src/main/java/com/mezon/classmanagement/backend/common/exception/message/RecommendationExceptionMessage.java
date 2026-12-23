package com.mezon.classmanagement.backend.common.exception.message;

import lombok.experimental.UtilityClass;

@UtilityClass
public class RecommendationExceptionMessage {

	public static final String DIFFERENT_DIMENSIONS = "Các embedding phải cùng số chiều.";
	public static final String DIFFERENT_VECTOR_DIMENSIONS = "Hai vector phải có cùng số chiều";
	public static final String EMPTY_EMBEDDING = "Embedding không được rỗng.";
	public static final String EMPTY_EMBEDDING_LIST = "Danh sách embedding rỗng";
	public static final String EMPTY_MEMBERSHIP = "Membership must not be empty";
	public static final String EMPTY_QUESTION = "Câu hỏi không được để trống";
	public static final String INCOMPLETE_MEMBERSHIP = "Mỗi tài liệu phải có membership cho tất cả cụm";
	public static final String INCONSISTENT_EMBEDDINGS = "Embedding không hợp lệ hoặc không đồng nhất kích thước";
	public static final String INCONSISTENT_MEMBERSHIP_DIMENSIONS = "All membership vectors must have the same dimension";
	public static final String INCONSISTENT_TRAINING_RESULT = "Kết quả huấn luyện không khớp với dữ liệu đầu vào";
	public static final String INCORRECT_CENTER_DIMENSION = "Tâm cụm không đúng 1536 chiều: %s";
	public static final String INSUFFICIENT_CLUSTERS = "Cần ít nhất 2 cụm để tính Xie-Beni Index";
	public static final String INSUFFICIENT_EMBEDDINGS = "Số embedding phải lớn hơn hoặc bằng số cụm.";
	public static final String INVALID_BEHAVIOR_WEIGHT = "Behavior weight must be non-negative and finite";
	public static final String INVALID_CENTERS = "Tâm cụm không hợp lệ hoặc không đồng nhất kích thước";
	public static final String INVALID_DOCUMENT_MEMBERSHIP = "Membership không hợp lệ, documentId: %s";
	public static final String INVALID_DOMINANT_CLUSTER = "Dominant cluster không hợp lệ cho documentId: %s";
	public static final String INVALID_EMBEDDING_VALUES = "Embedding chứa giá trị không hợp lệ.";
	public static final String INVALID_FUZZINESS = "m phải lớn hơn 1";
	public static final String INVALID_LAMBDA = "Lambda must be non-negative and finite";
	public static final String INVALID_MEMBERSHIP = "Membership values must be non-negative and finite";
	public static final String INVALID_MEMBERSHIP_MATRIX = "Ma trận membership không hợp lệ";
	public static final String MEMBERSHIP_OUT_OF_RANGE = "Membership phải nằm trong [0, 1]";
	public static final String MEMBERSHIP_ROW_MISMATCH = "Số hàng membership phải bằng số tài liệu";
	public static final String MISSING_MEMBERSHIP_MATRIX = "ELKI không trả về ma trận membership.";
	public static final String MODEL_NOT_EXISTS = "RecommedationModel not exists";
	public static final String NULL_VECTORS = "Vectors must not be null";
}
