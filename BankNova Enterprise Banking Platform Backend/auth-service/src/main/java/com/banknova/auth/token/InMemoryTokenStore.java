package com.banknova.auth.token;

import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Component
@ConditionalOnProperty(name = "banknova.redis.enabled", havingValue = "false", matchIfMissing = true)
public class InMemoryTokenStore implements TokenStore {

    private final Map<String, TokenEntry> refreshTokens = new ConcurrentHashMap<>();
    private final Map<String, Instant> blacklist = new ConcurrentHashMap<>();

    @Override
    public void storeRefreshToken(String email, String refreshToken, Duration ttl) {
        refreshTokens.put(email.toLowerCase(), new TokenEntry(refreshToken, Instant.now().plus(ttl)));
    }

    @Override
    public boolean isRefreshTokenValid(String email, String refreshToken) {
        TokenEntry entry = refreshTokens.get(email.toLowerCase());
        if (entry == null || entry.expiresAt().isBefore(Instant.now())) {
            return false;
        }
        return entry.token().equals(refreshToken);
    }

    @Override
    public void revokeRefreshToken(String email) {
        refreshTokens.remove(email.toLowerCase());
    }

    @Override
    public void blacklistAccessToken(String jti, Duration ttl) {
        blacklist.put(jti, Instant.now().plus(ttl));
    }

    @Override
    public boolean isAccessTokenBlacklisted(String jti) {
        Instant expires = blacklist.get(jti);
        if (expires == null) {
            return false;
        }
        if (expires.isBefore(Instant.now())) {
            blacklist.remove(jti);
            return false;
        }
        return true;
    }

    private record TokenEntry(String token, Instant expiresAt) {
    }
}
