package com.mezon.classmanagement.backend.common.exception.controller;

import com.mezon.classmanagement.backend.common.security.RateLimits;
import jakarta.validation.ConstraintViolationException;
import org.springframework.beans.TypeMismatchException;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.web.ErrorResponse;
import org.springframework.web.HttpMediaTypeNotSupportedException;
import org.springframework.web.bind.ServletRequestBindingException;
import org.springframework.web.client.RestClientException;
import org.springframework.web.method.annotation.HandlerMethodValidationException;
import org.springframework.web.multipart.MultipartException;
import org.springframework.web.reactive.function.client.WebClientException;
import com.mezon.classmanagement.backend.common.constant.WarningConstant;
import com.mezon.classmanagement.backend.common.dto.ResponseDTO;
import com.mezon.classmanagement.backend.common.exception.entity.GlobalException;
import com.mezon.classmanagement.backend.common.exception.message.CommonExceptionMessage;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.oauth2.jwt.JwtException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.MissingServletRequestParameterException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.multipart.MaxUploadSizeExceededException;

@SuppressWarnings(value = {WarningConstant.UNUSED})
@RestControllerAdvice
public class GlobalExceptionController {

	@ExceptionHandler(GlobalException.class)
	public ResponseEntity<ResponseDTO<Void>> handleGlobalException(GlobalException globalException) {
		int statusCode = globalException.getCode();
		String message = statusCode >= HttpStatus.INTERNAL_SERVER_ERROR.value()
				? CommonExceptionMessage.INTERNAL_SERVER_ERROR
				: globalException.getMessage();

		if (globalException instanceof RateLimits.Limited limited) {
			return ResponseEntity.status(429).header("Retry-After", Long.toString(limited.retryAfter))
					.body(ResponseDTO.fail(429, message));
		}
		if (statusCode == 429 || statusCode == 503) {
			return ResponseEntity.status(statusCode).header("Retry-After", "60").body(ResponseDTO.fail(statusCode, message));
		}
		return failure(statusCode, message);
	}

	@ExceptionHandler(DataIntegrityViolationException.class)
	public ResponseEntity<ResponseDTO<Void>> handleDataIntegrityViolationException(
			DataIntegrityViolationException dataIntegrityViolationException
	) {
		return failure(409, CommonExceptionMessage.INVALID_REQUEST);
	}

	@ExceptionHandler(MissingServletRequestParameterException.class)
	public ResponseEntity<ResponseDTO<Void>> handleMissingServletRequestParameterException(
			MissingServletRequestParameterException missingServletRequestParameterException
	) {
		return failure(GlobalException.Type.INVALID_REQUEST.getCode(), CommonExceptionMessage.INVALID_REQUEST);
	}

	@ExceptionHandler(MethodArgumentNotValidException.class)
	public ResponseEntity<ResponseDTO<Void>> handleValidationException(
			MethodArgumentNotValidException methodArgumentNotValidException
	) {
		return failure(GlobalException.Type.INVALID_REQUEST.getCode(), CommonExceptionMessage.INVALID_REQUEST);
	}

	@ExceptionHandler(JwtException.class)
	public ResponseEntity<ResponseDTO<Void>> handleInvalidToken(JwtException jwtException) {
		return failure(HttpStatus.UNAUTHORIZED.value(), CommonExceptionMessage.INVALID_TOKEN);
	}

	@ExceptionHandler(MaxUploadSizeExceededException.class)
	public ResponseEntity<ResponseDTO<Void>> handleMaxUploadSizeExceeded(
			MaxUploadSizeExceededException maxUploadSizeExceededException
	) {
		return failure(HttpStatus.CONTENT_TOO_LARGE.value(), CommonExceptionMessage.UPLOAD_SIZE_EXCEEDED);
	}

	@ExceptionHandler({HttpMessageNotReadableException.class,
			TypeMismatchException.class, ServletRequestBindingException.class,
			HandlerMethodValidationException.class,
			ConstraintViolationException.class, MultipartException.class})
	public ResponseEntity<ResponseDTO<Void>> invalid(Exception error) {
		return failure(400, CommonExceptionMessage.INVALID_REQUEST);
	}

	@ExceptionHandler(HttpMediaTypeNotSupportedException.class)
	public ResponseEntity<ResponseDTO<Void>> media(Exception error) {
		return failure(415, CommonExceptionMessage.INVALID_REQUEST);
	}

	@ExceptionHandler(AuthenticationException.class)
	public ResponseEntity<ResponseDTO<Void>> authentication(Exception error) {
		return failure(401, CommonExceptionMessage.INVALID_TOKEN);
	}

	@ExceptionHandler(AccessDeniedException.class)
	public ResponseEntity<ResponseDTO<Void>> denied(Exception error) {
		return failure(403, CommonExceptionMessage.REQUEST_FAILED);
	}

	@ExceptionHandler({RestClientException.class,
			WebClientException.class})
	public ResponseEntity<ResponseDTO<Void>> unavailable(Exception error) {
		return failure(503, CommonExceptionMessage.REQUEST_FAILED);
	}

	@ExceptionHandler(Exception.class)
	public ResponseEntity<ResponseDTO<Void>> unknown(Exception error) {
		if (error instanceof ErrorResponse response) {
			return failure(response.getStatusCode().value(), CommonExceptionMessage.REQUEST_FAILED);
		}
		org.slf4j.LoggerFactory.getLogger(getClass()).error("request_failed type={}", error.getClass().getSimpleName());
		return failure(500, CommonExceptionMessage.INTERNAL_SERVER_ERROR);
	}

	private ResponseEntity<ResponseDTO<Void>> failure(int statusCode, String message) {
		return ResponseEntity.status(statusCode).body(ResponseDTO.fail(statusCode, message));
	}
}
