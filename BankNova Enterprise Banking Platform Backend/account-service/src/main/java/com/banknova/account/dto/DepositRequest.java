package com.banknova.account.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
@Schema(description = "Request to deposit funds into an account")
public class DepositRequest {

    @NotNull
    @DecimalMin(value = "0.01", message = "Amount must be at least 0.01")
    @Schema(description = "Deposit amount", example = "1000.00")
    private BigDecimal amount;
}
