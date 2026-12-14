package com.banknova.transaction.dto;

import com.banknova.transaction.entity.TransferStatus;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.Instant;

@Getter
@Builder
@Schema(description = "Transfer details")
public class TransferResponse {

    @Schema(description = "Unique transfer identifier", example = "550e8400-e29b-41d4-a716-446655440000")
    private String transferId;

    @Schema(description = "Source account number")
    private String fromAccountNumber;

    @Schema(description = "Destination account number")
    private String toAccountNumber;

    @Schema(description = "Transfer amount")
    private BigDecimal amount;

    @Schema(description = "Currency code", example = "INR")
    private String currency;

    @Schema(description = "Saga status")
    private TransferStatus status;

    @Schema(description = "User who initiated the transfer")
    private Long initiatedByUserId;

    @Schema(description = "Failure reason when status is FAILED or COMPENSATED")
    private String failureReason;

    @Schema(description = "Creation timestamp")
    private Instant createdAt;

    @Schema(description = "Last update timestamp")
    private Instant updatedAt;
}
