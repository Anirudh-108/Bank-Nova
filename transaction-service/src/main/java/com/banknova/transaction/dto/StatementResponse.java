package com.banknova.transaction.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

@Getter
@Builder
@Schema(description = "Account statement for a date range")
public class StatementResponse {

    private String accountNumber;
    private Instant from;
    private Instant to;
    private BigDecimal totalDebited;
    private BigDecimal totalCredited;
    private List<StatementEntry> entries;

    @Getter
    @Builder
    public static class StatementEntry {
        private String transferId;
        private String direction;
        private String counterpartyAccount;
        private BigDecimal amount;
        private String currency;
        private String status;
        private Instant createdAt;
    }
}
