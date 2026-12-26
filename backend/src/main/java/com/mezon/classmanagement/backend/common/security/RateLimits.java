package com.mezon.classmanagement.backend.common.security;

import com.mezon.classmanagement.backend.common.exception.entity.GlobalException;
import java.util.List;
import java.util.Locale;
import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.core.script.DefaultRedisScript;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class RateLimits {
    private final StringRedisTemplate redis;
    private static final DefaultRedisScript<Long> WINDOW = new DefaultRedisScript<>("""
        local n = tonumber(redis.call('get',KEYS[1]) or '0')
        if n >= tonumber(ARGV[1]) then return math.max(1,redis.call('ttl',KEYS[1])) end
        if ARGV[3]=='1' then
            if redis.call('incr',KEYS[1]) == 1 then redis.call('expire',KEYS[1],ARGV[2]) end
        end
        return 0
        """, Long.class);

    public void requireAvailable() {
        limit("health", "worker", 1, 1, false);
    }

    public void failedLogin(String username) { limit("fail", username, 5, 300, true); }
    public void checkFailures(String username) { limit("fail", username, 5, 300, false); }

    public void take(String action, String key, int count, int seconds) {
        limit(action, key, count, seconds, true);
    }

    private void limit(String action, String key, int count, int seconds, boolean increment) {
        String bucket = "cm:" + action + ":" + OpaqueToken.hash(key.strip().toLowerCase(Locale.ROOT));
        Long wait;
        try {
            wait = redis.execute(WINDOW, List.of(bucket), String.valueOf(count), String.valueOf(seconds), increment ? "1" : "0");
        } catch (RuntimeException unavailable) {
            throw new GlobalException(GlobalException.Type.UNAVAILABLE);
        }
        if (wait == null) throw new GlobalException(GlobalException.Type.UNAVAILABLE);
        if (wait > 0) throw new Limited(wait);
    }

    public static class Limited extends GlobalException {
        public final long retryAfter;
        public Limited(long retryAfter) {
            super(Type.TOO_MANY_REQUEST, "Too many requests");
            this.retryAfter = retryAfter;
        }
    }
}
