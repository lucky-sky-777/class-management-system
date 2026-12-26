package com.mezon.classmanagement.backend.domain.auth.service;

import com.mezon.classmanagement.backend.common.constant.JwtConstant;
import com.mezon.classmanagement.backend.common.exception.entity.GlobalException;
import java.time.Instant;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthSessions {
    private final JdbcTemplate jdbc;

    public UUID open(Long userId) {
        UUID id = UUID.randomUUID();
        jdbc.update("insert into auth_sessions(id,user_id,expires_at) values (?,?,now()+interval '7 days')", id, userId);
        return id;
    }

    public boolean active(Jwt jwt) {
        if (!JwtConstant.ISSUER.equals(jwt.getClaimAsString("iss")) || jwt.getAudience() == null
                || !jwt.getAudience().contains(JwtConstant.AUDIENCE)
                || jwt.getExpiresAt() == null || !jwt.getExpiresAt().isAfter(Instant.now())
                || jwt.getIssuedAt() == null || jwt.getClaimAsString("session_id") == null) return false;
        try {
            return Boolean.TRUE.equals(jdbc.queryForObject("""
                select exists(select 1 from auth_sessions s join users u on u.id=s.user_id
                    where s.id=? and s.user_id=? and s.revoked_at is null
                    and s.expires_at>now() and u.status<>'BANNED' and u.username=?)
                """, Boolean.class, sessionId(jwt), Long.valueOf(jwt.getSubject()), jwt.getClaimAsString("username")));
        } catch (IllegalArgumentException invalid) {
            return false;
        }
    }

    public UUID sessionId(Jwt jwt) {
        return UUID.fromString(jwt.getClaimAsString("session_id"));
    }

    public void extend(UUID id) {
        if (jdbc.update("""
                update auth_sessions set expires_at=now()+interval '7 days'
                where id=? and revoked_at is null and expires_at>now()
                """, id) != 1) throw new GlobalException(GlobalException.Type.INVALID_AUTHENTICATION);
    }

    public void revoke(Jwt jwt) {
        jdbc.update("update auth_sessions set revoked_at=now() where id=? and user_id=?",
                sessionId(jwt), Long.valueOf(jwt.getSubject()));
    }
}
