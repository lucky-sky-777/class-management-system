package com.mezon.classmanagement.backend.common.exception.controller;

import com.mezon.classmanagement.backend.common.constant.WarningConstant;
import com.mezon.classmanagement.backend.common.dto.ResponseDTO;
import com.mezon.classmanagement.backend.common.exception.entity.GlobalException;
import jakarta.servlet.http.HttpServletRequest;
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

import java.util.stream.Collectors;

@Slf4j
@SuppressWarnings(value = {WarningConstant.UNUSED})
@RestControllerAdvice
public class GlobalExceptionController {

	@ExceptionHandler(value = GlobalException.class)
	public ResponseEntity<ResponseDTO<Void>> handleGlobalException(GlobalException globalException) {

		return ResponseEntity
				.status(globalException.getCode())
				.body(
						ResponseDTO.fail(
								globalException.getCode(),
								globalException.getMessage()
						)
				);
	}

	@ExceptionHandler(value = AccessDeniedException.class)
	public ResponseEntity<ResponseDTO<Void>> handleAccessDeniedException(AccessDeniedException ex) {
		String message = ex.getMessage() != null && !ex.getMessage().isBlank()
				? ex.getMessage()
				: "Access denied";
		return ResponseEntity
				.status(HttpStatus.FORBIDDEN)
				.body(ResponseDTO.fail(HttpStatus.FORBIDDEN.value(), message));
	}

	@ExceptionHandler(value = AuthenticationException.class)
	public ResponseEntity<ResponseDTO<Void>> handleAuthenticationException(AuthenticationException ex) {
		return ResponseEntity
				.status(HttpStatus.UNAUTHORIZED)
				.body(ResponseDTO.fail(HttpStatus.UNAUTHORIZED.value(), "Unauthorized"));
	}

	@ExceptionHandler(value = DataIntegrityViolationException.class)
	public ResponseEntity<ResponseDTO<Void>> handleDataIntegrityViolationException(DataIntegrityViolationException ex) {
		log.warn("Data integrity violation: {}", ex.getMostSpecificCause().getMessage());
		return ResponseEntity
				.status(GlobalException.Type.INVALID_REQUEST.getCode())
				.body(
						ResponseDTO.fail(
								GlobalException.Type.INVALID_REQUEST.getCode(),
								"Invalid request"
						)
				);
	}

	@ExceptionHandler(value = MissingServletRequestParameterException.class)
	public ResponseEntity<ResponseDTO<Void>> handleMissingServletRequestParameterException(MissingServletRequestParameterException ex) {
		return ResponseEntity
				.status(GlobalException.Type.INVALID_REQUEST.getCode())
				.body(
						ResponseDTO.fail(
								GlobalException.Type.INVALID_REQUEST.getCode(),
								"Missing required parameter: " + ex.getParameterName()
						)
				);
	}

	@ExceptionHandler(value = MissingRequestHeaderException.class)
	public ResponseEntity<ResponseDTO<Void>> handleMissingRequestHeaderException(MissingRequestHeaderException ex) {
		return ResponseEntity
				.status(GlobalException.Type.INVALID_REQUEST.getCode())
				.body(
						ResponseDTO.fail(
								GlobalException.Type.INVALID_REQUEST.getCode(),
								"Missing required header: " + ex.getHeaderName()
						)
				);
	}

	@ExceptionHandler(value = MethodArgumentTypeMismatchException.class)
	public ResponseEntity<ResponseDTO<Void>> handleTypeMismatch(MethodArgumentTypeMismatchException ex) {
		return ResponseEntity
				.status(GlobalException.Type.INVALID_REQUEST.getCode())
				.body(
						ResponseDTO.fail(
								GlobalException.Type.INVALID_REQUEST.getCode(),
								"Invalid value for parameter: " + ex.getName()
						)
				);
	}

	@ExceptionHandler(value = HttpMessageNotReadableException.class)
	public ResponseEntity<ResponseDTO<Void>> handleMessageNotReadable(HttpMessageNotReadableException ex) {
		return ResponseEntity
				.status(GlobalException.Type.INVALID_REQUEST.getCode())
				.body(
						ResponseDTO.fail(
								GlobalException.Type.INVALID_REQUEST.getCode(),
								"Malformed request body"
						)
				);
	}

	@ExceptionHandler(value = MethodArgumentNotValidException.class)
	public ResponseEntity<ResponseDTO<Void>> handleValidationException(MethodArgumentNotValidException ex) {
		String details = ex.getBindingResult().getFieldErrors().stream()
				.map(err -> err.getField() + ": " + err.getDefaultMessage())
				.collect(Collectors.joining("; "));
		String message = details.isBlank() ? "Invalid request" : details;
		return ResponseEntity
				.status(GlobalException.Type.INVALID_REQUEST.getCode())
				.body(
						ResponseDTO.fail(
								GlobalException.Type.INVALID_REQUEST.getCode(),
								message
						)
				);
	}

	@ExceptionHandler(MaxUploadSizeExceededException.class)
	public ResponseEntity<ResponseDTO<Void>> handleMaxUploadSizeExceeded(
			MaxUploadSizeExceededException ex,
			HttpServletRequest request) {
		log.warn("Maximum upload size exceeded for uri={} contentLength={}",
				request.getRequestURI(), request.getContentLengthLong(), ex);
		return ResponseEntity
				.status(HttpStatus.CONTENT_TOO_LARGE)
				.body(ResponseDTO.fail(HttpStatus.CONTENT_TOO_LARGE.value(), "Maximum upload size exceeded"));
	}

	@ExceptionHandler(value = Exception.class)
	public ResponseEntity<ResponseDTO<Void>> handleUnexpectedException(Exception ex, HttpServletRequest request) {
		log.error("Unhandled exception for method={} uri={}", request.getMethod(), request.getRequestURI(), ex);
		return ResponseEntity
				.status(HttpStatus.INTERNAL_SERVER_ERROR)
				.body(ResponseDTO.fail(HttpStatus.INTERNAL_SERVER_ERROR.value(), "Internal server error"));
	}

}