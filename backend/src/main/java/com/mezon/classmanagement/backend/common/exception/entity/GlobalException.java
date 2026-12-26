package com.mezon.classmanagement.backend.common.exception.entity;

import com.mezon.classmanagement.backend.common.constant.WarningConstant;
import com.mezon.classmanagement.backend.common.exception.message.CommonExceptionMessage;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.experimental.FieldDefaults;
import org.springframework.http.HttpStatus;

@SuppressWarnings(value = {WarningConstant.UNUSED})
@FieldDefaults(level = AccessLevel.PRIVATE)
@Getter
public class GlobalException extends RuntimeException {

	int code = 200;

	public GlobalException(Type type) {
		this(type, CommonExceptionMessage.REQUEST_FAILED);
	}

	public GlobalException(
			Type type,
			String message
	) {
		super(message);
		this.code = type.getCode();
	}

	public GlobalException(
			Type type,
			String message,
			Throwable throwable
	) {
		super(message, throwable);
		this.code = type.getCode();
	}

	public GlobalException(
			Type type,
			Throwable throwable
	) {
		super(throwable);
		this.code = type.getCode();
	}

	@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
	@Getter
	@AllArgsConstructor
	public enum Type {

		NOT_EXISTS(HttpStatus.NOT_FOUND.value()),
		ALREADY_EXISTS(HttpStatus.CONFLICT.value()),
		INVALID_AUTHENTICATION(HttpStatus.UNAUTHORIZED.value()),
		PERMISSION_DENIED(HttpStatus.FORBIDDEN.value()),
		INTERNAL_SERVER_ERROR(HttpStatus.INTERNAL_SERVER_ERROR.value()),
		INVALID_REQUEST(HttpStatus.BAD_REQUEST.value()),
		UNAVAILABLE(503),
		TOO_LARGE(413),
		UNSUPPORTED_MEDIA(415),
		TOO_MANY_REQUEST(HttpStatus.TOO_MANY_REQUESTS.value());

		int code;

	}

}
