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
	private final OAuthController oAuthController = new OAuthController(
			new OAuthFactory(Map.of(
					"google", new GoogleOAuthStrategy(authService, googleEnv, googleOAuthService),
					"mezon", new MezonOAuthStrategy(authService, mezonEnv, mezonOAuthService))),
			new OAuthAuthorizationService(oAuthAuthorizationRepository), googleOAuthService, mezonOAuthService);

	@Test
	void acceptsOnlyExactOriginsInConfiguration() {
		for (String value : List.of("*", "https://class.test/path", "https://user@class.test", "http://class.test")) {
			assertThrows(IllegalArgumentException.class, () -> new CorsConfig(List.of(value)));
		}
		assertTrue(new CorsConfig(List.of("http://localhost:5173")).allows("http://localhost:5173"));
	}

	@ParameterizedTest
	@ValueSource(strings = {"google", "mezon"})
	void redirectsWithClientOriginWithoutCreatingSession(String provider) throws Exception {
		googleEnv.AUTH_URL = mezonEnv.AUTH_URL = "https://provider.test/auth";
		googleEnv.CLIENT_ID = mezonEnv.CLIENT_ID = "client";
		googleEnv.REDIRECT_URI = mezonEnv.REDIRECT_URI = "https://backend.test/callback";
		MockHttpServletRequest mockHttpServletRequest = new MockHttpServletRequest();
		mockHttpServletRequest.addHeader("Origin", ORIGIN);
		MockHttpServletResponse mockHttpServletResponse = new MockHttpServletResponse();

		oAuthController.signin(provider, mockHttpServletRequest, mockHttpServletResponse);

		String providerParameters = provider.equals("google")
				? "scope=email profile&access_type=offline"
				: "scope=openid+offline";
		assertEquals("https://provider.test/auth?client_id=client&redirect_uri=https://backend.test/callback"
				+ "&response_type=code&" + providerParameters + "&state=" + ORIGIN,
				mockHttpServletResponse.getRedirectedUrl());
		assertNull(mockHttpServletRequest.getSession(false));
	}

	@ParameterizedTest
	@ValueSource(strings = {"google", "mezon"})
	void callbackCreatesCodeForClientOriginAndExchangeConsumesItOnce(String provider) {
		SignInResponseDto signInResponseDto = SignInResponseDto.builder().accessToken("a").refreshToken("r").build();
		when(googleOAuthService.exchangeCodeForToken("code")).thenReturn("google-token");
		when(mezonOAuthService.exchangeCodeForToken("code", ORIGIN)).thenReturn("mezon-token");
		GoogleUser googleUser = mock(GoogleUser.class);
		MezonUser mezonUser = mock(MezonUser.class);
		when(googleOAuthService.getUserInfo("google-token")).thenReturn(googleUser);
		when(mezonOAuthService.getUserInfo("mezon-token")).thenReturn(mezonUser);
		when(authService.signInGoogle(googleUser)).thenReturn(signInResponseDto);
		when(authService.signInMezon(mezonUser)).thenReturn(signInResponseDto);
		when(oAuthAuthorizationRepository.save(any())).thenAnswer(invocation -> invocation.getArgument(0));

		MockHttpServletResponse mockHttpServletResponse = new MockHttpServletResponse();
		oAuthController.callback(provider, "code", ORIGIN, mockHttpServletResponse);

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
		assertEquals(ORIGIN + "/oauth2-signin-redirect?authorization-code=" + oAuthAuthorization.getCode()
				+ "&provider=" + provider, mockHttpServletResponse.getRedirectedUrl());

		MockHttpServletRequest mockHttpServletRequest = new MockHttpServletRequest();
		mockHttpServletRequest.addHeader("Origin", ORIGIN);
		ExchangeOAuthAuthorizationCodeRequest exchangeOAuthAuthorizationCodeRequest =
				new ExchangeOAuthAuthorizationCodeRequest(oAuthAuthorization.getCode());
		var response = oAuthController.exchange(mockHttpServletRequest, provider, exchangeOAuthAuthorizationCodeRequest);
		assertEquals("a", response.getData().getAccessToken());
		assertEquals("r", response.getData().getRefreshToken());
		assertThrows(GlobalException.class, () -> oAuthController.exchange(
				mockHttpServletRequest, provider, exchangeOAuthAuthorizationCodeRequest));
	}

	@Test
	void callbackRedirectsWithProviderMessage() {
		when(googleOAuthService.exchangeCodeForToken("code")).thenThrow(new IllegalStateException("denied"));
		MockHttpServletResponse mockHttpServletResponse = new MockHttpServletResponse();

		oAuthController.callback("google", "code", ORIGIN, mockHttpServletResponse);

		assertEquals(ORIGIN + "/oauth2-signin-redirect?error-message=denied", mockHttpServletResponse.getRedirectedUrl());
	}
}
