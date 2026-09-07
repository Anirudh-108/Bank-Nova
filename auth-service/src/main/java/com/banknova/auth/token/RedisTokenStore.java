package com.banknova.auth.token;

import lombok.RequiredArgsConstructor;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Component;

import java.time.Duration;

@Component
@ConditionalOnProperty(name = "banknova.redis.enabled", havingValue = "true")
@RequiredArgsConstructor
public class RedisTokenStore implements TokenStore {

    private static final String REFRESH_PREFIX = "banknova:refresh:";
    private static final String BLACKLIST_PREFIX = "banknova:blacklist:";

    private final StringRedisTemplate redisTemplate;

    @Override
    public void storeRefreshToken(String email, String refreshToken, Duration ttl) {
        redisTemplate.opsForValue().set(REFRESH_PREFIX + email.toLowerCase(), refreshToken, ttl);
    }

    @Override
    public boolean isRefreshTokenValid(String email, String refreshToken) {
        String stored = redisTemplate.opsForValue().get(REFRESH_PREFIX + email.toLowerCase());
        return stored != null && stored.equals(refreshToken);
    }

    @Override
    public void revokeRefreshToken(String email) {
        redisTemplate.delete(REFRESH_PREFIX + email.toLowerCase());
    }

    @Override
    public void blacklistAccessToken(String jti, Duration ttl) {
        redisTemplate.opsForValue().set(BLACKLIST_PREFIX + jti, "1", ttl);
    }

    @Override
    public boolean isAccessTokenBlacklisted(String jti) {
        return Boolean.TRUE.equals(redisTemplate.hasKey(BLACKLIST_PREFIX + jti));
    }
}
