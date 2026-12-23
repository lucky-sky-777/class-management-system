package com.mezon.classmanagement.backend.domain.auth.oauth2.factory;

import com.mezon.classmanagement.backend.common.exception.entity.GlobalException;
import com.mezon.classmanagement.backend.common.exception.message.AuthenticationExceptionMessage;
import com.mezon.classmanagement.backend.domain.auth.oauth2.strategy.OAuthStrategy;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.stereotype.Component;

import java.util.Map;

@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@RequiredArgsConstructor
@Component
public class OAuthFactory {

	Map<String, OAuthStrategy> strategies;

	public OAuthStrategy getStrategy(String provider) {
		OAuthStrategy oAuthStrategy = strategies.get(provider.toLowerCase());
		if (oAuthStrategy == null) {
			throw new GlobalException(GlobalException.Type.INVALID_REQUEST, AuthenticationExceptionMessage.UNSUPPORTED_PROVIDER.formatted(provider));
		}

		return oAuthStrategy;
	}

}