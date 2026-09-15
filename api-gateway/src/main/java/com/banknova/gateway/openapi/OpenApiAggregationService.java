package com.banknova.gateway.openapi;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

import java.time.Duration;
import java.util.List;

@Service
@RequiredArgsConstructor
public class OpenApiAggregationService {

    private static final Logger log = LoggerFactory.getLogger(OpenApiAggregationService.class);
    private static final Duration FETCH_TIMEOUT = Duration.ofSeconds(5);

    private final WebClient webClient;
    private final ObjectMapper objectMapper;

    @Value("${banknova.services.auth-url}")
    private String authUrl;

    @Value("${banknova.services.account-url}")
    private String accountUrl;

    @Value("${banknova.services.transaction-url}")
    private String transactionUrl;

    @Value("${banknova.services.notification-url}")
    private String notificationUrl;

    @Value("${banknova.services.loan-url}")
    private String loanUrl;

    @Value("${banknova.services.ai-url}")
    private String aiUrl;

    @Value("${server.port:8080}")
    private int gatewayPort;

    public Mono<String> aggregateOpenApi() {
        List<String> specUrls = List.of(
                authUrl + "/v3/api-docs",
                accountUrl + "/v3/api-docs",
                transactionUrl + "/v3/api-docs",
                notificationUrl + "/v3/api-docs",
                loanUrl + "/v3/api-docs",
                aiUrl + "/v3/api-docs"
        );

        return Flux.fromIterable(specUrls)
                .concatMap(this::fetchSpec)
                .collectList()
                .flatMap(specs -> {
                    if (specs.isEmpty()) {
                        return Mono.error(new IllegalStateException(
                                "Failed to fetch OpenAPI specs from all downstream services"
                        ));
                    }
                    return Mono.just(OpenApiSpecMerger.merge(objectMapper, specs, gatewayPort));
                })
                .map(this::writeJson);
    }

    private Mono<JsonNode> fetchSpec(String url) {
        return webClient.get()
                .uri(url)
                .retrieve()
                .bodyToMono(String.class)
                .timeout(FETCH_TIMEOUT)
                .map(this::readTree)
                .doOnError(ex -> log.warn("Skipping OpenAPI spec from {}: {}", url, ex.toString()))
                .onErrorResume(ex -> Mono.empty());
    }

    private JsonNode readTree(String json) {
        try {
            return objectMapper.readTree(json);
        } catch (JsonProcessingException ex) {
            throw new IllegalStateException("Invalid OpenAPI JSON", ex);
        }
    }

    private String writeJson(JsonNode node) {
        try {
            return objectMapper.writeValueAsString(node);
        } catch (JsonProcessingException ex) {
            throw new IllegalStateException("Failed to serialize merged OpenAPI spec", ex);
        }
    }
}
