package com.banknova.loan.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
@Schema(description = "Request to apply for a loan")
public class LoanApplyRequest {

    @NotNull
    @DecimalMin(value = "1000.00", message = "Minimum loan amount is 1000.00")
    @Schema(description = "Requested loan amount", example = "50000.00")
    private BigDecimal amount;

    @NotNull
    @Min(value = 1, message = "Tenure must be at least 1 month")
    @Max(value = 360, message = "Tenure must not exceed 360 months")
    @Schema(description = "Loan tenure in months", example = "24")
    private Integer tenureMonths;

    @NotBlank
    @Size(max = 200)
    @Schema(description = "Purpose of the loan", example = "Home renovation")
    private String purpose;
}
