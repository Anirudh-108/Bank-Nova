package com.banknova.auth.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
@Schema(description = "Authenticated user profile")
public class UserProfileResponse {

    @Schema(description = "User ID", example = "1")
    private Long userId;

    @Schema(description = "User email address", example = "rahul@example.com")
    private String email;

    @Schema(description = "User full name", example = "Rahul Sharma")
    private String fullName;

    @Schema(description = "User role", example = "CUSTOMER")
    private String role;
}
