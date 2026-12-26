package com.mezon.classmanagement.backend.domain.auth.oauth2.strategy.impl;

import com.mezon.classmanagement.backend.domain.auth.oauth2.entity.GoogleUser;
import com.mezon.classmanagement.backend.domain.auth.oauth2.env.GoogleEnv;
import com.mezon.classmanagement.backend.domain.auth.oauth2.service.GoogleOAuthService;
import com.mezon.classmanagement.backend.domain.auth.oauth2.strategy.OAuthStrategy;
import com.mezon.classmanagement.backend.domain.auth.service.UserService;
import org.springframework.web.util.UriComponentsBuilder;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.stereotype.Service;

@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@RequiredArgsConstructor
@Service(OAuthStrategy.GOOGLE)
public class GoogleOAuthStrategy implements OAuthStrategy {

	UserService users;
	GoogleEnv googleEnv;
	GoogleOAuthService googleOAuthService;

	@Override
	public String getName() {
		return GOOGLE;
	}

	@Override
	public String getAuthUrl(String state, String challenge) {
		var builder = UriComponentsBuilder.fromUriString(googleEnv.AUTH_URL)
				.queryParam("client_id", googleEnv.CLIENT_ID)
				.queryParam("redirect_uri", googleEnv.REDIRECT_URI)
				.queryParam("response_type", "code")
				.queryParam("scope", "openid email profile")
				.queryParam("state", state);
		if (challenge != null) builder.queryParam("code_challenge_method", "S256").queryParam("code_challenge", challenge);
		return builder.build().encode().toUriString();
	}

	@Override
	public Long auth(String accessToken) {
		GoogleUser googleUser = googleOAuthService.getUserInfo(accessToken);
		return users.resolveOAuth(googleUser).getId();
	}

}
