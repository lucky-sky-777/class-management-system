package com.mezon.classmanagement.backend.domain.auth.service;

import com.mezon.classmanagement.backend.common.constant.ForgotPasswordConstant;
import com.mezon.classmanagement.backend.common.exception.entity.GlobalException;
import com.mezon.classmanagement.backend.common.exception.message.AuthenticationExceptionMessage;
import com.mezon.classmanagement.backend.common.util.CodeGenerator;
import com.mezon.classmanagement.backend.common.util.DateTimeUtils;
import com.mezon.classmanagement.backend.domain.auth.entity.PasswordResetToken;
import com.mezon.classmanagement.backend.domain.auth.repository.PasswordResetTokenRepository;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;

@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@RequiredArgsConstructor
@Service
public class PasswordResetTokenService {

    PasswordResetTokenRepository passwordResetTokenRepository;
    PasswordEncoder passwordEncoder;
    ForgotPasswordConstant forgotPasswordConstant;

    @Transactional
    public String createOtp(Long userId) {
        // Vô hiệu hoá mã cũ chưa dùng (nếu có) để tránh tồn tại nhiều mã hợp lệ cùng lúc
        passwordResetTokenRepository
                .findFirstByUserIdAndUsedFalseOrderByIdDesc(userId)
                .ifPresent(old -> {
                    old.setUsed(true);
                    passwordResetTokenRepository.save(old);
                });

        String rawCode = CodeGenerator.generate(forgotPasswordConstant.OTP_LENGTH);

        PasswordResetToken passwordResetToken = PasswordResetToken.builder()
                .userId(userId)
                .codeHash(passwordEncoder.encode(rawCode))
                .expiryDate(
                        Instant.ofEpochMilli(
                                DateTimeUtils.minutesInTimestamp(forgotPasswordConstant.OTP_EXPIRY_MINUTES)
                        )
                )
                .build();

        passwordResetTokenRepository.save(passwordResetToken);

        return rawCode;
    }

    @Transactional
    public void verifyAndConsume(Long userId, String rawCode) {
        PasswordResetToken passwordResetToken = passwordResetTokenRepository
                .findFirstByUserIdAndUsedFalseOrderByIdDesc(userId)
                .orElseThrow(() ->
                        new GlobalException(GlobalException.Type.INVALID_REQUEST, AuthenticationExceptionMessage.INVALID_CODE)
                );

        if (passwordResetToken.getExpiryDate().isBefore(Instant.now())) {
            throw new GlobalException(GlobalException.Type.INVALID_REQUEST, AuthenticationExceptionMessage.EXPIRED_CODE);
        }

        if (passwordResetToken.getAttempts() >= forgotPasswordConstant.MAX_ATTEMPTS) {
            throw new GlobalException(GlobalException.Type.INVALID_REQUEST, AuthenticationExceptionMessage.TOO_MANY_ATTEMPTS);
        }

        if (!passwordEncoder.matches(rawCode, passwordResetToken.getCodeHash())) {
            passwordResetToken.setAttempts(passwordResetToken.getAttempts() + 1);
            passwordResetTokenRepository.save(passwordResetToken);
            throw new GlobalException(GlobalException.Type.INVALID_REQUEST, AuthenticationExceptionMessage.INCORRECT_CODE);
        }

        passwordResetToken.setUsed(true);
        passwordResetTokenRepository.save(passwordResetToken);
    }

}