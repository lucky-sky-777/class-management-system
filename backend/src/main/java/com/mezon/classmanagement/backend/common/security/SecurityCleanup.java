package com.mezon.classmanagement.backend.common.security;

import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class SecurityCleanup {
    private final JdbcTemplate jdbc;

    @Scheduled(fixedDelay = 300000)
    public void purge() {
        jdbc.update("delete from oauth_states where expires_at<=now()");
        jdbc.update("delete from suggestion_tokens where expires_at<=now()");
        jdbc.update("delete from oauth_authorizations where used or expiry_date<=now()");
        jdbc.update("delete from password_reset_token where expiry_date<=now()");
        jdbc.update("delete from refresh_tokens where revoked or expiry_date<=now()");
        jdbc.update("delete from auth_sessions where expires_at<=now() or revoked_at<now()-interval '7 days'");
    }
}
