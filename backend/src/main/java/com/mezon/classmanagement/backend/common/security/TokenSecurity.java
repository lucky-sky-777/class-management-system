package com.mezon.classmanagement.backend.common.security;

import com.mezon.classmanagement.backend.common.constant.WarningConstant;
import com.mezon.classmanagement.backend.common.exception.entity.GlobalException;
import com.mezon.classmanagement.backend.common.exception.message.AuthenticationExceptionMessage;
import com.mezon.classmanagement.backend.domain.auth.service.AuthService;
import com.mezon.classmanagement.backend.domain.auth.service.InvalidatedAccessTokenService;
import com.mezon.classmanagement.backend.domain.auth.service.JwtService;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.stereotype.Component;

@SuppressWarnings(value = {WarningConstant.UNUSED})
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@RequiredArgsConstructor
@Component("TokenSecurity")
public class TokenSecurity {

	AuthService authService;
	JwtService jwtService;
	InvalidatedAccessTokenService invalidatedAccessTokenService;

	public static Long currentActor() {
		var authentication = SecurityContextHolder.getContext().getAuthentication();
		if (authentication instanceof JwtAuthenticationToken token && token.isAuthenticated()) {
			try {
				return Long.valueOf(token.getToken().getSubject());
			} catch (NumberFormatException ignored) {
				return null;
			}
		}
		return null;
	}

	public boolean isSelf(Long userId) {
		return userId != null && userId.equals(jwtService.extractUserIdFromAuthentication(authService.getAuthentication()));
	}

	public boolean isValid() {
		Authentication authentication = authService.getAuthentication();
		String jti = jwtService.extractJtiFromAuthentication(authentication);

		return isValid(jti);
	}

	private boolean isValid(String jti) {
		if (invalidatedAccessTokenService.isInvalidated(jti)) {
			throw new GlobalException(GlobalException.Type.INVALID_AUTHENTICATION, AuthenticationExceptionMessage.UNAUTHORIZED);
		}

		return true;
	}

}
