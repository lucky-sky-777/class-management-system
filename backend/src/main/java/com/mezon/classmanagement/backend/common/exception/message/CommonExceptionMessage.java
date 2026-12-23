package com.mezon.classmanagement.backend.common.exception.message;

import lombok.experimental.UtilityClass;

@UtilityClass
public class CommonExceptionMessage {

	public static final String ACCESS_DENIED = "Access denied";
	public static final String CONSTANT_COUNT_MISMATCH = "Key and value constants must have the same size";
	public static final String DECRYPTION_FAILED = "Decryption failed; key or data may be invalid";
	public static final String ENCRYPTION_FAILED = "Encryption failed";
	public static final String INTERNAL_SERVER_ERROR = "Internal server error";
	public static final String INVALID_CALL_LIMIT = "maxCalls phải tối thiểu 1, nhận được: %s";
	public static final String INVALID_ENCRYPTED_DATA = "Invalid encrypted data";
	public static final String INVALID_FILE = "Invalid file";
	public static final String INVALID_KEY_LENGTH = "AES-256 key must be exactly 32 bytes";
	public static final String INVALID_ORIGIN = "Expected an exact HTTPS origin or HTTP loopback origin";
	public static final String INVALID_PERMITS = "permits phải nằm trong khoảng [1, %s], nhận được: %s";
	public static final String INVALID_REQUEST = "Invalid request";
	public static final String INVALID_TOKEN = "Invalid token";
	public static final String INVALID_WINDOW = "window phải lớn hơn 0, nhận được: %s";
	public static final String LIMITER_CLOSED = "StrictRateLimiter đã bị đóng";
	public static final String MIME_DETECTION_FAILED = "detect mime type";
	public static final String PERMISSION_DENIED = "Permission denied";
	public static final String REQUEST_FAILED = "Request failed";
	public static final String RESOURCE_READ_FAILED = "Cannot read resource: %s";
	public static final String UNSUPPORTED_EXTENSION = "Unsupported extension. Supported extensions: %s";
	public static final String UNSUPPORTED_MIME_TYPE = "Unsupported mime type. Supported mime types: %s";
	public static final String UPLOAD_FAILED = "Không thể tiếp nhận tệp";
	public static final String UPLOAD_SIZE_EXCEEDED = "Maximum upload size exceeded";
	public static final String WINDOW_TOO_LARGE = "window quá lớn: %s";
}
