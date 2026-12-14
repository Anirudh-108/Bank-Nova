package com.banknova.transaction.entity;

public enum TransferStatus {
    INITIATED,
    DEBIT_PENDING,
    DEBITED,
    CREDIT_PENDING,
    COMPLETED,
    FAILED,
    COMPENSATING,
    COMPENSATED,
    COMPENSATION_FAILED
}
