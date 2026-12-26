package com.mezon.classmanagement.backend.domain.auth.oauth2.service;

import com.mezon.classmanagement.backend.common.exception.entity.GlobalException;
import com.mezon.classmanagement.backend.common.security.OpaqueToken;
import com.mezon.classmanagement.backend.config.CorsConfig;
import com.mezon.classmanagement.backend.domain.auth.oauth2.strategy.OAuthStrategy;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class OAuthStateService {
    private final JdbcTemplate jdbc;
    private final CorsConfig origins;

    public record Login(String state, String browser, String challenge) {}
    public record Callback(String origin, String verifier) {}

    public String allowed(String origin) {
        if (!origins.allows(origin)) throw new GlobalException(GlobalException.Type.PERMISSION_DENIED);
        return origin;
    }

    public Login begin(String provider, String origin) {
        String state = OpaqueToken.generate();
        String browser = OpaqueToken.generate();
        String verifier = OAuthStrategy.GOOGLE.equals(provider) ? OpaqueToken.generate() : null;
        jdbc.update("""
            insert into oauth_states(state_hash,browser_hash,provider,origin,verifier,expires_at)
            values(?,?,?,?,?,now()+interval '5 minutes')
            """, OpaqueToken.hash(state), OpaqueToken.hash(browser), provider, allowed(origin), verifier);
        return new Login(state, browser, verifier == null ? null : OpaqueToken.hash(verifier));
    }

    public Callback consume(String provider, String state, String browser) {
        return jdbc.query("""
            delete from oauth_states where state_hash=? and browser_hash=? and provider=?
                and expires_at>now() returning origin,verifier
            """, (rs, row) -> new Callback(allowed(rs.getString(1)), rs.getString(2)),
                OpaqueToken.hash(state), OpaqueToken.hash(browser), provider).stream().findFirst()
                .orElseThrow(() -> new GlobalException(GlobalException.Type.INVALID_REQUEST));
    }
}
