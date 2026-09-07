package com.banknova.transaction.config;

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
    OpenAPI transactionServiceOpenApi(@Value("${server.port:8083}") int serverPort) {
        final String securitySchemeName = "Bearer Authentication";

        return new OpenAPI()
                .info(new Info()
                        .title("BankNova Transaction Service API")
                        .description("""
                                Money transfer orchestration for the BankNova platform.

                                Transfers use a **Kafka saga**: debit source → credit destination → compensate on failure.

                                **How to test:**
                                1. Login via auth-service and authorize with `data.accessToken`
                                2. Deposit funds into the source account (account-service)
                                3. Call `POST /api/v1/transactions/transfer`
                                4. Poll `GET /api/v1/transactions/{transferId}` until status is COMPLETED or FAILED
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
