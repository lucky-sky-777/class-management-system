package com.mezon.classmanagement.backend.domain.auth.oauth2.controller;

import com.mezon.classmanagement.backend.common.constant.WarningConstant;
import com.mezon.classmanagement.backend.common.dto.ResponseDTO;
import com.mezon.classmanagement.backend.common.security.annotation.Public;
import com.mezon.classmanagement.backend.domain.auth.dto.signin.SignInResponseDto;
import com.mezon.classmanagement.backend.domain.auth.oauth2.dto.ExchangeOAuthAuthorizationCodeRequest;
import com.mezon.classmanagement.backend.domain.auth.oauth2.service.OAuthStateService;
import org.springframework.http.ResponseCookie;
import org.springframework.web.bind.annotation.CookieValue;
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
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.io.IOException;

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

	OAuthStateService states;
	private static final String COOKIE = "__Host-oauth";

	private void cookie(HttpServletResponse response, String value, int seconds) {
		response.addHeader("Set-Cookie", ResponseCookie.from(COOKIE, value).httpOnly(true)
				.secure(true).sameSite("Lax").maxAge(seconds).path("/").build().toString());
		response.setHeader("Cache-Control", "no-store");
		response.setHeader("Referrer-Policy", "no-referrer");
	}

	@Public
	@PostMapping("/signin")
	public void signin(@PathVariable String provider, HttpServletRequest request, HttpServletResponse response) throws IOException {
		OAuthStrategy strategy = oAuthFactory.getStrategy(provider);
		var login = states.begin(strategy.getName(), request.getHeader("Origin"));
		cookie(response, login.browser(), 300);
		response.sendRedirect(strategy.getAuthUrl(login.state(), login.challenge()));
	}

	@Public
	@GetMapping("/callback")
	public void callback(@PathVariable String provider, @RequestParam(value="code", required=false) String code,
			@RequestParam("state") String state, @CookieValue(COOKIE) String browser,
			HttpServletResponse response) throws IOException {
		OAuthStrategy strategy = oAuthFactory.getStrategy(provider);
		var callback = states.consume(strategy.getName(), state, browser);
		cookie(response, "", 0);
		String base = callback.origin() + "/oauth2-signin-redirect?";
		String query;
		try {
			if (code == null || code.isBlank()) throw new IllegalArgumentException();
			String token = switch (strategy.getName()) {
				case OAuthStrategy.GOOGLE -> googleOAuthService.exchangeCodeForToken(code, callback.verifier());
				case OAuthStrategy.MEZON -> mezonOAuthService.exchangeCodeForToken(code, state);
				default -> throw new IllegalArgumentException();
			};
			String exchangeCode = oAuthAuthorizationService.create(callback.origin(), strategy.getName(), strategy.auth(token));
			query = "authorization-code=" + exchangeCode + "&provider=" + strategy.getName();
		} catch (RuntimeException failed) {
			query = "error-message=oauth_failed";
		}
		response.sendRedirect(base + query);
	}

	@Public
	@PostMapping("/exchange")
	public ResponseDTO<SignInResponseDto> exchange(HttpServletRequest request, @PathVariable String provider,
			@RequestBody ExchangeOAuthAuthorizationCodeRequest code) {
		String origin = states.allowed(request.getHeader("Origin"));
		return ResponseDTO.ok("Exchange successful", oAuthAuthorizationService.exchange(
				origin, oAuthFactory.getStrategy(provider).getName(), code));
	}
}
