package com.banknova.account.dto;

import com.banknova.account.entity.AccountStatus;
import com.banknova.account.entity.AccountType;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.Instant;

@Getter
@Builder
@Schema(description = "Bank account details")
public class AccountResponse {

    @Schema(description = "Account number", example = "BN123456789012")
    private String accountNumber;

    @Schema(description = "Owner user ID", example = "1")
    private Long userId;

    @Schema(description = "Account type", example = "SAVINGS")
    private AccountType accountType;

    @Schema(description = "Current balance", example = "1500.00")
    private BigDecimal balance;

    @Schema(description = "Account status", example = "ACTIVE")
    private AccountStatus status;

    @Schema(description = "Account creation timestamp")
    private Instant createdAt;
}
