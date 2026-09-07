package com.banknova.auth.oauth;

import com.banknova.auth.config.GoogleOAuthProperties;
import com.banknova.auth.dto.AuthResponse;
import com.banknova.auth.service.AuthService;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.client.authentication.OAuth2AuthenticationToken;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.stereotype.Component;
import org.springframework.web.util.UriComponentsBuilder;

import java.io.IOException;

@Slf4j
@Component
@ConditionalOnProperty(name = "banknova.oauth2.google.enabled", havingValue = "true")
@RequiredArgsConstructor
public class GoogleOAuth2SuccessHandler implements AuthenticationSuccessHandler {

    private final AuthService authService;
    private final GoogleOAuthProperties googleOAuthProperties;

    @Override
    public void onAuthenticationSuccess(
            HttpServletRequest request,
            HttpServletResponse response,
            Authentication authentication
    ) throws IOException, ServletException {
        OAuth2AuthenticationToken oauthToken = (OAuth2AuthenticationToken) authentication;
        OAuth2User oauth2User = oauthToken.getPrincipal();

        String subject = oauth2User.getAttribute("sub");
        String email = oauth2User.getAttribute("email");
        String name = oauth2User.getAttribute("name");
        if (name == null || name.isBlank()) {
            name = email != null ? email.split("@")[0] : "Google User";
        }

        AuthResponse tokens = authService.loginWithGoogleProfile(subject, email, name);

        String redirect = UriComponentsBuilder
                .fromUriString(googleOAuthProperties.getFrontendRedirectUrl())
                .queryParam("accessToken", tokens.getAccessToken())
                .queryParam("refreshToken", tokens.getRefreshToken())
                .queryParam("tokenType", tokens.getTokenType())
                .queryParam("expiresIn", tokens.getExpiresIn())
                .build(true)
                .toUriString();

        log.info("Google OAuth success for email={}, redirecting to frontend", email);
        response.sendRedirect(redirect);
    }
}
