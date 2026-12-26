package com.mezon.classmanagement.backend.common.exception.message;

import lombok.experimental.UtilityClass;

@UtilityClass
public class DocumentExceptionMessage {

	public static final String ACCESS_DENIED = "Bạn không có quyền thao tác với tài liệu này";
	public static final String BANNED_WORDS_UNREADABLE = "Không thể đọc file banned_words.txt";
	public static final String BLANK_TAG = "Tag name is blank";
	public static final String BLANK_TITLE = "Tiêu đề tài liệu không được để trống";
	public static final String DELETE_DENIED = "Bạn không có quyền xóa các file với các ID sau: %s";
	public static final String DOCUMENT_NOT_EXISTS = "Document not exists";
	public static final String DOCUMENT_NOT_FOUND = "Document not found";
	public static final String EMPTY_DELETE_LIST = "Danh sách tài liệu cần xóa không được để trống";
	public static final String EMPTY_METADATA_PATCH = "Metadata patch is empty";
	public static final String INCOMPLETE_UPLOAD = "Incomplete upload";
	public static final String INCORRECT_EMBEDDING_COUNT = "Incorrect embedding count";
	public static final String INGEST_REJECTED = "RabbitMQ did not accept the ingest job";
	public static final String INVALID_CHUNK_COUNT = "Invalid chunk count";
	public static final String INVALID_EMBEDDING_DIMENSION = "Embedding không đúng 1536 chiều, documentId: %s";
	public static final String FIELD_NOT_STRING = "Field '%s' must be a string";
	public static final String FIELD_BLANK = "Field '%s' must not be blank";
	public static final String FIELD_TOO_LONG = "Field '%s' exceeds %s characters";
	public static final String INVALID_LIMIT = "limit phải trong khoảng 1 - %s";
	public static final String INVALID_REQUEST = "Yêu cầu không hợp lệ";
	public static final String INVALID_TAG = "Invalid tag name";
	public static final String MISSING_EMBEDDING = "Tài liệu chưa có embedding: %s";
	public static final String MISSING_EXTENSION = "File không có phần mở rộng ";
	public static final String MISSING_STORAGE_PATH = "Document storage path missing";
	public static final String MISSING_TAGS = "Some tags do not exist";
	public static final String NO_TRAINING_DOCUMENTS = "Không có tài liệu để huấn luyện";
	public static final String PARSE_FAILED = "Lỗi khi parse tài liệu qua Tika";
	public static final String PRIVATE_OR_MISSING = "Đây là tài liệu riêng tư hoặc không tồn tại";
	public static final String SENTENCE_SPLIT_FAILED = "Lỗi khi xử lý ngắt câu bằng VnCoreNLP";
	public static final String TAG_EXISTS = "Tag already exists";
	public static final String TAG_NOT_FOUND = "Tag not found";
	public static final String TEXT_PROCESSING_FAILED = "Failed to process text with VnCoreNLP";
	public static final String UNEDITABLE_FIELDS = "Fields are not editable: %s. Allowed fields: %s";
	public static final String UNSUPPORTED_CHUNK_STRATEGY = "ChunkStrategy không được hỗ trợ";
	public static final String UNSUPPORTED_EXTENSION = "Định dạng file không được hỗ trợ: %s";
	public static final String UNSUPPORTED_SOURCE = "Unsupported DocumentSource";
	public static final String UNSUPPORTED_SPLIT_STRATEGY = "SplitStrategy không được hỗ trợ";
	public static final String UPLOAD_TOO_LARGE = "Chỉ nhận tối đa 500 MB mỗi yêu cầu";
}
