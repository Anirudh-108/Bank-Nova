package com.banknova.auth.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
@Schema(description = "Summary of a newly registered user")
public class RegisterResponse {

    @Schema(description = "Registered user's email", example = "rahul@example.com")
    private String email;

    @Schema(description = "Registered user's full name", example = "Rahul Sharma")
    private String fullName;
}
