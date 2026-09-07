package com.banknova.account.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;

@Getter
@Builder
@Schema(description = "Account balance snapshot")
public class BalanceResponse {

    @Schema(description = "Account number", example = "BN123456789012")
    private String accountNumber;

    @Schema(description = "Current balance", example = "1500.00")
    private BigDecimal balance;

    @Schema(description = "Currency code", example = "INR")
    private String currency;
}
