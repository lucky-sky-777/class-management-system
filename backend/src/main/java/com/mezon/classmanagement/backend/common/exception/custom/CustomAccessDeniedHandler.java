package com.mezon.classmanagement.backend.common.exception.custom;

import com.mezon.classmanagement.backend.common.exception.message.CommonExceptionMessage;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.jspecify.annotations.NonNull;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.web.access.AccessDeniedHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;

@Component
public class CustomAccessDeniedHandler implements AccessDeniedHandler {

	@Override
	public void handle(
			@NonNull HttpServletRequest httpServletRequest,
			@NonNull HttpServletResponse httpServletResponse,
			@NonNull AccessDeniedException accessDeniedException
	) throws IOException {
		SecurityResponseWriter.write(httpServletResponse, HttpServletResponse.SC_FORBIDDEN,
				CommonExceptionMessage.ACCESS_DENIED);
	}
}
