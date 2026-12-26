package com.mezon.classmanagement.backend.config;

import com.mezon.classmanagement.backend.common.exception.entity.GlobalException;
import com.mezon.classmanagement.backend.domain.auth.dto.signin.SignInResponseDto;
import com.mezon.classmanagement.backend.domain.auth.oauth2.controller.OAuthController;
import com.mezon.classmanagement.backend.domain.auth.oauth2.dto.ExchangeOAuthAuthorizationCodeRequest;
import com.mezon.classmanagement.backend.domain.auth.oauth2.entity.GoogleUser;
import com.mezon.classmanagement.backend.domain.auth.oauth2.entity.MezonUser;
import com.mezon.classmanagement.backend.domain.auth.oauth2.entity.OAuthAuthorization;
import com.mezon.classmanagement.backend.domain.auth.oauth2.env.GoogleEnv;
import com.mezon.classmanagement.backend.domain.auth.oauth2.env.MezonEnv;
import com.mezon.classmanagement.backend.domain.auth.oauth2.factory.OAuthFactory;
import com.mezon.classmanagement.backend.domain.auth.oauth2.repository.OAuthAuthorizationRepository;
import com.mezon.classmanagement.backend.domain.auth.oauth2.service.GoogleOAuthService;
import com.mezon.classmanagement.backend.domain.auth.oauth2.service.MezonOAuthService;
import com.mezon.classmanagement.backend.domain.auth.oauth2.service.OAuthAuthorizationService;
import com.mezon.classmanagement.backend.domain.auth.oauth2.strategy.impl.GoogleOAuthStrategy;
import com.mezon.classmanagement.backend.domain.auth.oauth2.strategy.impl.MezonOAuthStrategy;
import com.mezon.classmanagement.backend.domain.auth.service.AuthService;
import com.mezon.classmanagement.backend.domain.auth.oauth2.service.OAuthStateService;
import com.mezon.classmanagement.backend.domain.auth.service.UserService;
import com.mezon.classmanagement.backend.domain.auth.entity.User;
import com.mezon.classmanagement.backend.common.security.OpaqueToken;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.mockito.ArgumentCaptor;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;

