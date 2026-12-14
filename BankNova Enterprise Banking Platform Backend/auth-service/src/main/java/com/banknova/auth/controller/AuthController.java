package com.banknova.auth.controller;

import com.banknova.auth.dto.AuthResponse;
import com.banknova.auth.dto.GoogleLoginRequest;
import com.banknova.auth.dto.LoginRequest;
import com.banknova.auth.dto.RefreshTokenRequest;
import com.banknova.auth.dto.RegisterRequest;
import com.banknova.auth.dto.RegisterResponse;
import com.banknova.auth.dto.UserProfileResponse;
import com.banknova.auth.entity.User;
import com.banknova.auth.repository.UserRepository;
import com.banknova.auth.service.AuthService;
import com.banknova.auth.web.ApiResponseSupport;
import com.banknova.common.response.ApiResponse;
import com.banknova.common.security.AuthenticatedUser;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
@Tag(name = "Authentication", description = "User registration, login, and session APIs")
public class AuthController {

    private final AuthService authService;
    private final UserRepository userRepository;

    @Operation(
            summary = "Register a new customer",
            description = "Creates a new user with CUSTOMER role. Email and mobile must be unique."
    )
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "201",
                    description = "User registered successfully",
                    content = @Content(schema = @Schema(implementation = ApiResponse.class))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "400",
                    description = "Validation failed",
                    content = @Content(schema = @Schema(implementation = ApiResponse.class))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "409",
                    description = "Email or mobile already registered",
                    content = @Content(schema = @Schema(implementation = ApiResponse.class))
            )
    })
    @PostMapping("/register")
    public ResponseEntity<ApiResponse<RegisterResponse>> register(
            @Valid @RequestBody RegisterRequest request,
            HttpServletRequest httpRequest
    ) {
        RegisterResponse response = authService.register(request);
        return ApiResponseSupport.created(response, "User registered successfully", httpRequest);
    }

    @Operation(
            summary = "Login",
            description = "Authenticates user credentials and returns JWT access and refresh tokens."
    )
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200",
                    description = "Login successful",
                    content = @Content(schema = @Schema(implementation = ApiResponse.class))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "401",
                    description = "Invalid email or password",
                    content = @Content(schema = @Schema(implementation = ApiResponse.class))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "403",
                    description = "Account locked or inactive",
                    content = @Content(schema = @Schema(implementation = ApiResponse.class))
            )
    })
    @PostMapping("/login")
    public ResponseEntity<ApiResponse<AuthResponse>> login(
            @Valid @RequestBody LoginRequest request,
            HttpServletRequest httpRequest
    ) {
        AuthResponse response = authService.login(request);
        return ApiResponseSupport.ok(response, "Login successful", httpRequest);
    }

    @Operation(
            summary = "Sign in with Google (ID token)",
            description = """
                    Preferred SPA flow: frontend uses Google Identity Services, then posts the ID token here.
                    Returns the same JWT envelope as password login.
                    Requires `GOOGLE_CLIENT_ID` (see documentation/GOOGLE_OAUTH.md).
                    """
    )
    @PostMapping("/google")
    public ResponseEntity<ApiResponse<AuthResponse>> googleLogin(
            @Valid @RequestBody GoogleLoginRequest request,
            HttpServletRequest httpRequest
    ) {
        AuthResponse response = authService.loginWithGoogle(request);
        return ApiResponseSupport.ok(response, "Google Sign-In successful", httpRequest);
    }

    @Operation(
            summary = "Refresh tokens",
            description = "Exchanges a valid refresh token for a new access + refresh token pair."
    )
    @PostMapping("/refresh")
    public ResponseEntity<ApiResponse<AuthResponse>> refresh(
            @Valid @RequestBody RefreshTokenRequest request,
            HttpServletRequest httpRequest
    ) {
        AuthResponse response = authService.refresh(request);
        return ApiResponseSupport.ok(response, "Token refreshed", httpRequest);
    }

    @Operation(
            summary = "Logout",
            description = "Revokes the refresh token and blacklists the current access token."
    )
    @SecurityRequirement(name = "Bearer Authentication")
    @PostMapping("/logout")
    public ResponseEntity<ApiResponse<Void>> logout(
            @AuthenticationPrincipal AuthenticatedUser authenticatedUser,
            HttpServletRequest httpRequest
    ) {
        String authHeader = httpRequest.getHeader("Authorization");
        String accessToken = authHeader != null && authHeader.startsWith("Bearer ")
                ? authHeader.substring(7)
                : "";
        authService.logout(authenticatedUser, accessToken);
        return ApiResponseSupport.ok(null, "Logged out successfully", httpRequest);
    }

    @Operation(
            summary = "Get current user",
            description = "Returns the authenticated user's profile. Requires a valid JWT access token."
    )
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200",
                    description = "Current user retrieved",
                    content = @Content(schema = @Schema(implementation = ApiResponse.class))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "401",
                    description = "Missing or invalid token",
                    content = @Content(schema = @Schema(implementation = ApiResponse.class))
            )
    })
    @SecurityRequirement(name = "Bearer Authentication")
    @GetMapping("/me")
    public ResponseEntity<ApiResponse<UserProfileResponse>> me(
            @AuthenticationPrincipal AuthenticatedUser authenticatedUser,
            HttpServletRequest httpRequest
    ) {
        User user = userRepository.findByEmail(authenticatedUser.getEmail())
                .orElseThrow();

        UserProfileResponse profile = UserProfileResponse.builder()
                .userId(user.getId())
                .email(user.getEmail())
                .fullName(user.getName())
                .role(user.getRole().name())
                .build();

        return ApiResponseSupport.ok(profile, "Current user retrieved", httpRequest);
    }

    @Operation(
            summary = "List all users (admin)",
            description = "Admin-only. Returns registered customers and administrators."
    )
    @SecurityRequirement(name = "Bearer Authentication")
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/admin/users")
    public ResponseEntity<ApiResponse<List<UserProfileResponse>>> listAllUsers(HttpServletRequest httpRequest) {
        List<UserProfileResponse> users = userRepository.findAll(Sort.by(Sort.Direction.DESC, "id")).stream()
                .map(user -> UserProfileResponse.builder()
                        .userId(user.getId())
                        .email(user.getEmail())
                        .fullName(user.getName())
                        .role(user.getRole().name())
                        .build())
                .toList();
        return ApiResponseSupport.ok(users, "Users retrieved successfully", httpRequest);
    }
}
