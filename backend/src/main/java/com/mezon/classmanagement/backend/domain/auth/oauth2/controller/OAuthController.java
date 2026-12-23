package com.mezon.classmanagement.backend.domain.auth.oauth2.controller;

import com.google.common.hash.Hashing;
import com.mezon.classmanagement.backend.common.constant.WarningConstant;
import com.mezon.classmanagement.backend.common.dto.ResponseDTO;
import com.mezon.classmanagement.backend.common.exception.entity.GlobalException;
import com.mezon.classmanagement.backend.common.exception.message.AuthenticationExceptionMessage;
import com.mezon.classmanagement.backend.common.exception.message.CommonExceptionMessage;
import com.mezon.classmanagement.backend.common.security.annotation.Public;
import com.mezon.classmanagement.backend.config.CorsConfig;
import com.mezon.classmanagement.backend.domain.auth.dto.signin.SignInResponseDto;
import com.mezon.classmanagement.backend.domain.auth.oauth2.dto.ExchangeOAuthAuthorizationCodeRequest;
import com.mezon.classmanagement.backend.domain.auth.oauth2.entity.OAuthAuthorization;
import com.mezon.classmanagement.backend.domain.auth.oauth2.factory.OAuthFactory;
import com.mezon.classmanagement.backend.domain.auth.oauth2.service.GoogleOAuthService;
import com.mezon.classmanagement.backend.domain.auth.oauth2.service.MezonOAuthService;
import com.mezon.classmanagement.backend.domain.auth.oauth2.service.OAuthAuthorizationService;
import com.mezon.classmanagement.backend.domain.auth.oauth2.strategy.OAuthStrategy;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.util.Assert;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.security.SecureRandom;
import java.time.Instant;
import java.util.Base64;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicBoolean;

@SuppressWarnings({WarningConstant.SPELL_CHECKING_INSPECTION})
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@RequiredArgsConstructor
@RequestMapping("/api/auth/{provider}")
@RestController
public class OAuthController {

	private static final String FLOW = OAuthController.class.getName() + ".login";
	private static final SecureRandom RANDOM = new SecureRandom();

	private record Login(String origin, String provider, String state, String verifier,
						 Instant expires, AtomicBoolean consumed) {}

	CorsConfig corsConfig;
	OAuthFactory oAuthFactory;

	OAuthAuthorizationService oAuthAuthorizationService;

	GoogleOAuthService googleOAuthService;
	MezonOAuthService mezonOAuthService;

	@Public
	@PostMapping("/signin")
	public void signin(
			@PathVariable String provider,
			HttpServletRequest httpServletRequest,
			HttpServletResponse httpServletResponse
	) throws IOException {
		OAuthStrategy oAuthStrategy = oAuthFactory.getStrategy(provider);

		String origin = httpServletRequest.getHeader("Origin");
		if (!corsConfig.allows(origin)) {
			throw new GlobalException(GlobalException.Type.INVALID_REQUEST, AuthenticationExceptionMessage.INVALID_ORIGIN);
		}

		byte[] bytes = new byte[32];
		RANDOM.nextBytes(bytes);
		String verifier = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
		String state = UUID.randomUUID().toString();
		HttpSession httpSession = httpServletRequest.getSession();
		httpServletRequest.changeSessionId();
		httpSession.setAttribute(FLOW, new Login(origin, provider, state, verifier,
				Instant.now().plusSeconds(300), new AtomicBoolean()));

		String url = oAuthStrategy.getAuthUrl(state);
		if (OAuthStrategy.GOOGLE.equals(oAuthStrategy.getName())) {
			String challenge = Base64.getUrlEncoder().withoutPadding().encodeToString(
					Hashing.sha256().hashString(verifier, StandardCharsets.US_ASCII).asBytes());
			url += "&code_challenge_method=S256&code_challenge=" + challenge;
		}
		httpServletResponse.sendRedirect(url);
	}

	@Public
	@GetMapping("/callback")
	public void callback(
			@PathVariable String provider,
			@RequestParam("code") String code,
			@RequestParam("state") String state,
			HttpServletRequest httpServletRequest,
			HttpServletResponse httpServletResponse
	) {
		HttpSession httpSession = httpServletRequest.getSession(false);
		if (httpSession == null || !(httpSession.getAttribute(FLOW) instanceof Login login)
				|| !login.provider().equals(provider) || !login.state().equals(state)
				|| !login.expires().isAfter(Instant.now()) || !corsConfig.allows(login.origin())
				|| !login.consumed().compareAndSet(false, true)) {
			throw new GlobalException(GlobalException.Type.INVALID_REQUEST, AuthenticationExceptionMessage.INVALID_STATE);
		}
		httpSession.removeAttribute(FLOW);
		OAuthStrategy oAuthStrategy = oAuthFactory.getStrategy(provider);

		SignInResponseDto signInResponseDto;

		String clientRedirectUrl;

		try {
			String accessToken = null;

			if (OAuthStrategy.MEZON.equals(oAuthStrategy.getName())) {
				accessToken = mezonOAuthService.exchangeCodeForToken(code, state);

			}
			if (OAuthStrategy.GOOGLE.equals(oAuthStrategy.getName())) {
				accessToken = googleOAuthService.exchangeCodeForToken(code, login.verifier());
			}

			signInResponseDto = oAuthStrategy.auth(accessToken);
			String oauthAuthorizationCode = UUID.randomUUID().toString();

			Assert.notNull(signInResponseDto, "Internal server error");

			OAuthAuthorization oAuthAuthorization = oAuthAuthorizationService.create(
					oauthAuthorizationCode,
					login.origin(),
					provider,
					signInResponseDto.getAccessToken(),
					signInResponseDto.getRefreshToken()
			);

			clientRedirectUrl =
					login.origin()
							+ "/oauth2-signin-redirect?authorization-code="
							+ oAuthAuthorization.getCode()
							+ "&provider="
							+ provider;
		} catch (Exception exception) {
			clientRedirectUrl =
					login.origin()
							+ "/oauth2-signin-redirect?error-message=" + AuthenticationExceptionMessage.ENCODED_SIGN_IN_FAILURE;
		}

		try {
			httpServletResponse.sendRedirect(clientRedirectUrl);
		} catch (IOException iOException) {
			throw new GlobalException(GlobalException.Type.INTERNAL_SERVER_ERROR, CommonExceptionMessage.INTERNAL_SERVER_ERROR);
		}
	}

	@Public
	@PostMapping("/exchange")
	public ResponseDTO<SignInResponseDto> exchange(
			HttpServletRequest httpServletRequest,
			@PathVariable String provider,
			@RequestBody ExchangeOAuthAuthorizationCodeRequest exchangeOAuthAuthorizationCodeRequest
	) {
		OAuthStrategy oAuthStrategy = oAuthFactory.getStrategy(provider);

		String origin = httpServletRequest.getHeader("Origin");
		if (!corsConfig.allows(origin)) {
			throw new GlobalException(GlobalException.Type.INVALID_REQUEST, AuthenticationExceptionMessage.INVALID_ORIGIN);
		}

		OAuthAuthorization oAuthAuthorization = oAuthAuthorizationService.exchange(origin, oAuthStrategy.getName(), exchangeOAuthAuthorizationCodeRequest);
		SignInResponseDto signInResponseDto = SignInResponseDto.builder()
				.accessToken(oAuthAuthorization.getAccessToken())
				.refreshToken(oAuthAuthorization.getRefreshToken())
				.build();

		return ResponseDTO.ok(
				"Exchange oauth authorization code successful",
				signInResponseDto
		);
	}

}