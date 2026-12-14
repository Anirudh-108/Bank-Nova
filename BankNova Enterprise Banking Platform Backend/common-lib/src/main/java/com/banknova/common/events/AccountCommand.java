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
public class AccountCommand {

    private String transferId;
    private AccountCommandType commandType;
    private String accountNumber;
    private BigDecimal amount;
    private String currency;
    private String correlationId;
    /** User who initiated the transfer — used to enforce debit ownership. */
    private Long initiatedByUserId;
}
