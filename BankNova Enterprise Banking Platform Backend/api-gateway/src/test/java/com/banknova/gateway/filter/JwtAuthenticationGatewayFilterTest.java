package com.banknova.gateway.filter;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.reactive.AutoConfigureWebTestClient;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.reactive.server.WebTestClient;

import static org.junit.jupiter.api.Assertions.assertNotEquals;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@AutoConfigureWebTestClient
@ActiveProfiles("test")
class JwtAuthenticationGatewayFilterTest {

    @Autowired
    private WebTestClient webTestClient;

    @Test
    void protectedRouteWithoutTokenReturnsUnauthorizedEnvelope() {
        webTestClient.get()
                .uri("/api/v1/auth/me")
                .exchange()
                .expectStatus().isUnauthorized()
                .expectBody()
                .jsonPath("$.success").isEqualTo(false)
                .jsonPath("$.message").isEqualTo("Authentication required")
                .jsonPath("$.error.code").isEqualTo("UNAUTHORIZED");
    }

    @Test
    void publicLoginRouteIsNotBlockedByGateway() {
        webTestClient.post()
                .uri("/api/v1/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .bodyValue("{\"email\":\"rahul@example.com\",\"password\":\"Password@123\"}")
                .exchange()
                .expectStatus().value(status -> assertNotEquals(401, status,
                        "Gateway should forward public login without JWT"));
    }

    @Test
    void swaggerUiIsPublic() {
        webTestClient.get()
                .uri("/swagger-ui.html")
                .exchange()
                .expectStatus().value(status -> assertNotEquals(401, status,
                        "Swagger UI should be accessible without JWT"));
    }
}
