package com.banknova.transaction.service;

import com.banknova.common.response.ApiErrorCodes;
import com.banknova.transaction.dto.TransferRequest;
import com.banknova.transaction.exception.BusinessException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;

/**
 * Lightweight rule-based fraud checks before a transfer saga starts.
 */
@Service
public class FraudCheckService {

    private static final BigDecimal HIGH_VALUE_THRESHOLD = new BigDecimal("100000.00");

    public void validate(TransferRequest request) {
        if (request.getAmount().compareTo(HIGH_VALUE_THRESHOLD) > 0) {
            throw new BusinessException(
                    "Transfer amount exceeds fraud threshold of " + HIGH_VALUE_THRESHOLD,
                    HttpStatus.FORBIDDEN,
                    ApiErrorCodes.FORBIDDEN
            );
        }

        String from = request.getFromAccountNumber();
        String to = request.getToAccountNumber();
        if (from != null && to != null && from.equalsIgnoreCase(to)) {
            throw new BusinessException(
                    "Suspicious transfer: source and destination are the same",
                    HttpStatus.BAD_REQUEST,
                    ApiErrorCodes.VALIDATION_FAILED
            );
        }
    }
}
