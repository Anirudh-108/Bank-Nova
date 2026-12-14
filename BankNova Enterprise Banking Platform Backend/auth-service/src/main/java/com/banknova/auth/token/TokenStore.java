package com.banknova.auth.token;

import java.time.Duration;

/**
 * Stores refresh tokens and access-token denylist entries.
 * Backed by Redis when enabled; otherwise an in-memory map (local/dev without Docker).
 */
public interface TokenStore {

    void storeRefreshToken(String email, String refreshToken, Duration ttl);

    boolean isRefreshTokenValid(String email, String refreshToken);

    void revokeRefreshToken(String email);

    void blacklistAccessToken(String jti, Duration ttl);

    boolean isAccessTokenBlacklisted(String jti);
}
