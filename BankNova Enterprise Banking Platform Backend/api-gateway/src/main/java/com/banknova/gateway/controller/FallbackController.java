package com.banknova.gateway.controller;

import com.banknova.common.response.ApiErrorDetail;
import com.banknova.common.response.ApiResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

@RestController
@RequestMapping("/fallback")
public class FallbackController {

    @RequestMapping("/{service}")
    public Mono<ResponseEntity<ApiResponse<Void>>> serviceFallback(
            @PathVariable String service,
            ServerWebExchange exchange
    ) {
        String path = exchange.getRequest().getPath().value();
        ApiErrorDetail detail = ApiErrorDetail.builder()
                .code("SERVICE_UNAVAILABLE")
                .build();
        ApiResponse<Void> body = ApiResponse.error(
                service + " is temporarily unavailable. Please retry shortly.",
                path,
                detail
        );
        return Mono.just(ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(body));
    }
}
