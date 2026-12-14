package com.banknova.account.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.License;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import io.swagger.v3.oas.models.servers.Server;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;

@Configuration
public class OpenApiConfig {

    @Bean
    OpenAPI accountServiceOpenApi(@Value("${server.port:8082}") int serverPort) {
        final String securitySchemeName = "Bearer Authentication";

        return new OpenAPI()
                .info(new Info()
                        .title("BankNova Account Service API")
                        .description("""
                                Core banking account management for the BankNova platform.

                                **How to test protected APIs:**
                                1. Login via auth-service (`POST /api/v1/auth/login`)
                                2. Copy `data.accessToken` from the response
                                3. Click **Authorize** and paste the token (without `Bearer`)
                                4. Prefer the **API Gateway** server when using unified Swagger at port 8080
                                """)
                        .version("v1")
                        .contact(new Contact()
                                .name("BankNova Platform")
                                .email("support@banknova.com"))
                        .license(new License().name("Apache 2.0")))
                .servers(List.of(
                        new Server()
                                .url("http://localhost:8080")
                                .description("API Gateway (recommended)"),
                        new Server()
                                .url("http://localhost:" + serverPort)
                                .description("Direct service access")
                ))
                .addSecurityItem(new SecurityRequirement().addList(securitySchemeName))
                .components(new Components()
                        .addSecuritySchemes(securitySchemeName, new SecurityScheme()
                                .name(securitySchemeName)
                                .type(SecurityScheme.Type.HTTP)
                                .scheme("bearer")
                                .bearerFormat("JWT")
                                .description("JWT access token from auth-service login")));
    }
}
