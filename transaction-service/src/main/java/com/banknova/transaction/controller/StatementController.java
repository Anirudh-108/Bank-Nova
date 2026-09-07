package com.banknova.transaction.controller;

import com.banknova.common.response.ApiResponse;
import com.banknova.common.security.AuthenticatedUser;
import com.banknova.transaction.dto.StatementResponse;
import com.banknova.transaction.service.StatementService;
import com.banknova.transaction.web.ApiResponseSupport;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;
import java.time.temporal.ChronoUnit;

@RestController
@RequestMapping("/api/v1/transactions")
@RequiredArgsConstructor
@Tag(name = "Statements", description = "Account statement APIs derived from transfers")
@SecurityRequirement(name = "Bearer Authentication")
public class StatementController {

    private final StatementService statementService;

    @Operation(summary = "Get account statement", description = "Returns debit/credit entries for an account in a date range (default last 30 days).")
    @GetMapping("/statements")
    public ResponseEntity<ApiResponse<StatementResponse>> getStatement(
            @RequestParam String accountNumber,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) Instant from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) Instant to,
            @AuthenticationPrincipal AuthenticatedUser user,
            HttpServletRequest httpRequest
    ) {
        Instant end = to != null ? to : Instant.now();
        Instant start = from != null ? from : end.minus(30, ChronoUnit.DAYS);
        StatementResponse response = statementService.getStatement(accountNumber, start, end, user);
        return ApiResponseSupport.ok(response, "Statement retrieved successfully", httpRequest);
    }
}
