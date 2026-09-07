package com.banknova.notification.config;

import com.banknova.common.security.JwtTokenValidator;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class JwtConfig {

    @Bean
    JwtTokenValidator jwtTokenValidator(@Value("${banknova.security.jwt.secret}") String secret) {
        return new JwtTokenValidator(secret);
    }
}
