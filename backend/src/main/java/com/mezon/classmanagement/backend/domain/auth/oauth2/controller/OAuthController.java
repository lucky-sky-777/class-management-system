package com.mezon.classmanagement.backend.domain.auth.oauth2.controller;

import com.google.common.hash.Hashing;
import com.mezon.classmanagement.backend.common.constant.WarningConstant;
import com.mezon.classmanagement.backend.common.dto.ResponseDTO;
import com.mezon.classmanagement.backend.common.exception.entity.GlobalException;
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

	CorsConfig cors;
	OAuthFactory oAuthFactory;

	OAuthAuthorizationService oAuthAuthorizationService;

	GoogleOAuthService googleOAuthService;
	MezonOAuthService mezonOAuthService;

	@Public
	@PostMapping("/signin")
	public void signin(
			@PathVariable String provider,
			HttpServletRequest request,
			HttpServletResponse response
	) throws IOException {
		OAuthStrategy strategy = oAuthFactory.getStrategy(provider);

		String origin = request.getHeader("Origin");
		if (!cors.allows(origin)) {
			throw new GlobalException(GlobalException.Type.INVALID_REQUEST, "Invalid sign-in origin");
		}

		byte[] bytes = new byte[32];
		RANDOM.nextBytes(bytes);
		String verifier = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
		String state = UUID.randomUUID().toString();
		HttpSession session = request.getSession();
		request.changeSessionId();
		session.setAttribute(FLOW, new Login(origin, provider, state, verifier,
				Instant.now().plusSeconds(300), new AtomicBoolean()));

		String url = strategy.getAuthUrl(state);
		if (OAuthStrategy.GOOGLE.equals(strategy.getName())) {
			String challenge = Base64.getUrlEncoder().withoutPadding().encodeToString(
					Hashing.sha256().hashString(verifier, StandardCharsets.US_ASCII).asBytes());
			url += "&code_challenge_method=S256&code_challenge=" + challenge;
		}
		response.sendRedirect(url);
	}

	@Public
	@GetMapping("/callback")
	public void callback(
			@PathVariable String provider,
			@RequestParam("code") String code,
			@RequestParam("state") String state,
			HttpServletRequest request,
			HttpServletResponse response
	) {
		HttpSession session = request.getSession(false);
		if (session == null || !(session.getAttribute(FLOW) instanceof Login login)
				|| !login.provider().equals(provider) || !login.state().equals(state)
				|| !login.expires().isAfter(Instant.now()) || !cors.allows(login.origin())
				|| !login.consumed().compareAndSet(false, true)) {
			throw new GlobalException(GlobalException.Type.INVALID_REQUEST, "Invalid sign-in state");
		}
		session.removeAttribute(FLOW);
		OAuthStrategy strategy = oAuthFactory.getStrategy(provider);

		SignInResponseDto signInResponseDto;

		String clientRedirectUrl;

		try {
			String accessToken = null;

			if (OAuthStrategy.MEZON.equals(strategy.getName())) {
				accessToken = mezonOAuthService.exchangeCodeForToken(code, state);

			}
			if (OAuthStrategy.GOOGLE.equals(strategy.getName())) {
				accessToken = googleOAuthService.exchangeCodeForToken(code, login.verifier());
			}

			signInResponseDto = strategy.auth(accessToken);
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
		} catch (Exception e) {
			clientRedirectUrl =
					login.origin()
							+ "/oauth2-signin-redirect?error-message=Sign-in%20failed";
		}

		try {
			response.sendRedirect(clientRedirectUrl);
		} catch (IOException ie) {
			throw new GlobalException(GlobalException.Type.INTERNAL_SERVER_ERROR, "Internal server error");
		}
	}

	@Public
	@PostMapping("/exchange")
	public ResponseDTO<SignInResponseDto> exchange(
			HttpServletRequest httpServletRequest,
			@PathVariable String provider,
			@RequestBody ExchangeOAuthAuthorizationCodeRequest request
	) {
		OAuthStrategy oAuthStrategy = oAuthFactory.getStrategy(provider);

		String origin = httpServletRequest.getHeader("Origin");
		if (!cors.allows(origin)) {
			throw new GlobalException(GlobalException.Type.INVALID_REQUEST, "Invalid sign-in origin");
		}

		OAuthAuthorization oAuthAuthorization = oAuthAuthorizationService.exchange(origin, oAuthStrategy.getName(), request);
		SignInResponseDto response = SignInResponseDto.builder()
				.accessToken(oAuthAuthorization.getAccessToken())
				.refreshToken(oAuthAuthorization.getRefreshToken())
				.build();

		return ResponseDTO.ok(
				"Exchange oauth authorization code successful",
				response
		);
	}

}