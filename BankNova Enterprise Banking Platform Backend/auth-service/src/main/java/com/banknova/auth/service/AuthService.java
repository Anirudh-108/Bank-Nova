package com.banknova.auth.service;

import com.banknova.auth.dto.AuthResponse;
import com.banknova.auth.dto.GoogleLoginRequest;
import com.banknova.auth.dto.LoginRequest;
import com.banknova.auth.dto.RefreshTokenRequest;
import com.banknova.auth.dto.RegisterRequest;
import com.banknova.auth.dto.RegisterResponse;
import com.banknova.auth.entity.AuthProvider;
import com.banknova.auth.entity.Role;
import com.banknova.auth.entity.User;
import com.banknova.auth.entity.UserStatus;
import com.banknova.auth.exception.BusinessException;
import com.banknova.auth.oauth.GoogleIdTokenVerifier;
import com.banknova.auth.oauth.GoogleUserInfo;
import com.banknova.auth.repository.UserRepository;
import com.banknova.auth.security.CustomUserDetailsService;
import com.banknova.auth.security.JwtService;
import com.banknova.auth.token.TokenStore;
import com.banknova.common.response.ApiErrorCodes;
import com.banknova.common.security.AuthenticatedUser;
import io.jsonwebtoken.JwtException;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final CustomUserDetailsService userDetailsService;
    private final TokenStore tokenStore;
    private final GoogleIdTokenVerifier googleIdTokenVerifier;

    @Transactional
    public RegisterResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new BusinessException(
                    "Email is already registered",
                    HttpStatus.CONFLICT,
                    ApiErrorCodes.CONFLICT
            );
        }
        if (userRepository.existsByMobile(request.getMobile())) {
            throw new BusinessException(
                    "Mobile is already registered",
                    HttpStatus.CONFLICT,
                    ApiErrorCodes.CONFLICT
            );
        }

        User user = User.builder()
                .name(request.getFullName())
                .email(request.getEmail().toLowerCase())
                .mobile(request.getMobile())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(Role.CUSTOMER)
                .status(UserStatus.ACTIVE)
                .provider(AuthProvider.LOCAL)
                .build();

        userRepository.save(user);

        return RegisterResponse.builder()
                .email(user.getEmail())
                .fullName(user.getName())
                .build();
    }

    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByEmail(request.getEmail().toLowerCase())
                .orElseThrow(() -> new BusinessException(
                        "Invalid email or password",
                        HttpStatus.UNAUTHORIZED,
                        ApiErrorCodes.UNAUTHORIZED
                ));

        if (user.getProvider() == AuthProvider.GOOGLE) {
            throw new BusinessException(
                    "This account uses Google Sign-In. Please continue with Google.",
                    HttpStatus.BAD_REQUEST,
                    ApiErrorCodes.VALIDATION_FAILED
            );
        }

        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.getEmail().toLowerCase(),
                        request.getPassword()
                )
        );

        UserDetails userDetails = userDetailsService.loadUserByUsername(request.getEmail().toLowerCase());
        return issueTokens((AuthenticatedUser) userDetails);
    }

    @Transactional
    public AuthResponse loginWithGoogle(GoogleLoginRequest request) {
        GoogleUserInfo googleUser = googleIdTokenVerifier.verify(request.getIdToken());
        User user = findOrCreateGoogleUser(googleUser);
        AuthenticatedUser authenticatedUser = AuthenticatedUser.builder()
                .userId(user.getId())
                .email(user.getEmail())
                .role(user.getRole().name())
                .password(user.getPassword() != null ? user.getPassword() : "")
                .build();
        return issueTokens(authenticatedUser);
    }

    /**
     * Used by OAuth2 redirect success handler after Google authorization-code flow.
     */
    @Transactional
    public AuthResponse loginWithGoogleProfile(String googleSub, String email, String name) {
        GoogleUserInfo info = new GoogleUserInfo(googleSub, email.toLowerCase(), name, true);
        User user = findOrCreateGoogleUser(info);
        AuthenticatedUser authenticatedUser = AuthenticatedUser.builder()
                .userId(user.getId())
                .email(user.getEmail())
                .role(user.getRole().name())
                .password(user.getPassword() != null ? user.getPassword() : "")
                .build();
        return issueTokens(authenticatedUser);
    }

    public AuthResponse refresh(RefreshTokenRequest request) {
        try {
            String email = jwtService.requireRefreshTokenEmail(request.getRefreshToken());
            if (!tokenStore.isRefreshTokenValid(email, request.getRefreshToken())) {
                throw new BusinessException(
                        "Invalid or revoked refresh token",
                        HttpStatus.UNAUTHORIZED,
                        ApiErrorCodes.UNAUTHORIZED
                );
            }

            AuthenticatedUser user = (AuthenticatedUser) userDetailsService.loadUserByUsername(email);
            return issueTokens(user);
        } catch (JwtException ex) {
            throw new BusinessException(
                    "Invalid or expired refresh token",
                    HttpStatus.UNAUTHORIZED,
                    ApiErrorCodes.UNAUTHORIZED
            );
        }
    }

    public void logout(AuthenticatedUser user, String accessToken) {
        tokenStore.revokeRefreshToken(user.getEmail());
        try {
            String jti = jwtService.extractJti(accessToken);
            if (jti != null) {
                tokenStore.blacklistAccessToken(jti, jwtService.remainingTtl(accessToken));
            }
        } catch (JwtException ignored) {
            // Still revoke refresh even if access token parse fails
        }
    }

    private User findOrCreateGoogleUser(GoogleUserInfo googleUser) {
        return userRepository.findByGoogleSub(googleUser.subject())
                .or(() -> userRepository.findByEmail(googleUser.email()))
                .map(existing -> linkGoogleIfNeeded(existing, googleUser))
                .orElseGet(() -> createGoogleUser(googleUser));
    }

    private User linkGoogleIfNeeded(User existing, GoogleUserInfo googleUser) {
        if (existing.getStatus() != UserStatus.ACTIVE) {
            throw new BusinessException(
                    "Account is locked or inactive",
                    HttpStatus.FORBIDDEN,
                    ApiErrorCodes.FORBIDDEN
            );
        }
        if (existing.getGoogleSub() == null) {
            existing.setGoogleSub(googleUser.subject());
            return userRepository.save(existing);
        }
        if (!existing.getGoogleSub().equals(googleUser.subject())) {
            throw new BusinessException(
                    "Email is already linked to a different Google account",
                    HttpStatus.CONFLICT,
                    ApiErrorCodes.CONFLICT
            );
        }
        return existing;
    }

    private User createGoogleUser(GoogleUserInfo googleUser) {
        User user = User.builder()
                .name(googleUser.name())
                .email(googleUser.email())
                .mobile(null)
                .password(passwordEncoder.encode(UUID.randomUUID().toString()))
                .role(Role.CUSTOMER)
                .status(UserStatus.ACTIVE)
                .provider(AuthProvider.GOOGLE)
                .googleSub(googleUser.subject())
                .build();
        return userRepository.save(user);
    }

    private AuthResponse issueTokens(AuthenticatedUser authenticatedUser) {
        String accessToken = jwtService.generateAccessToken(authenticatedUser);
        String refreshToken = jwtService.generateRefreshToken(authenticatedUser);
        tokenStore.storeRefreshToken(
                authenticatedUser.getEmail(),
                refreshToken,
                Duration.ofMillis(jwtService.getRefreshTokenExpirationMs())
        );

        return AuthResponse.builder()
                .accessToken(accessToken)
                .refreshToken(refreshToken)
                .tokenType("Bearer")
                .expiresIn(jwtService.getAccessTokenExpirationMs() / 1000)
                .build();
    }
}
