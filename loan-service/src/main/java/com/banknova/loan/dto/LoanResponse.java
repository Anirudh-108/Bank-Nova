package com.banknova.loan.dto;

import com.banknova.loan.entity.LoanStatus;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.Instant;

@Getter
@Builder
@Schema(description = "Loan application details")
public class LoanResponse {

    @Schema(description = "Unique loan identifier", example = "550e8400-e29b-41d4-a716-446655440000")
    private String loanId;

    @Schema(description = "Applicant user ID")
    private Long userId;

    @Schema(description = "Requested loan amount")
    private BigDecimal amount;

    @Schema(description = "Loan tenure in months")
    private Integer tenureMonths;

    @Schema(description = "Annual interest rate (%)", example = "12.50")
    private BigDecimal interestRate;

    @Schema(description = "Purpose of the loan")
    private String purpose;

    @Schema(description = "Current loan status")
    private LoanStatus status;

    @Schema(description = "Creation timestamp")
    private Instant createdAt;

    @Schema(description = "Last update timestamp")
    private Instant updatedAt;
}
