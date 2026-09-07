package com.banknova.loan.config;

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
    OpenAPI loanServiceOpenApi(@Value("${server.port:8085}") int serverPort) {
        final String securitySchemeName = "Bearer Authentication";

        return new OpenAPI()
                .info(new Info()
                        .title("BankNova Loan Service API")
                        .description("""
                                Loan application and approval service for the BankNova platform.

                                Customers apply for loans; admins approve or reject pending applications.

                                **How to test:**
                                1. Login via auth-service and authorize with `data.accessToken`
                                2. Call `POST /api/v1/loans` with amount, tenureMonths, and purpose
                                3. List applications via `GET /api/v1/loans`
                                4. Admins approve or reject via `POST /api/v1/loans/{loanId}/approve|reject`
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
