package com.banknova.auth.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
@Schema(description = "Authentication tokens returned after successful login")
public class AuthResponse {

    @Schema(description = "JWT access token (short-lived)", example = "eyJhbGciOiJIUzI1NiIs...")
    private String accessToken;

    @Schema(description = "JWT refresh token (long-lived)", example = "eyJhbGciOiJIUzI1NiIs...")
    private String refreshToken;

    @Schema(description = "Token type", example = "Bearer")
    private String tokenType;

    @Schema(description = "Access token expiry in seconds", example = "900")
    private long expiresIn;
}