import java.util.List;
import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class OAuthSecurityRegressionTest {

	private static final String ORIGIN = "https://class.test";

	private final GoogleEnv googleEnv = new GoogleEnv();
	private final MezonEnv mezonEnv = new MezonEnv();
	private final GoogleOAuthService googleOAuthService = mock(GoogleOAuthService.class);
	private final MezonOAuthService mezonOAuthService = mock(MezonOAuthService.class);
	private final AuthService authService = mock(AuthService.class);
	private final OAuthAuthorizationRepository oAuthAuthorizationRepository = mock(OAuthAuthorizationRepository.class);
	private final OAuthStateService states = mock(OAuthStateService.class);
	private final UserService users = mock(UserService.class);
	private final OAuthController oAuthController = new OAuthController(
			new OAuthFactory(Map.of(
					"google", new GoogleOAuthStrategy(users, googleEnv, googleOAuthService),
					"mezon", new MezonOAuthStrategy(users, mezonEnv, mezonOAuthService))),
			new OAuthAuthorizationService(oAuthAuthorizationRepository, authService), googleOAuthService, mezonOAuthService, states);

	@Test
	void acceptsOnlyExactOriginsInConfiguration() {
		for (String value : List.of("*", "https://class.test/path", "https://user@class.test", "http://class.test")) {
			assertThrows(IllegalArgumentException.class, () -> new CorsConfig(List.of(value)));
		}
		assertTrue(new CorsConfig(List.of("http://localhost:5173")).allows("http://localhost:5173"));
	}

	@ParameterizedTest
	@ValueSource(strings = {"google", "mezon"})
	void redirectsWithStateAndSecureCookie(String provider) throws Exception {
		googleEnv.AUTH_URL = mezonEnv.AUTH_URL = "https://provider.test/auth";
		googleEnv.CLIENT_ID = mezonEnv.CLIENT_ID = "client";
		googleEnv.REDIRECT_URI = mezonEnv.REDIRECT_URI = "https://backend.test/callback";
		MockHttpServletRequest mockHttpServletRequest = new MockHttpServletRequest();
		mockHttpServletRequest.addHeader("Origin", ORIGIN);
		MockHttpServletResponse mockHttpServletResponse = new MockHttpServletResponse();

		when(states.begin(provider, ORIGIN)).thenReturn(new OAuthStateService.Login("random", "browser", provider.equals("google") ? "challenge" : null));
		oAuthController.signin(provider, mockHttpServletRequest, mockHttpServletResponse);

		assertTrue(mockHttpServletResponse.getRedirectedUrl().contains("state=random"));
		assertFalse(mockHttpServletResponse.getRedirectedUrl().contains(ORIGIN));
		assertEquals(provider.equals("google"), mockHttpServletResponse.getRedirectedUrl().contains("code_challenge_method=S256"));
		String cookie = mockHttpServletResponse.getHeader("Set-Cookie");
		assertTrue(cookie.contains("Secure") && cookie.contains("HttpOnly") && cookie.contains("SameSite=Lax"));
		assertNull(mockHttpServletRequest.getSession(false));
	}

	@ParameterizedTest
	@ValueSource(strings = {"google", "mezon"})
	void callbackCreatesCodeForClientOriginAndExchangeConsumesItOnce(String provider) throws Exception {
		when(states.consume(provider, "state", "browser")).thenReturn(new OAuthStateService.Callback(ORIGIN, "verifier"));
		when(states.allowed(ORIGIN)).thenReturn(ORIGIN);
		SignInResponseDto signInResponseDto = SignInResponseDto.builder().accessToken("a").refreshToken("r").build();
		when(googleOAuthService.exchangeCodeForToken("code", "verifier")).thenReturn("google-token");
		when(mezonOAuthService.exchangeCodeForToken("code", "state")).thenReturn("mezon-token");
		GoogleUser googleUser = mock(GoogleUser.class);
		MezonUser mezonUser = mock(MezonUser.class);
		when(googleOAuthService.getUserInfo("google-token")).thenReturn(googleUser);
		when(mezonOAuthService.getUserInfo("mezon-token")).thenReturn(mezonUser);
		when(users.resolveOAuth(any())).thenReturn(User.create(9L));
		when(authService.signInOAuth(9L, User.Provider.valueOf(provider.toUpperCase()))).thenReturn(signInResponseDto);
		when(oAuthAuthorizationRepository.save(any())).thenAnswer(invocation -> invocation.getArgument(0));

		MockHttpServletResponse mockHttpServletResponse = new MockHttpServletResponse();
		oAuthController.callback(provider, "code", "state", "browser", mockHttpServletResponse);
		verifyNoInteractions(authService);

		if (provider.equals("google")) {
			verify(googleOAuthService).getUserInfo("google-token");
		} else {
			verify(mezonOAuthService).getUserInfo("mezon-token");
		}

		var authorizationCaptor = ArgumentCaptor.forClass(OAuthAuthorization.class);
		verify(oAuthAuthorizationRepository).save(authorizationCaptor.capture());
		OAuthAuthorization oAuthAuthorization = authorizationCaptor.getValue();
		oAuthAuthorization.prePersist();
		when(oAuthAuthorizationRepository.findByOriginAndCode(ORIGIN, oAuthAuthorization.getCode()))
				.thenReturn(Optional.of(oAuthAuthorization));
		assertEquals(ORIGIN, oAuthAuthorization.getOrigin());
		String raw = mockHttpServletResponse.getRedirectedUrl().split("authorization-code=")[1].split("&")[0];
		assertEquals(OpaqueToken.hash(raw), oAuthAuthorization.getCode());
		assertFalse(mockHttpServletResponse.getRedirectedUrl().contains(oAuthAuthorization.getCode()));

		MockHttpServletRequest mockHttpServletRequest = new MockHttpServletRequest();
		mockHttpServletRequest.addHeader("Origin", ORIGIN);
		ExchangeOAuthAuthorizationCodeRequest exchangeOAuthAuthorizationCodeRequest =
				new ExchangeOAuthAuthorizationCodeRequest(raw);
		var response = oAuthController.exchange(mockHttpServletRequest, provider, exchangeOAuthAuthorizationCodeRequest);
		assertEquals("a", response.getData().getAccessToken());
		assertEquals("r", response.getData().getRefreshToken());
		assertThrows(GlobalException.class, () -> oAuthController.exchange(
				mockHttpServletRequest, provider, exchangeOAuthAuthorizationCodeRequest));
	}

	@Test
	void callbackReturnsFixedError() throws Exception {
		when(states.consume("google", "state", "browser")).thenReturn(new OAuthStateService.Callback(ORIGIN, "verifier"));
		when(googleOAuthService.exchangeCodeForToken("code", "verifier")).thenThrow(new IllegalStateException("denied"));
		MockHttpServletResponse mockHttpServletResponse = new MockHttpServletResponse();

		oAuthController.callback("google", "code", "state", "browser", mockHttpServletResponse);

		assertEquals(ORIGIN + "/oauth2-signin-redirect?error-message=oauth_failed", mockHttpServletResponse.getRedirectedUrl());
	}
}
