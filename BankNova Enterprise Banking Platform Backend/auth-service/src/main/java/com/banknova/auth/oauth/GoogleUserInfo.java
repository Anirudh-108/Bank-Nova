package com.banknova.auth.oauth;

public record GoogleUserInfo(
        String subject,
        String email,
        String name,
        boolean emailVerified
) {
}
