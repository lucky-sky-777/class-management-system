package com.mezon.classmanagement.backend.common.security.validator;

import com.mezon.classmanagement.backend.domain.auth.service.AuthSessions;
import com.mezon.classmanagement.backend.common.constant.JwtConstant;
import com.mezon.classmanagement.backend.domain.auth.service.InvalidatedAccessTokenService;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.jspecify.annotations.NullMarked;
import org.springframework.security.oauth2.core.OAuth2Error;
import org.springframework.security.oauth2.core.OAuth2TokenValidator;
import org.springframework.security.oauth2.core.OAuth2TokenValidatorResult;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Component;

@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@RequiredArgsConstructor
@Component
public class AccessTokenValidator implements OAuth2TokenValidator<Jwt> {

	InvalidatedAccessTokenService invalidatedAccessTokenService;

	AuthSessions sessions;

	@NullMarked
	@Override
	public OAuth2TokenValidatorResult validate(Jwt jwt) {
		if (!JwtConstant.TYPE_ACCESS.equals(jwt.getClaims().get(JwtConstant.CLAIM_TYPE))
				|| jwt.getId() == null || jwt.getSubject() == null || !sessions.active(jwt)
				|| invalidatedAccessTokenService.isInvalidated(jwt.getId())) {
			return OAuth2TokenValidatorResult.failure(new OAuth2Error("invalid_token"));
		}

		return OAuth2TokenValidatorResult.success();
	}

}
