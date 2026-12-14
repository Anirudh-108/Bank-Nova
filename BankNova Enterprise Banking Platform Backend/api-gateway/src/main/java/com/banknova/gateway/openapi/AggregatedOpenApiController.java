package com.banknova.gateway.openapi;

import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import reactor.core.publisher.Mono;

@RestController
@RequiredArgsConstructor
public class AggregatedOpenApiController {

    private final OpenApiAggregationService openApiAggregationService;

    @GetMapping(value = "/v3/api-docs/aggregated", produces = MediaType.APPLICATION_JSON_VALUE)
    public Mono<String> aggregatedOpenApi() {
        return openApiAggregationService.aggregateOpenApi();
    }
}
