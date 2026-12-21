package com.mezon.classmanagement.backend.common.exception.controller;

import com.mezon.classmanagement.backend.common.constant.WarningConstant;
import com.mezon.classmanagement.backend.common.dto.FieldErrorDto;
import com.mezon.classmanagement.backend.common.dto.ResponseDTO;
import com.mezon.classmanagement.backend.common.exception.entity.GlobalException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.ConstraintViolationException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.MissingRequestHeaderException;
import org.springframework.web.bind.MissingServletRequestParameterException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.multipart.MaxUploadSizeExceededException;

import java.util.List;

@Slf4j
@SuppressWarnings(value = {WarningConstant.UNUSED})
@RestControllerAdvice
public class GlobalExceptionController {

	@ExceptionHandler(GlobalException.class)
	public ResponseEntity<ResponseDTO<Void>> handleGlobalException(GlobalException ex) {
		return ResponseEntity
				.status(ex.getCode())
				.body(ResponseDTO.fail(ex.getCode(), ex.getMessage()));
	}

	@ExceptionHandler(MethodArgumentNotValidException.class)
	public ResponseEntity<ResponseDTO<Void>> handleValidationException(MethodArgumentNotValidException ex) {
		List<FieldErrorDto> errors = ex.getBindingResult().getFieldErrors().stream()
				.map(error -> FieldErrorDto.builder()
						.field(error.getField())
						.message(error.getDefaultMessage())
						.code(error.getCode())
						.build())
				.toList();

		String summary = errors.isEmpty()
				? "Dữ liệu không hợp lệ"
				: errors.getFirst().getMessage() != null
						? errors.getFirst().getMessage()
						: "Dữ liệu không hợp lệ";

		return ResponseEntity
				.status(HttpStatus.BAD_REQUEST)
				.body(ResponseDTO.fail(HttpStatus.BAD_REQUEST.value(), summary, errors));
	}

	@ExceptionHandler(ConstraintViolationException.class)
	public ResponseEntity<ResponseDTO<Void>> handleConstraintViolation(ConstraintViolationException ex) {
		List<FieldErrorDto> errors = ex.getConstraintViolations().stream()
				.map(v -> FieldErrorDto.builder()
						.field(v.getPropertyPath().toString())
						.message(v.getMessage())
						.build())
				.toList();

		return ResponseEntity
				.status(HttpStatus.BAD_REQUEST)
				.body(ResponseDTO.fail(HttpStatus.BAD_REQUEST.value(), "Dữ liệu không hợp lệ", errors));
	}

	@ExceptionHandler(DataIntegrityViolationException.class)
	public ResponseEntity<ResponseDTO<Void>> handleDataIntegrityViolationException(DataIntegrityViolationException ex) {
		log.warn("Data integrity violation: {}", ex.getMostSpecificCause().getMessage());
		return ResponseEntity
				.status(HttpStatus.CONFLICT)
				.body(ResponseDTO.fail(HttpStatus.CONFLICT.value(), "Dữ liệu bị trùng lặp hoặc không hợp lệ"));
	}

	@ExceptionHandler({
			MissingServletRequestParameterException.class,
			MissingRequestHeaderException.class,
			HttpMessageNotReadableException.class,
			MethodArgumentTypeMismatchException.class
	})
	public ResponseEntity<ResponseDTO<Void>> handleMalformedRequest(Exception ex) {
		log.debug("Malformed request: {}", ex.getMessage());
		return ResponseEntity
				.status(HttpStatus.BAD_REQUEST)
				.body(ResponseDTO.fail(HttpStatus.BAD_REQUEST.value(), "Yêu cầu không hợp lệ"));
	}

	@ExceptionHandler(AuthenticationException.class)
	public ResponseEntity<ResponseDTO<Void>> handleAuthenticationException(AuthenticationException ex) {
		return ResponseEntity
				.status(HttpStatus.UNAUTHORIZED)
				.body(ResponseDTO.fail(HttpStatus.UNAUTHORIZED.value(), "Tên đăng nhập hoặc mật khẩu không đúng"));
	}

	@ExceptionHandler(AccessDeniedException.class)
	public ResponseEntity<ResponseDTO<Void>> handleAccessDenied(AccessDeniedException ex) {
		return ResponseEntity
				.status(HttpStatus.FORBIDDEN)
				.body(ResponseDTO.fail(
						HttpStatus.FORBIDDEN.value(),
						ex.getMessage() != null && !ex.getMessage().isBlank()
								? ex.getMessage()
								: "Bạn không có quyền thực hiện thao tác này"
				));
	}

	@ExceptionHandler(MaxUploadSizeExceededException.class)
	public ResponseEntity<ResponseDTO<Void>> handleMaxUploadSizeExceeded(
			MaxUploadSizeExceededException ex,
			HttpServletRequest request
	) {
		log.warn("Upload size exceeded uri={} contentLength={}", request.getRequestURI(), request.getContentLengthLong());
		return ResponseEntity
				.status(HttpStatus.CONTENT_TOO_LARGE)
				.body(ResponseDTO.fail(
						HttpStatus.CONTENT_TOO_LARGE.value(),
						"Dung lượng tệp tải lên vượt quá giới hạn cho phép"
				));
	}

	@ExceptionHandler(Exception.class)
	public ResponseEntity<ResponseDTO<Void>> handleUnexpectedException(Exception ex, HttpServletRequest request) {
		log.error("Unhandled exception on {} {}", request.getMethod(), request.getRequestURI(), ex);
		return ResponseEntity
				.status(HttpStatus.INTERNAL_SERVER_ERROR)
				.body(ResponseDTO.fail(HttpStatus.INTERNAL_SERVER_ERROR.value(), "Đã xảy ra lỗi hệ thống"));
	}

}
