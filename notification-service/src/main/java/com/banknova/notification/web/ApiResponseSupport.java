package com.banknova.notification.web;

import com.banknova.common.response.ApiResponse;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.ResponseEntity;

public final class ApiResponseSupport {

    private ApiResponseSupport() {
    }

    public static <T> ResponseEntity<ApiResponse<T>> ok(T data, String message, HttpServletRequest request) {
        return ResponseEntity.ok(ApiResponse.success(data, message, request.getRequestURI()));
    }
}
