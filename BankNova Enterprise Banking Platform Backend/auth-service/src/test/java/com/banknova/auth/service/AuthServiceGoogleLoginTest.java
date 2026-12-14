package com.banknova.auth.service;

import com.banknova.auth.dto.AuthResponse;
import com.banknova.auth.dto.GoogleLoginRequest;
import com.banknova.auth.entity.AuthProvider;
import com.banknova.auth.entity.User;
import com.banknova.auth.entity.UserStatus;
import com.banknova.auth.oauth.GoogleIdTokenVerifier;
import com.banknova.auth.oauth.GoogleUserInfo;
import com.banknova.auth.repository.UserRepository;
import com.banknova.auth.security.CustomUserDetailsService;
import com.banknova.auth.security.JwtService;
import com.banknova.auth.token.TokenStore;
import com.banknova.common.security.AuthenticatedUser;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AuthServiceGoogleLoginTest {

    @Mock
    private UserRepository userRepository;
    @Mock
    private PasswordEncoder passwordEncoder;
    @Mock
    private AuthenticationManager authenticationManager;
    @Mock
    private JwtService jwtService;
    @Mock
    private CustomUserDetailsService userDetailsService;
    @Mock
    private TokenStore tokenStore;
    @Mock
    private GoogleIdTokenVerifier googleIdTokenVerifier;

    @InjectMocks
    private AuthService authService;

    @BeforeEach
    void setUp() {
        when(jwtService.generateAccessToken(any())).thenReturn("access");
        when(jwtService.generateRefreshToken(any())).thenReturn("refresh");
        when(jwtService.getAccessTokenExpirationMs()).thenReturn(900_000L);
        when(jwtService.getRefreshTokenExpirationMs()).thenReturn(7_000_000L);
        org.mockito.Mockito.lenient().when(passwordEncoder.encode(anyString())).thenReturn("encoded");
    }

    @Test
    void googleLoginCreatesNewUserAndReturnsTokens() {
        when(googleIdTokenVerifier.verify("google-id-token"))
                .thenReturn(new GoogleUserInfo("sub-1", "newuser@gmail.com", "New User", true));
        when(userRepository.findByGoogleSub("sub-1")).thenReturn(Optional.empty());
        when(userRepository.findByEmail("newuser@gmail.com")).thenReturn(Optional.empty());
        when(userRepository.save(any(User.class))).thenAnswer(inv -> {
            User u = inv.getArgument(0);
            u.setId(42L);
            return u;
        });

        GoogleLoginRequest request = new GoogleLoginRequest();
        request.setIdToken("google-id-token");

        AuthResponse response = authService.loginWithGoogle(request);

        assertThat(response.getAccessToken()).isEqualTo("access");
        assertThat(response.getRefreshToken()).isEqualTo("refresh");
        verify(tokenStore).storeRefreshToken(eq("newuser@gmail.com"), eq("refresh"), any());
        verify(userRepository).save(any(User.class));
    }

    @Test
    void googleLoginLinksExistingLocalUser() {
        User existing = User.builder()
                .id(7L)
                .name("Rahul")
                .email("rahul@gmail.com")
                .mobile("9876543210")
                .password("hash")
                .role(com.banknova.auth.entity.Role.CUSTOMER)
                .status(UserStatus.ACTIVE)
                .provider(AuthProvider.LOCAL)
                .build();

        when(googleIdTokenVerifier.verify("token"))
                .thenReturn(new GoogleUserInfo("sub-9", "rahul@gmail.com", "Rahul", true));
        when(userRepository.findByGoogleSub("sub-9")).thenReturn(Optional.empty());
        when(userRepository.findByEmail("rahul@gmail.com")).thenReturn(Optional.of(existing));
        when(userRepository.save(any(User.class))).thenAnswer(inv -> inv.getArgument(0));

        GoogleLoginRequest request = new GoogleLoginRequest();
        request.setIdToken("token");

        AuthResponse response = authService.loginWithGoogle(request);

        assertThat(response.getAccessToken()).isEqualTo("access");
        assertThat(existing.getGoogleSub()).isEqualTo("sub-9");
        verify(userRepository).save(existing);
    }
}
