package com.mezon.classmanagement.backend.domain.auth.oauth2.controller;

import com.mezon.classmanagement.backend.common.constant.ClientConstant;
import com.mezon.classmanagement.backend.common.constant.WarningConstant;
import com.mezon.classmanagement.backend.common.dto.ResponseDTO;
import com.mezon.classmanagement.backend.common.exception.entity.GlobalException;
import com.mezon.classmanagement.backend.common.security.annotation.Public;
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
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.UUID;

@SuppressWarnings({WarningConstant.SPELL_CHECKING_INSPECTION})
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@RequiredArgsConstructor
@RequestMapping("/api/auth/{provider}")
@RestController
public class OAuthController {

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

		String url = strategy.getAuthUrl(origin);

		response.sendRedirect(url);
	}

	@Public
	@GetMapping("/callback")
	public void callback(
			@PathVariable String provider,
			@RequestParam("code") String code,
			/* Client URL */
			@RequestParam(value = "state", required = false) String state,
			HttpServletResponse response
	) {
		OAuthStrategy strategy = oAuthFactory.getStrategy(provider);

		SignInResponseDto signInResponseDto;

		String clientRedirectUrl;

		if (state == null || !ClientConstant.ALLOWED_ORIGIN_LIST.contains(state)) {
			throw new GlobalException(GlobalException.Type.INVALID_REQUEST, "Invalid OAuth redirect origin");
		}

		try {
			String accessToken = null;

			if (OAuthStrategy.MEZON.equals(strategy.getName())) {
				accessToken = mezonOAuthService.exchangeCodeForToken(code, state);

			}
			if (OAuthStrategy.GOOGLE.equals(strategy.getName())) {
				accessToken = googleOAuthService.exchangeCodeForToken(code);
			}

			signInResponseDto = strategy.auth(accessToken);
			String oauthAuthorizationCode = UUID.randomUUID().toString();

			Assert.notNull(signInResponseDto, "Internal server error");

			OAuthAuthorization oAuthAuthorization = oAuthAuthorizationService.create(
					oauthAuthorizationCode,
					state,
					provider,
					signInResponseDto.getAccessToken(),
					signInResponseDto.getRefreshToken()
			);

			clientRedirectUrl =
					state
							+ "/oauth2-signin-redirect?authorization-code="
							+ URLEncoder.encode(oAuthAuthorization.getCode(), StandardCharsets.UTF_8)
							+ "&provider="
							+ URLEncoder.encode(provider, StandardCharsets.UTF_8);
		} catch (Exception e) {
			String safeMsg = e.getMessage() != null ? e.getMessage() : "Authentication failed";
			clientRedirectUrl =
					state
							+ "/oauth2-signin-redirect?error-message="
							+ URLEncoder.encode(safeMsg, StandardCharsets.UTF_8);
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