package com.banknova.transaction.web;

import com.banknova.common.response.ApiResponse;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

public final class ApiResponseSupport {

    private ApiResponseSupport() {
    }

    public static <T> ResponseEntity<ApiResponse<T>> ok(T data, String message, HttpServletRequest request) {
        return ResponseEntity.ok(ApiResponse.success(data, message, request.getRequestURI()));
    }

    public static <T> ResponseEntity<ApiResponse<T>> accepted(T data, String message, HttpServletRequest request) {
        return ResponseEntity.status(HttpStatus.ACCEPTED)
                .body(ApiResponse.success(data, message, request.getRequestURI()));
    }
}
