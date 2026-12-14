package com.banknova.transaction.controller;

import com.banknova.common.response.ApiResponse;
import com.banknova.common.security.AuthenticatedUser;
import com.banknova.transaction.dto.TransferRequest;
import com.banknova.transaction.dto.TransferResponse;
import com.banknova.transaction.service.TransferService;
import com.banknova.transaction.web.ApiResponseSupport;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/transactions")
@RequiredArgsConstructor
@Tag(name = "Transactions", description = "Money transfer APIs orchestrated via Kafka saga")
@SecurityRequirement(name = "Bearer Authentication")
public class TransferController {

    private final TransferService transferService;

    @Operation(
            summary = "Initiate a transfer",
            description = "Starts an async transfer saga (debit → credit → compensate on failure). Supports Idempotency-Key header to prevent duplicate transfers on retries. Returns 202 Accepted."
    )
    @PostMapping("/transfer")
    public ResponseEntity<ApiResponse<TransferResponse>> transfer(
            @Valid @RequestBody TransferRequest request,
            @RequestHeader(value = "Idempotency-Key", required = false) String idempotencyKey,
            @AuthenticationPrincipal AuthenticatedUser user,
            HttpServletRequest httpRequest
    ) {
        TransferResponse response = transferService.initiateTransfer(request, user, idempotencyKey);
        return ApiResponseSupport.accepted(response, "Transfer initiated", httpRequest);
    }

    @Operation(summary = "Get transfer by ID", description = "Returns current saga status for a transfer.")
    @GetMapping("/{transferId}")
    public ResponseEntity<ApiResponse<TransferResponse>> getTransfer(
            @PathVariable String transferId,
            @AuthenticationPrincipal AuthenticatedUser user,
            HttpServletRequest httpRequest
    ) {
        TransferResponse response = transferService.getTransfer(transferId, user);
        return ApiResponseSupport.ok(response, "Transfer retrieved successfully", httpRequest);
    }

    @Operation(summary = "List my transfers", description = "Returns transfers initiated by the authenticated user.")
    @GetMapping
    public ResponseEntity<ApiResponse<List<TransferResponse>>> listTransfers(
            @AuthenticationPrincipal AuthenticatedUser user,
            HttpServletRequest httpRequest
    ) {
        List<TransferResponse> transfers = transferService.listMyTransfers(user);
        return ApiResponseSupport.ok(transfers, "Transfers retrieved successfully", httpRequest);
    }
}
