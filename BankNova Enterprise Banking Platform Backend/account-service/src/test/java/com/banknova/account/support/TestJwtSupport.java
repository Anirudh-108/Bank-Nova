package com.banknova.account.support;

import com.banknova.common.security.JwtClaimNames;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;

import javax.crypto.SecretKey;
import java.time.Instant;
import java.util.Date;
import java.util.Map;

public final class TestJwtSupport {

    private static final String TEST_SECRET = "dGVzdC1zZWNyZXQta2V5LWZvci1hdXRoLXNlcnZpY2UtdGVzdHMtMjU2Yml0cw==";
    private static final SecretKey SECRET_KEY = Keys.hmacShaKeyFor(Decoders.BASE64.decode(TEST_SECRET));

    private TestJwtSupport() {
    }

    public static String customerToken(long userId, String email) {
        return accessToken(userId, email, "CUSTOMER");
    }

    public static String adminToken(long userId, String email) {
        return accessToken(userId, email, "ADMIN");
    }

    private static String accessToken(long userId, String email, String role) {
        Instant now = Instant.now();
        return Jwts.builder()
                .claims(Map.of(
                        JwtClaimNames.TYPE, JwtClaimNames.ACCESS,
                        JwtClaimNames.USER_ID, userId,
                        JwtClaimNames.ROLE, role
                ))
                .subject(email)
                .issuedAt(Date.from(now))
                .expiration(Date.from(now.plusSeconds(3600)))
                .signWith(SECRET_KEY)
                .compact();
    }
}
