package com.banknova.notification.config;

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
    OpenAPI notificationServiceOpenApi(@Value("${server.port:8084}") int serverPort) {
        final String securitySchemeName = "Bearer Authentication";

        return new OpenAPI()
                .info(new Info()
                        .title("BankNova Notification Service API")
                        .description("""
                                User notifications and audit events for the BankNova platform.

                                Transfer lifecycle events from Kafka (`banknova.transfer.events`) create
                                in-app notifications and audit trail rows.

                                **How to test:**
                                1. Login via auth-service and authorize with `data.accessToken`
                                2. Call `GET /api/v1/notifications` for the current user
                                3. Mark a notification read via `POST /api/v1/notifications/{id}/read`
                                4. Admins can list recent audit events via `GET /api/v1/audit`
                                """)
                        .version("v1")
                        .contact(new Contact().name("BankNova Platform").email("support@banknova.com"))
                        .license(new License().name("Apache 2.0")))
                .servers(List.of(
                        new Server().url("http://localhost:8080").description("API Gateway (recommended)"),
                        new Server().url("http://localhost:" + serverPort).description("Direct service access")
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
