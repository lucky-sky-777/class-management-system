package com.mezon.classmanagement.backend.domain.auth.service;

import com.mezon.classmanagement.backend.common.exception.entity.GlobalException;
import com.mezon.classmanagement.backend.common.exception.message.AuthenticationExceptionMessage;
import com.mezon.classmanagement.backend.domain.auth.entity.RefreshToken;
import com.mezon.classmanagement.backend.domain.auth.repository.RefreshTokenRepository;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;

@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@RequiredArgsConstructor
@Service
public class RefreshTokenService {

    /**
     * Repository
     */

    RefreshTokenRepository refreshTokenRepository;

    @Transactional
    public void consume(String jti) {
        if (refreshTokenRepository.consume(jti, Instant.now()) != 1) {
            throw new GlobalException(GlobalException.Type.INVALID_AUTHENTICATION, AuthenticationExceptionMessage.INVALID_REFRESH_TOKEN);
        }
    }

    @Transactional
    public void revokeByJti(String jti) {
        RefreshToken refreshToken = findByJtiOrThrow(jti);
        refreshToken.setRevoked(true);
        save(refreshToken);
    }

    /**
     * Action
     */

    @Transactional
    public RefreshToken save(RefreshToken refreshToken) {
        return refreshTokenRepository.save(refreshToken);
    }

    /**
     * Find
     */

    @Transactional(readOnly = true)
    public RefreshToken findByJtiOrThrow(String jti) {
        return refreshTokenRepository
                .findByJti(jti)
                .orElseThrow(() ->
                        new GlobalException(GlobalException.Type.NOT_EXISTS, AuthenticationExceptionMessage.MISSING_REFRESH_TOKEN)
                );
    }

    /**
     * Validate
     */

    @Transactional(readOnly = true)
    public boolean isRevoked(String jti) {
        return refreshTokenRepository
                .findProjectedByJti(jti)
                .map(item -> item.getRevoked())
                .orElse(true);
    }

    @Transactional(readOnly = true)
    public boolean isExpired(String jti) {
        return refreshTokenRepository
                .findProjectedByJti(jti)
                .map(item -> item.getExpiryDate().isBefore(Instant.now()))
                .orElse(true);
    }

    @Transactional(readOnly = true)
    public void throwIfIsRevoked(String jti) {
        if (isRevoked(jti)) {
            throw new GlobalException(GlobalException.Type.INVALID_AUTHENTICATION, AuthenticationExceptionMessage.REVOKED_REFRESH_TOKEN);
        }
    }

    @Transactional(readOnly = true)
    public void throwIfIsExpired(String jti) {
        if (isExpired(jti)) {
            throw new GlobalException(GlobalException.Type.INVALID_AUTHENTICATION, AuthenticationExceptionMessage.EXPIRED_REFRESH_TOKEN);
        }
    }

}