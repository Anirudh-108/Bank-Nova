package com.banknova.transaction.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
@Schema(description = "Request to transfer money between two accounts")
public class TransferRequest {

    @NotBlank
    @Size(max = 20)
    @Schema(description = "Source account number (must be owned by caller)", example = "BN123456789012")
    private String fromAccountNumber;

    @NotBlank
    @Size(max = 20)
    @Schema(description = "Destination account number", example = "BN987654321098")
    private String toAccountNumber;

    @NotNull
    @DecimalMin(value = "0.01", message = "Amount must be at least 0.01")
    @Schema(description = "Transfer amount", example = "500.00")
    private BigDecimal amount;
}
