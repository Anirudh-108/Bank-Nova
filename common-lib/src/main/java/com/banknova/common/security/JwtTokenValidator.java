package com.banknova.common.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;

import javax.crypto.SecretKey;
import java.util.Date;

public class JwtTokenValidator {

    private final SecretKey secretKey;

    public JwtTokenValidator(String base64Secret) {
        this.secretKey = Keys.hmacShaKeyFor(Decoders.BASE64.decode(base64Secret));
    }

    public AuthenticatedUser parseAccessToken(String token) {
        Claims claims = parseClaims(token);

        if (!JwtClaimNames.ACCESS.equals(claims.get(JwtClaimNames.TYPE, String.class))) {
            throw new JwtException("Invalid token type");
        }

        Long userId = claims.get(JwtClaimNames.USER_ID, Long.class);
        String role = claims.get(JwtClaimNames.ROLE, String.class);
        String email = claims.getSubject();

        if (userId == null || role == null || email == null) {
            throw new JwtException("Missing required token claims");
        }

        return AuthenticatedUser.builder()
                .userId(userId)
                .email(email)
                .role(role)
                .build();
    }

    public boolean isAccessTokenValid(String token) {
        try {
            parseAccessToken(token);
            return true;
        } catch (JwtException ex) {
            return false;
        }
    }

    private Claims parseClaims(String token) {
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
}
