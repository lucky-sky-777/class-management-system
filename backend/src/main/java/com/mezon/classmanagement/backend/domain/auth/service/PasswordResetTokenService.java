package com.mezon.classmanagement.backend.domain.auth.service;

import com.mezon.classmanagement.backend.domain.auth.repository.UserRepository;
import com.mezon.classmanagement.backend.common.constant.ForgotPasswordConstant;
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

    UserRepository users;

    @Transactional
    public String createOtp(Long userId) {
        if (users.lockById(userId).filter(u -> u.isEnabled() && u.isAccountNonLocked()).isEmpty()) return null;
        var old = passwordResetTokenRepository.findFirstByUserIdOrderByIdDesc(userId).orElse(null);
        if (old != null) {
            if (old.getCreatedAt().plusSeconds(forgotPasswordConstant.RESEND_COOLDOWN_SECONDS).isAfter(Instant.now())) return null;
            old.setUsed(true);
            passwordResetTokenRepository.saveAndFlush(old);
        }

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
    public boolean verifyAndConsume(Long userId, String rawCode, String newPassword) {
        var user = users.lockById(userId).filter(u -> u.isEnabled() && u.isAccountNonLocked()).orElse(null);
        if (user == null) return false;
        var token = passwordResetTokenRepository.findFirstByUserIdAndUsedFalseOrderByIdDesc(userId).orElse(null);
        if (token == null || !token.getExpiryDate().isAfter(Instant.now())
                || token.getAttempts() >= forgotPasswordConstant.MAX_ATTEMPTS) return false;
        if (!passwordEncoder.matches(rawCode, token.getCodeHash())) {
            token.setAttempts(token.getAttempts() + 1);
            token.setUsed(token.getAttempts() >= forgotPasswordConstant.MAX_ATTEMPTS);
            return false;
        }
        token.setUsed(true);
        user.setPasswordHash(passwordEncoder.encode(newPassword));
        return true;
    }
}
