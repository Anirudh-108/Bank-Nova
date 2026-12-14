package com.banknova.auth.config;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

@Getter
@Setter
@Component
@ConfigurationProperties(prefix = "banknova.oauth2.google")
public class GoogleOAuthProperties {

    /**
     * When true, enables the browser redirect flow at /oauth2/authorization/google.
     * Requires client-id and client-secret.
     */
    private boolean enabled = false;

    private String clientId = "";

    private String clientSecret = "";

    /** Where to send the user after successful Google redirect login. */
    private String frontendRedirectUrl = "http://localhost:5173/oauth/callback";
}
