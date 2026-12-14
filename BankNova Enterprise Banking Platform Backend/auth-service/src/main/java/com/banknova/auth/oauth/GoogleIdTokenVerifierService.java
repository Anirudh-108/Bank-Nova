package com.banknova.auth.oauth;

import com.banknova.auth.exception.BusinessException;
import com.banknova.common.response.ApiErrorCodes;
import com.google.api.client.googleapis.auth.oauth2.GoogleIdToken;
import com.google.api.client.googleapis.auth.oauth2.GoogleIdToken.Payload;
import com.google.api.client.googleapis.auth.oauth2.GoogleIdTokenVerifier;
import com.google.api.client.http.javanet.NetHttpTransport;
import com.google.api.client.json.gson.GsonFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.io.IOException;
import java.security.GeneralSecurityException;
import java.util.Collections;

@Service
public class GoogleIdTokenVerifierService implements com.banknova.auth.oauth.GoogleIdTokenVerifier {

    private final String clientId;

    public GoogleIdTokenVerifierService(
            @Value("${banknova.oauth2.google.client-id:}") String clientId
    ) {
        this.clientId = clientId;
    }

    @Override
    public GoogleUserInfo verify(String idToken) {
        if (!StringUtils.hasText(clientId)) {
            throw new BusinessException(
                    "Google Sign-In is not configured. Set GOOGLE_CLIENT_ID (see documentation/GOOGLE_OAUTH.md).",
                    HttpStatus.SERVICE_UNAVAILABLE,
                    ApiErrorCodes.INTERNAL_ERROR
            );
        }
        if (!StringUtils.hasText(idToken)) {
            throw new BusinessException(
                    "Google ID token is required",
                    HttpStatus.BAD_REQUEST,
                    ApiErrorCodes.VALIDATION_FAILED
            );
        }

        GoogleIdTokenVerifier verifier = new GoogleIdTokenVerifier.Builder(
                new NetHttpTransport(),
                GsonFactory.getDefaultInstance()
        )
                .setAudience(Collections.singletonList(clientId))
                .build();

        try {
            GoogleIdToken token = verifier.verify(idToken);
            if (token == null) {
                throw new BusinessException(
                        "Invalid Google ID token",
                        HttpStatus.UNAUTHORIZED,
                        ApiErrorCodes.UNAUTHORIZED
                );
            }

            Payload payload = token.getPayload();
            String email = payload.getEmail();
            Boolean emailVerified = payload.getEmailVerified();
            if (!StringUtils.hasText(email) || !Boolean.TRUE.equals(emailVerified)) {
                throw new BusinessException(
                        "Google account email is missing or not verified",
                        HttpStatus.UNAUTHORIZED,
                        ApiErrorCodes.UNAUTHORIZED
                );
            }

            String name = (String) payload.get("name");
            if (!StringUtils.hasText(name)) {
                name = email.split("@")[0];
            }

            return new GoogleUserInfo(payload.getSubject(), email.toLowerCase(), name, true);
        } catch (GeneralSecurityException | IOException ex) {
            throw new BusinessException(
                    "Failed to verify Google ID token",
                    HttpStatus.UNAUTHORIZED,
                    ApiErrorCodes.UNAUTHORIZED
            );
        }
    }
}
