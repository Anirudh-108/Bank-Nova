package com.banknova.gateway.openapi;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;

import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;

final class OpenApiSpecMerger {

    private OpenApiSpecMerger() {
    }

    static ObjectNode merge(ObjectMapper objectMapper, List<JsonNode> specs, int gatewayPort) {
        ObjectNode merged = objectMapper.createObjectNode();
        String openapiVersion = specs.isEmpty() ? "3.1.0" : specs.get(0).path("openapi").asText("3.1.0");
        merged.put("openapi", openapiVersion);

        ObjectNode info = objectMapper.createObjectNode();
        info.put("title", "BankNova Platform API");
        info.put("version", "v1");
        info.put("description", """
                Unified API documentation for all BankNova microservices via the API Gateway.

                **How to test protected APIs:**
                1. Call `POST /api/v1/auth/login` to get an access token
                2. Click **Authorize** and paste `data.accessToken` (without `Bearer`)
                3. Use the **API Gateway** server when executing requests
                """);
        merged.set("info", info);

        ArrayNode servers = objectMapper.createArrayNode();
        ObjectNode gatewayServer = objectMapper.createObjectNode();
        gatewayServer.put("url", "http://localhost:" + gatewayPort);
        gatewayServer.put("description", "API Gateway");
        servers.add(gatewayServer);
        merged.set("servers", servers);

        ObjectNode paths = objectMapper.createObjectNode();
        ArrayNode tags = objectMapper.createArrayNode();
        ObjectNode schemas = objectMapper.createObjectNode();
        ObjectNode securitySchemes = objectMapper.createObjectNode();

        for (JsonNode spec : specs) {
            copyObjectFields(spec.path("paths"), paths);
            appendUniqueTags(spec.path("tags"), tags);
            copyObjectFields(spec.path("components").path("schemas"), schemas);
            copyObjectFields(spec.path("components").path("securitySchemes"), securitySchemes);
        }

        merged.set("paths", paths);
        merged.set("tags", tags);

        ObjectNode components = objectMapper.createObjectNode();
        components.set("schemas", schemas);
        components.set("securitySchemes", securitySchemes);
        merged.set("components", components);

        ArrayNode security = objectMapper.createArrayNode();
        ObjectNode bearerRequirement = objectMapper.createObjectNode();
        ArrayNode bearerScopes = objectMapper.createArrayNode();
        bearerScopes.add("Bearer Authentication");
        bearerRequirement.set("Bearer Authentication", bearerScopes);
        security.add(bearerRequirement);
        merged.set("security", security);

        return merged;
    }

    /** @deprecated Prefer {@link #merge(ObjectMapper, List, int)} */
    static ObjectNode merge(ObjectMapper objectMapper, JsonNode authSpec, JsonNode accountSpec, int gatewayPort) {
        return merge(objectMapper, List.of(authSpec, accountSpec), gatewayPort);
    }

    private static void copyObjectFields(JsonNode source, ObjectNode target) {
        if (!source.isObject()) {
            return;
        }
        source.fields().forEachRemaining(entry -> target.set(entry.getKey(), entry.getValue()));
    }

    private static void appendUniqueTags(JsonNode sourceTags, ArrayNode targetTags) {
        if (!sourceTags.isArray()) {
            return;
        }

        Set<String> existingNames = new LinkedHashSet<>();
        targetTags.forEach(tag -> existingNames.add(tag.path("name").asText()));

        sourceTags.forEach(tag -> {
            String name = tag.path("name").asText();
            if (!existingNames.contains(name)) {
                targetTags.add(tag);
                existingNames.add(name);
            }
        });
    }
}
