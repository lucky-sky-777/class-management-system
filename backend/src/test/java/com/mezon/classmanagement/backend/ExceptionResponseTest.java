package com.mezon.classmanagement.backend;

import com.mezon.classmanagement.backend.common.exception.controller.GlobalExceptionController;
import com.mezon.classmanagement.backend.common.exception.custom.CustomAccessDeniedHandler;
import com.mezon.classmanagement.backend.common.exception.custom.CustomAuthenticationEntryPoint;
import com.mezon.classmanagement.backend.common.exception.entity.GlobalException;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.BadCredentialsException;

import static org.assertj.core.api.Assertions.assertThat;

class ExceptionResponseTest {

    private final GlobalExceptionController globalExceptionController = new GlobalExceptionController();

    @Test
    void preservesClientMessageAndDefault() {
        var response = globalExceptionController.handleGlobalException(
                new GlobalException(GlobalException.Type.PERMISSION_DENIED, "Không được phép"));

        assertThat(response.getStatusCode().value()).isEqualTo(403);
        assertThat(response.getBody().getMessage()).isEqualTo("Không được phép");
        assertThat(new GlobalException(GlobalException.Type.NOT_EXISTS).getMessage()).isEqualTo("Request failed");
    }

    @Test
    void hidesInternalDetails() {
        var response = globalExceptionController.handleGlobalException(
                new GlobalException(GlobalException.Type.INTERNAL_SERVER_ERROR, "private details"));

        assertThat(response.getStatusCode().value()).isEqualTo(500);
        assertThat(response.getBody().getSuccess()).isFalse();
        assertThat(response.getBody().getMessage()).isEqualTo("Internal server error");
    }

    @Test
    void securityHandlersKeepJsonContract() throws Exception {
        MockHttpServletRequest mockHttpServletRequest = new MockHttpServletRequest();
        MockHttpServletResponse unauthorizedResponse = new MockHttpServletResponse();
        MockHttpServletResponse forbiddenResponse = new MockHttpServletResponse();

        new CustomAuthenticationEntryPoint().commence(mockHttpServletRequest, unauthorizedResponse,
                new BadCredentialsException("private details"));
        new CustomAccessDeniedHandler().handle(mockHttpServletRequest, forbiddenResponse,
                new AccessDeniedException("private details"));

        assertThat(unauthorizedResponse.getStatus()).isEqualTo(401);
        assertThat(forbiddenResponse.getStatus()).isEqualTo(403);
        assertThat(unauthorizedResponse.getContentAsString())
                .startsWith("{\"success\":false,\"code\":401,\"message\":\"Unauthorized\",\"time\":");
        assertThat(forbiddenResponse.getContentAsString())
                .startsWith("{\"success\":false,\"code\":403,\"message\":\"Access denied\",\"time\":");
    }
}
