package com.banknova.auth.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Schema(description = "Refresh access token using a refresh token")
public class RefreshTokenRequest {

    @NotBlank
    @Schema(description = "Refresh token from login response")
    private String refreshToken;
}
