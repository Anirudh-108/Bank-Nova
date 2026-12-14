package com.banknova.auth.security;

import com.banknova.common.security.AuthenticatedUser;
import com.banknova.common.security.JwtClaimNames;
import com.banknova.common.security.JwtTokenValidator;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.time.Duration;
import java.time.Instant;
import java.util.Date;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@Service
public class JwtService {

    private final SecretKey secretKey;
    private final JwtTokenValidator jwtTokenValidator;
    private final long accessTokenExpirationMs;
    private final long refreshTokenExpirationMs;

    public JwtService(
            @Value("${banknova.security.jwt.secret}") String secret,
            @Value("${banknova.security.jwt.access-token-expiration-ms}") long accessTokenExpirationMs,
            @Value("${banknova.security.jwt.refresh-token-expiration-ms}") long refreshTokenExpirationMs
    ) {
        this.secretKey = Keys.hmacShaKeyFor(Decoders.BASE64.decode(secret));
        this.jwtTokenValidator = new JwtTokenValidator(secret);
        this.accessTokenExpirationMs = accessTokenExpirationMs;
        this.refreshTokenExpirationMs = refreshTokenExpirationMs;
    }

    public JwtTokenValidator getJwtTokenValidator() {
        return jwtTokenValidator;
    }

    public String generateAccessToken(AuthenticatedUser user) {
        Map<String, Object> claims = new HashMap<>();
        claims.put(JwtClaimNames.TYPE, JwtClaimNames.ACCESS);
        claims.put(JwtClaimNames.USER_ID, user.getUserId());
        claims.put(JwtClaimNames.ROLE, user.getRole());
        claims.put(JwtClaimNames.JTI, UUID.randomUUID().toString());
        return buildToken(user.getEmail(), accessTokenExpirationMs, claims);
    }

    public String generateRefreshToken(AuthenticatedUser user) {
        Map<String, Object> claims = new HashMap<>();
        claims.put(JwtClaimNames.TYPE, JwtClaimNames.REFRESH);
        claims.put(JwtClaimNames.JTI, UUID.randomUUID().toString());
        return buildToken(user.getEmail(), refreshTokenExpirationMs, claims);
    }

    public long getAccessTokenExpirationMs() {
        return accessTokenExpirationMs;
    }

    public long getRefreshTokenExpirationMs() {
        return refreshTokenExpirationMs;
    }

    public Claims parseClaims(String token) {
        Claims claims = Jwts.parser()
                .verifyWith(secretKey)
                .build()
                .parseSignedClaims(token)
                .getPayload();
        Date expiration = claims.getExpiration();
        if (expiration == null || expiration.before(new Date())) {
            throw new JwtException("Token expired");
        }
        return claims;
    }

    public String requireRefreshTokenEmail(String refreshToken) {
        Claims claims = parseClaims(refreshToken);
        if (!JwtClaimNames.REFRESH.equals(claims.get(JwtClaimNames.TYPE, String.class))) {
            throw new JwtException("Invalid token type");
        }
        String email = claims.getSubject();
        if (email == null) {
            throw new JwtException("Missing subject");
        }
        return email;
    }

    public String extractJti(String accessToken) {
        Claims claims = parseClaims(accessToken);
        return claims.get(JwtClaimNames.JTI, String.class);
    }

    public Duration remainingTtl(String token) {
        Claims claims = parseClaims(token);
        Instant exp = claims.getExpiration().toInstant();
        Duration remaining = Duration.between(Instant.now(), exp);
        return remaining.isNegative() ? Duration.ZERO : remaining;
    }

    private String buildToken(String subject, long expirationMs, Map<String, Object> extraClaims) {
        Instant now = Instant.now();
        return Jwts.builder()
                .claims(extraClaims)
                .subject(subject)
                .issuedAt(Date.from(now))
                .expiration(Date.from(now.plusMillis(expirationMs)))
                .signWith(secretKey)
                .compact();
    }
}
