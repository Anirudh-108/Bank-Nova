package com.banknova.gateway.openapi;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class OpenApiSpecMergerTest {

    private final ObjectMapper objectMapper = new ObjectMapper();

    @Test
    void mergeCombinesPathsTagsAndSchemasFromBothServices() throws Exception {
        ObjectNode authSpec = objectMapper.readValue("""
                {
                  "openapi": "3.1.0",
                  "paths": {
                    "/api/v1/auth/login": { "post": {} }
                  },
                  "tags": [{ "name": "Authentication" }],
                  "components": {
                    "schemas": { "LoginRequest": { "type": "object" } },
                    "securitySchemes": { "Bearer Authentication": { "type": "http" } }
                  }
                }
                """, ObjectNode.class);

        ObjectNode accountSpec = objectMapper.readValue("""
                {
                  "openapi": "3.1.0",
                  "paths": {
                    "/api/v1/accounts": { "get": {} }
                  },
                  "tags": [{ "name": "Accounts" }],
                  "components": {
                    "schemas": { "AccountResponse": { "type": "object" } },
                    "securitySchemes": { "Bearer Authentication": { "type": "http" } }
                  }
                }
                """, ObjectNode.class);

        ObjectNode merged = OpenApiSpecMerger.merge(objectMapper, java.util.List.of(authSpec, accountSpec), 8080);

        assertThat(merged.path("info").path("title").asText()).isEqualTo("BankNova Platform API");
        assertThat(merged.path("paths").has("/api/v1/auth/login")).isTrue();
        assertThat(merged.path("paths").has("/api/v1/accounts")).isTrue();
        assertThat(merged.path("tags")).hasSize(2);
        assertThat(merged.path("components").path("schemas").has("LoginRequest")).isTrue();
        assertThat(merged.path("components").path("schemas").has("AccountResponse")).isTrue();
        assertThat(merged.path("servers").get(0).path("url").asText()).isEqualTo("http://localhost:8080");
    }
}
