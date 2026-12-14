package com.banknova.gateway.filter;

import com.banknova.common.response.ApiErrorCodes;
import com.banknova.common.response.ApiErrorDetail;
import com.banknova.common.response.ApiResponse;
import com.banknova.common.security.JwtTokenValidator;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import io.jsonwebtoken.JwtException;
import lombok.RequiredArgsConstructor;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.cloud.gateway.filter.GlobalFilter;
import org.springframework.core.Ordered;
import org.springframework.core.io.buffer.DataBuffer;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.server.reactive.ServerHttpResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

import java.nio.charset.StandardCharsets;

@Component
@RequiredArgsConstructor
public class JwtAuthenticationGatewayFilter implements GlobalFilter, Ordered {

    private final JwtTokenValidator jwtTokenValidator;
    private final ObjectMapper objectMapper;

    @Override
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        String path = exchange.getRequest().getPath().value();
        HttpMethod method = exchange.getRequest().getMethod();

        if (isPublicPath(path, method)) {
            return chain.filter(exchange);
        }

        String authHeader = exchange.getRequest().getHeaders().getFirst(HttpHeaders.AUTHORIZATION);
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            return writeErrorResponse(exchange, HttpStatus.UNAUTHORIZED, "Authentication required", ApiErrorCodes.UNAUTHORIZED);
        }

        try {
            jwtTokenValidator.parseAccessToken(authHeader.substring(7));
            return chain.filter(exchange);
        } catch (JwtException ex) {
            return writeErrorResponse(exchange, HttpStatus.UNAUTHORIZED, "Invalid or expired token", ApiErrorCodes.UNAUTHORIZED);
        }
    }

    @Override
    public int getOrder() {
        return -100;
    }

    private boolean isPublicPath(String path, HttpMethod method) {
        if (path.startsWith("/actuator")) {
            return true;
        }
        if (path.startsWith("/swagger-ui") || path.equals("/swagger-ui.html")) {
            return true;
        }
        if (path.startsWith("/v3/api-docs")) {
            return true;
        }
        if (path.startsWith("/webjars")) {
            return true;
        }
        if (HttpMethod.POST.equals(method) && "/api/v1/auth/register".equals(path)) {
            return true;
        }
        if (HttpMethod.POST.equals(method) && "/api/v1/auth/login".equals(path)) {
            return true;
        }
        if (HttpMethod.POST.equals(method) && "/api/v1/auth/refresh".equals(path)) {
            return true;
        }
        if (HttpMethod.POST.equals(method) && "/api/v1/auth/google".equals(path)) {
            return true;
        }
        return path.startsWith("/oauth2/") || path.startsWith("/login/oauth2/");
    }

    private Mono<Void> writeErrorResponse(
            ServerWebExchange exchange,
            HttpStatus status,
            String message,
            String errorCode
    ) {
        ServerHttpResponse response = exchange.getResponse();
        response.setStatusCode(status);
        response.getHeaders().setContentType(MediaType.APPLICATION_JSON);

        ApiErrorDetail errorDetail = ApiErrorDetail.builder()
                .code(errorCode)
                .status(status.value())
                .build();

        ApiResponse<Void> body = ApiResponse.error(message, exchange.getRequest().getPath().value(), errorDetail);

        byte[] bytes;
        try {
            bytes = objectMapper.writeValueAsBytes(body);
        } catch (JsonProcessingException ex) {
            bytes = ("{\"success\":false,\"message\":\"" + message + "\"}").getBytes(StandardCharsets.UTF_8);
        }

        DataBuffer buffer = response.bufferFactory().wrap(bytes);
        return response.writeWith(Mono.just(buffer));
    }
}
