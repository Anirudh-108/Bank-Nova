package com.banknova.transaction.service;

import com.banknova.common.response.ApiErrorCodes;
import com.banknova.common.security.AuthenticatedUser;
import com.banknova.transaction.dto.StatementResponse;
import com.banknova.transaction.entity.Transfer;
import com.banknova.transaction.entity.TransferStatus;
import com.banknova.transaction.exception.BusinessException;
import com.banknova.transaction.repository.TransferRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

@Service
@RequiredArgsConstructor
public class StatementService {

    private final TransferRepository transferRepository;

    @Transactional(readOnly = true)
    public StatementResponse getStatement(
            String accountNumber,
            Instant from,
            Instant to,
            AuthenticatedUser user
    ) {
        if (from.isAfter(to)) {
            throw new BusinessException(
                    "from must be before to",
                    HttpStatus.BAD_REQUEST,
                    ApiErrorCodes.VALIDATION_FAILED
            );
        }

        List<Transfer> transfers = transferRepository
                .findByFromAccountNumberOrToAccountNumberAndCreatedAtBetweenOrderByCreatedAtDesc(
                        accountNumber, accountNumber, from, to
                );

        // Customers only see transfers they initiated involving this account; admins see all
        List<StatementResponse.StatementEntry> entries = new ArrayList<>();
        BigDecimal totalDebited = BigDecimal.ZERO;
        BigDecimal totalCredited = BigDecimal.ZERO;

        for (Transfer transfer : transfers) {
            if (!"ADMIN".equals(user.getRole())
                    && !transfer.getInitiatedByUserId().equals(user.getUserId())) {
                continue;
            }

            boolean isDebit = accountNumber.equals(transfer.getFromAccountNumber());
            boolean isCredit = accountNumber.equals(transfer.getToAccountNumber());
            if (!isDebit && !isCredit) {
                continue;
            }

            String direction = isDebit ? "DEBIT" : "CREDIT";
            String counterparty = isDebit ? transfer.getToAccountNumber() : transfer.getFromAccountNumber();

            if (transfer.getStatus() == TransferStatus.COMPLETED) {
                if (isDebit) {
                    totalDebited = totalDebited.add(transfer.getAmount());
                } else {
                    totalCredited = totalCredited.add(transfer.getAmount());
                }
            }

            entries.add(StatementResponse.StatementEntry.builder()
                    .transferId(transfer.getTransferId())
                    .direction(direction)
                    .counterpartyAccount(counterparty)
                    .amount(transfer.getAmount())
                    .currency(transfer.getCurrency())
                    .status(transfer.getStatus().name())
                    .createdAt(transfer.getCreatedAt())
                    .build());
        }

        entries.sort(Comparator.comparing(StatementResponse.StatementEntry::getCreatedAt).reversed());

        return StatementResponse.builder()
                .accountNumber(accountNumber)
                .from(from)
                .to(to)
                .totalDebited(totalDebited)
                .totalCredited(totalCredited)
                .entries(entries)
                .build();
    }
}
