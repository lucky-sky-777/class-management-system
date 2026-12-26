package com.mezon.classmanagement.backend.config;

import com.mezon.classmanagement.backend.common.security.OpaqueToken;
import java.nio.charset.StandardCharsets;
import java.net.URI;
import java.util.List;
import org.springframework.context.annotation.Profile;
import org.springframework.core.env.Environment;
import org.springframework.stereotype.Component;

@Component
@Profile("production")
public class ProductionSettings {
    // SHA-256 of a retired signing key found in historical revisions. Never store the key here.
    private static final String RETIRED_SHA256 = "6q6wJYZ1r-NJ2Bz_ndrgQnRSWDH1ihs7j8cG9g2NO-w";

    public ProductionSettings(Environment env) {
        String signingKey = env.getRequiredProperty("jwt.signer-key");
        if (signingKey.isBlank() || signingKey.getBytes(StandardCharsets.UTF_8).length < 64
                || RETIRED_SHA256.equals(OpaqueToken.hash(signingKey)))
            throw new IllegalStateException("A fresh HS512 signing key of at least 64 bytes is required");
        for (String origin : env.getRequiredProperty("app.allowed-origins").split(",")) {
            var uri = URI.create(origin);
            if (!"https".equals(uri.getScheme()) || uri.getHost() == null || uri.getUserInfo() != null
                    || !uri.getPath().isEmpty() || uri.getQuery() != null || uri.getFragment() != null
                    || uri.getHost().equalsIgnoreCase("localhost") || uri.getHost().startsWith("127.")
                    || uri.getHost().equals("[::1]"))
                throw new IllegalStateException("Production requires HTTPS origins");
        }
        for (String key : List.of("s3.endpoint", "google.auth-url", "google.token-url", "google.user-info-url",
                "mezon.auth-url", "mezon.token-url", "mezon.user-info-url", "google.redirect-uri", "mezon.redirect-uri",
                "gemini.embedding-url", "gemini.batch-embedding-url", "dlpl.api-url")) {
            var uri = URI.create(env.getRequiredProperty(key));
            if (!"https".equals(uri.getScheme()) || uri.getHost() == null || uri.getUserInfo() != null)
                throw new IllegalStateException("Production requires HTTPS for " + key);
        }
        if (!env.getRequiredProperty("spring.datasource.url").matches(".*[?&]sslmode=verify-full(&.*)?"))
            throw new IllegalStateException("PostgreSQL requires sslmode=verify-full");
    }
}
