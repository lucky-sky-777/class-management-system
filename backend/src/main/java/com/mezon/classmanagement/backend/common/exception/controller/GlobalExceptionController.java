package com.mezon.classmanagement.backend.common.exception.controller;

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

		return failure(statusCode, message);
	}

	@ExceptionHandler(DataIntegrityViolationException.class)
	public ResponseEntity<ResponseDTO<Void>> handleDataIntegrityViolationException(
			DataIntegrityViolationException dataIntegrityViolationException
	) {
		return failure(GlobalException.Type.INVALID_REQUEST.getCode(), CommonExceptionMessage.INVALID_REQUEST);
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

	private ResponseEntity<ResponseDTO<Void>> failure(int statusCode, String message) {
		return ResponseEntity.status(statusCode).body(ResponseDTO.fail(statusCode, message));
	}
}
