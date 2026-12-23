package com.mezon.classmanagement.backend.domain.auth.oauth2.controller;

import com.mezon.classmanagement.backend.common.constant.WarningConstant;
import com.mezon.classmanagement.backend.common.dto.ResponseDTO;
import com.mezon.classmanagement.backend.common.exception.entity.GlobalException;
import com.mezon.classmanagement.backend.common.exception.message.CommonExceptionMessage;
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
			HttpServletRequest httpServletRequest,
			HttpServletResponse httpServletResponse
	) throws IOException {
		OAuthStrategy oAuthStrategy = oAuthFactory.getStrategy(provider);

		String origin = httpServletRequest.getHeader("Origin");

		httpServletResponse.sendRedirect(oAuthStrategy.getAuthUrl(origin));
	}

	@Public
	@GetMapping("/callback")
	public void callback(
			@PathVariable String provider,
			@RequestParam("code") String code,
			/* Client URL */
			@RequestParam(value = "state", required = false) String state,
			HttpServletResponse httpServletResponse
	) {
		OAuthStrategy oAuthStrategy = oAuthFactory.getStrategy(provider);

		SignInResponseDto signInResponseDto;

		String clientRedirectUrl;

		try {
			String accessToken = null;

			if (OAuthStrategy.MEZON.equals(oAuthStrategy.getName())) {
				accessToken = mezonOAuthService.exchangeCodeForToken(code, state);
			}
			if (OAuthStrategy.GOOGLE.equals(oAuthStrategy.getName())) {
				accessToken = googleOAuthService.exchangeCodeForToken(code);
			}

			signInResponseDto = oAuthStrategy.auth(accessToken);
			String oauthAuthorizationCode = UUID.randomUUID().toString();

			Assert.notNull(signInResponseDto, CommonExceptionMessage.INTERNAL_SERVER_ERROR);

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
							+ oAuthAuthorization.getCode()
							+ "&provider="
							+ provider;
		} catch (Exception exception) {
			clientRedirectUrl =
					state
							+ "/oauth2-signin-redirect?error-message=" + exception.getMessage();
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