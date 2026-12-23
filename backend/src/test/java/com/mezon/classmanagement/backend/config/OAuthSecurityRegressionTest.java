package com.mezon.classmanagement.backend.config;

import com.mezon.classmanagement.backend.common.exception.entity.GlobalException;
import com.mezon.classmanagement.backend.domain.auth.dto.signin.SignInResponseDto;
import com.mezon.classmanagement.backend.domain.auth.oauth2.controller.OAuthController;
import com.mezon.classmanagement.backend.domain.auth.oauth2.entity.OAuthAuthorization;
import com.mezon.classmanagement.backend.domain.auth.oauth2.factory.OAuthFactory;
import com.mezon.classmanagement.backend.domain.auth.oauth2.service.GoogleOAuthService;
import com.mezon.classmanagement.backend.domain.auth.oauth2.service.MezonOAuthService;
import com.mezon.classmanagement.backend.domain.auth.oauth2.service.OAuthAuthorizationService;
import com.mezon.classmanagement.backend.domain.auth.oauth2.strategy.OAuthStrategy;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;

import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class OAuthSecurityRegressionTest {
	private final OAuthStrategy google = mock(OAuthStrategy.class);
	private final GoogleOAuthService provider = mock(GoogleOAuthService.class);
	private final OAuthAuthorizationService codes = mock(OAuthAuthorizationService.class);
	private final OAuthController controller = new OAuthController(new CorsConfig(List.of("https://class.test")),
			new OAuthFactory(Map.of("google", google)), codes, provider, mock(MezonOAuthService.class));
	private final MockHttpServletRequest request = new MockHttpServletRequest();

	private String begin() throws Exception {
		request.addHeader("Origin", "https://class.test");
		when(google.getName()).thenReturn("google");
		when(google.getAuthUrl(anyString())).thenReturn("https://provider.test/?client_id=test");
		var redirect = new MockHttpServletResponse();
		controller.signin("google", request, redirect);
		assertTrue(redirect.getRedirectedUrl().contains("code_challenge_method=S256"));
		var state = ArgumentCaptor.forClass(String.class);
		verify(google).getAuthUrl(state.capture());
		assertFalse(state.getValue().contains("class.test"));
		return state.getValue();
	}

	@Test
	void acceptsOnlyExactOriginsInConfiguration() {
		for (String value : List.of("*", "https://class.test/path", "https://user@class.test", "http://class.test")) {
			assertThrows(IllegalArgumentException.class, () -> new CorsConfig(List.of(value)));
		}
		assertTrue(new CorsConfig(List.of("http://localhost:5173")).allows("http://localhost:5173"));
	}

	@Test
	void rejectsUnknownOrigin() {
		request.addHeader("Origin", "https://other.test");
		assertThrows(GlobalException.class, () -> controller.signin("google", request, new MockHttpServletResponse()));
		verifyNoInteractions(google);
	}

	@Test
	void bindsStateToBrowserAndProviderAndConsumesItOnce() throws Exception {
		String state = begin();
		var response = new MockHttpServletResponse();
		assertThrows(GlobalException.class, () -> controller.callback("google", "code", state,
				new MockHttpServletRequest(), response));
		assertThrows(GlobalException.class, () -> controller.callback("mezon", "code", state, request, response));
		assertThrows(GlobalException.class, () -> controller.callback("google", "code", "wrong", request, response));
		verifyNoInteractions(provider);
		when(provider.exchangeCodeForToken(eq("code"), anyString())).thenReturn("token");
		when(google.auth("token")).thenReturn(SignInResponseDto.builder().accessToken("a").refreshToken("r").build());
		when(codes.create(anyString(), eq("https://class.test"), eq("google"), eq("a"), eq("r")))
				.thenReturn(OAuthAuthorization.builder().code("once").build());
		controller.callback("google", "code", state, request, response);
		assertEquals("https://class.test/oauth2-signin-redirect?authorization-code=once&provider=google",
				response.getRedirectedUrl());
		assertThrows(GlobalException.class, () -> controller.callback("google", "code", state, request, response));
	}

	@Test
	void keepsProviderErrorsOutOfRedirects() throws Exception {
		String state = begin();
		when(provider.exchangeCodeForToken(anyString(), anyString())).thenThrow(new IllegalStateException("private error"));
		var response = new MockHttpServletResponse();
		controller.callback("google", "code", state, request, response);
		assertEquals("https://class.test/oauth2-signin-redirect?error-message=Sign-in%20failed", response.getRedirectedUrl());
	}
}
