package com.mezon.classmanagement.backend.common.exception.custom;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.json.JsonMapper;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import com.mezon.classmanagement.backend.common.dto.ResponseDTO;
import jakarta.servlet.http.HttpServletResponse;
import lombok.experimental.UtilityClass;

import java.io.IOException;
import java.nio.charset.StandardCharsets;

@UtilityClass
class SecurityResponseWriter {

	private static final String JSON_CONTENT_TYPE = "application/json;charset=UTF-8";
	private static final ObjectMapper OBJECT_MAPPER = JsonMapper.builder()
			.addModule(new JavaTimeModule())
			.build();

	static void write(HttpServletResponse httpServletResponse, int statusCode, String message) throws IOException {
		httpServletResponse.setStatus(statusCode);
		httpServletResponse.setContentType(JSON_CONTENT_TYPE);
		httpServletResponse.setCharacterEncoding(StandardCharsets.UTF_8.name());

		ResponseDTO<?> responseDTO = ResponseDTO.fail(httpServletResponse.getStatus(), message);
		httpServletResponse.getWriter().write(OBJECT_MAPPER.writeValueAsString(responseDTO));
	}
}
