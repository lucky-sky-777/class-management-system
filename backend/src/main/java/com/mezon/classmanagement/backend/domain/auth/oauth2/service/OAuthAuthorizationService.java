package com.mezon.classmanagement.backend.domain.auth.oauth2.service;

import com.mezon.classmanagement.backend.common.security.OpaqueToken;
import com.mezon.classmanagement.backend.domain.auth.service.AuthService;
import com.mezon.classmanagement.backend.domain.auth.dto.signin.SignInResponseDto;
import com.mezon.classmanagement.backend.common.exception.entity.GlobalException;
import com.mezon.classmanagement.backend.common.exception.message.AuthenticationExceptionMessage;
import com.mezon.classmanagement.backend.common.exception.message.CommonExceptionMessage;
import com.mezon.classmanagement.backend.common.mapper.UserProviderMapper;
import com.mezon.classmanagement.backend.domain.auth.oauth2.dto.ExchangeOAuthAuthorizationCodeRequest;
import com.mezon.classmanagement.backend.domain.auth.oauth2.entity.OAuthAuthorization;
import com.mezon.classmanagement.backend.domain.auth.oauth2.repository.OAuthAuthorizationRepository;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.Locale;
import java.util.Objects;

@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@RequiredArgsConstructor
@Service
public class OAuthAuthorizationService {

	OAuthAuthorizationRepository oAuthAuthorizationRepository;

	AuthService auth;

	@Transactional
	public String create(String origin, String provider, Long userId) {
		String raw = OpaqueToken.generate();
		save(OAuthAuthorization.builder().code(OpaqueToken.hash(raw)).origin(origin)
				.provider(UserProviderMapper.toUserProvider(provider)).userId(userId).build());
		return raw;
	}

	@Transactional
	public SignInResponseDto exchange(String origin, String provider, ExchangeOAuthAuthorizationCodeRequest exchangeOAuthAuthorizationCodeRequest) {
		OAuthAuthorization oAuthAuthorization = findByOriginAndCodeOrThrow(origin, OpaqueToken.hash(exchangeOAuthAuthorizationCodeRequest.getOAuthAuthorizationCode()));

		if (!Objects.equals(provider.toLowerCase(Locale.ROOT), oAuthAuthorization.getProvider().name().toLowerCase(Locale.ROOT))) {
			throw new GlobalException(GlobalException.Type.INVALID_REQUEST, CommonExceptionMessage.INVALID_REQUEST);
		}
		if (!oAuthAuthorization.getExpiryDate().isAfter(Instant.now())) {
			throw new GlobalException(GlobalException.Type.INVALID_AUTHENTICATION, AuthenticationExceptionMessage.EXPIRED_AUTHORIZATION_CODE);
		}
		if (oAuthAuthorization.getUsed()) {
			throw new GlobalException(GlobalException.Type.INVALID_AUTHENTICATION, AuthenticationExceptionMessage.USED_AUTHORIZATION_CODE);
		}

		oAuthAuthorization.setUsed(true);

		save(oAuthAuthorization);
		return auth.signInOAuth(oAuthAuthorization.getUserId(), oAuthAuthorization.getProvider());
	}

	@Transactional
	public OAuthAuthorization save(OAuthAuthorization oAuthAuthorization) {
		return oAuthAuthorizationRepository.save(oAuthAuthorization);
	}

	@Transactional
	public OAuthAuthorization findByOriginAndCodeOrThrow(String origin, String code) {
		return oAuthAuthorizationRepository
				.findByOriginAndCode(origin, code)
				.orElseThrow(() ->
						new GlobalException(GlobalException.Type.NOT_EXISTS, AuthenticationExceptionMessage.MISSING_AUTHORIZATION_CODE)
				);
	}

}
