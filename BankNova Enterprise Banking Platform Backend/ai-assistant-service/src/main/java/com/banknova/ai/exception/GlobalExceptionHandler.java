package com.banknova.ai.exception;

import com.banknova.common.response.ApiErrorCodes;
import com.banknova.common.response.ApiErrorDetail;
import com.banknova.common.response.ApiResponse;
import jakarta.servlet.http.HttpServletRequest;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.HashMap;
import java.util.Map;

@RestControllerAdvice
public class GlobalExceptionHandler {

    private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);

    @ExceptionHandler(BusinessException.class)
    public ResponseEntity<ApiResponse<Void>> handleBusinessException(
            BusinessException ex,
            HttpServletRequest request
    ) {
        return buildResponse(ex.getStatus(), ex.getMessage(), ex.getErrorCode(), request.getRequestURI(), null);
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiResponse<Void>> handleValidationException(
            MethodArgumentNotValidException ex,
            HttpServletRequest request
    ) {
        Map<String, String> validationErrors = new HashMap<>();
        for (FieldError fieldError : ex.getBindingResult().getFieldErrors()) {
            validationErrors.put(fieldError.getField(), fieldError.getDefaultMessage());
        }
        return buildResponse(
                HttpStatus.BAD_REQUEST,
                "Validation failed",
                ApiErrorCodes.VALIDATION_FAILED,
                request.getRequestURI(),
                validationErrors
        );
    }

    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<ApiResponse<Void>> handleAccessDenied(
            AccessDeniedException ex,
            HttpServletRequest request
    ) {
        return buildResponse(HttpStatus.FORBIDDEN, "Access denied", ApiErrorCodes.FORBIDDEN, request.getRequestURI(), null);
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiResponse<Void>> handleGenericException(Exception ex, HttpServletRequest request) {
        log.error("Unhandled error on {}", request.getRequestURI(), ex);
        String message = isLikelyLlmConfigError(ex)
                ? "AI assistant is not configured. Set AZURE_OPENAI_ENDPOINT and AZURE_OPENAI_API_KEY in ai-assistant-service/.env"
                : "An unexpected error occurred";
        return buildResponse(
                HttpStatus.INTERNAL_SERVER_ERROR,
                message,
                ApiErrorCodes.INTERNAL_ERROR,
                request.getRequestURI(),
                null
        );
    }

    private boolean isLikelyLlmConfigError(Exception ex) {
        String msg = ex.getMessage() == null ? "" : ex.getMessage().toLowerCase();
        Throwable cause = ex;
        while (cause != null) {
            String c = cause.getMessage() == null ? "" : cause.getMessage().toLowerCase();
            if (c.contains("api key") || c.contains("openai") || c.contains("azure") || c.contains("endpoint")
                    || c.contains("401") || c.contains("unauthorized")) {
                return true;
            }
            cause = cause.getCause();
        }
        return msg.contains("api key") || msg.contains("openai") || msg.contains("azure") || msg.contains("endpoint");
    }

    private ResponseEntity<ApiResponse<Void>> buildResponse(
            HttpStatus status,
            String message,
            String errorCode,
            String path,
            Map<String, String> validationErrors
    ) {
        ApiErrorDetail errorDetail = ApiErrorDetail.builder()
                .code(errorCode)
                .status(status.value())
                .fieldErrors(validationErrors)
                .build();
        return ResponseEntity.status(status).body(ApiResponse.error(message, path, errorDetail));
    }
}
