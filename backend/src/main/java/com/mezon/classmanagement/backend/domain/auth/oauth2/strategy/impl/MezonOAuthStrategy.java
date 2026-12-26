package com.mezon.classmanagement.backend.domain.auth.oauth2.strategy.impl;

import com.mezon.classmanagement.backend.domain.auth.oauth2.entity.MezonUser;
import com.mezon.classmanagement.backend.domain.auth.oauth2.env.MezonEnv;
import com.mezon.classmanagement.backend.domain.auth.oauth2.service.MezonOAuthService;
import com.mezon.classmanagement.backend.domain.auth.oauth2.strategy.OAuthStrategy;
import com.mezon.classmanagement.backend.domain.auth.service.UserService;
import org.springframework.web.util.UriComponentsBuilder;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.stereotype.Service;

@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@RequiredArgsConstructor
@Service(OAuthStrategy.MEZON)
public class MezonOAuthStrategy implements OAuthStrategy {

	UserService users;
	MezonEnv mezonEnv;
	MezonOAuthService mezonOAuthService;

	@Override
	public String getName() {
		return MEZON;
	}

	@Override
	public String getAuthUrl(String state, String challenge) {
		var builder = UriComponentsBuilder.fromUriString(mezonEnv.AUTH_URL)
				.queryParam("client_id", mezonEnv.CLIENT_ID)
				.queryParam("redirect_uri", mezonEnv.REDIRECT_URI)
				.queryParam("response_type", "code")
				.queryParam("scope", "openid offline")
				.queryParam("state", state);
		if (challenge != null) builder.queryParam("code_challenge_method", "S256").queryParam("code_challenge", challenge);
		return builder.build().encode().toUriString();
	}

	@Override
	public Long auth(String accessToken) {
		MezonUser mezonUser = mezonOAuthService.getUserInfo(accessToken);
		return users.resolveOAuth(mezonUser).getId();
	}

}
