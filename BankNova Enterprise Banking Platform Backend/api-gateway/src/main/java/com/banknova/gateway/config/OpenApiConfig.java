package com.banknova.gateway.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.servers.Server;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;

@Configuration
public class OpenApiConfig {

    @Bean
    OpenAPI gatewayOpenApi(@Value("${server.port:8080}") int serverPort) {
        return new OpenAPI()
                .info(new Info()
                        .title("BankNova API Gateway")
                        .description("""
                                Gateway metadata document. The unified Swagger UI at /swagger-ui.html
                                loads the aggregated spec from /v3/api-docs/aggregated.
                                """)
                        .version("v1"))
                .servers(List.of(new Server()
                        .url("http://localhost:" + serverPort)
                        .description("API Gateway")));
    }
}
