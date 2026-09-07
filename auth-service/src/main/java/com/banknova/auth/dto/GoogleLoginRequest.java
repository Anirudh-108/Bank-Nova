package com.banknova.auth.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Schema(description = "Google Sign-In request using an ID token from Google Identity Services")
public class GoogleLoginRequest {

    @NotBlank
    @Schema(
            description = "Google ID token (JWT) from the GIS button / One Tap credential response",
            example = "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9..."
    )
    private String idToken;
}
