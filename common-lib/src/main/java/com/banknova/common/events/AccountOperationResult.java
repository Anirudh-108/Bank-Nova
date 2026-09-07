package com.banknova.common.events;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AccountOperationResult {

    private String transferId;
    private AccountCommandType commandType;
    private String accountNumber;
    private BigDecimal amount;
    private boolean success;
    private String failureReason;
    private String correlationId;
}
