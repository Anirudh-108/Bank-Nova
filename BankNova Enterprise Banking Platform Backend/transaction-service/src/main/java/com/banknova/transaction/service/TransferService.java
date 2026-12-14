package com.banknova.transaction.service;

import com.banknova.common.events.AccountCommand;
import com.banknova.common.events.AccountCommandType;
import com.banknova.common.response.ApiErrorCodes;
import com.banknova.common.security.AuthenticatedUser;
import com.banknova.transaction.dto.TransferRequest;
import com.banknova.transaction.dto.TransferResponse;
import com.banknova.transaction.entity.Transfer;
import com.banknova.transaction.entity.TransferStatus;
import com.banknova.transaction.exception.BusinessException;
import com.banknova.transaction.kafka.AccountCommandPublisher;
import com.banknova.transaction.repository.TransferRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class TransferService {

    private final TransferRepository transferRepository;
    private final AccountCommandPublisher accountCommandPublisher;
    private final FraudCheckService fraudCheckService;

    @Transactional
    public TransferResponse initiateTransfer(TransferRequest request, AuthenticatedUser user) {
        return initiateTransfer(request, user, null);
    }

    @Transactional
    public TransferResponse initiateTransfer(TransferRequest request, AuthenticatedUser user, String idempotencyKey) {
        String normalizedKey = (idempotencyKey != null && !idempotencyKey.isBlank())
                ? idempotencyKey.trim()
                : null;

        if (normalizedKey != null) {
            var existing = transferRepository.findByInitiatedByUserIdAndIdempotencyKey(user.getUserId(), normalizedKey);
            if (existing.isPresent()) {
                return toResponse(existing.get());
            }
        }

        fraudCheckService.validate(request);

        if (request.getFromAccountNumber().equals(request.getToAccountNumber())) {
            throw new BusinessException(
                    "Source and destination accounts must be different",
                    HttpStatus.BAD_REQUEST,
                    ApiErrorCodes.VALIDATION_FAILED
            );
        }

        String transferId = UUID.randomUUID().toString();

        Transfer transfer = Transfer.builder()
                .transferId(transferId)
                .fromAccountNumber(request.getFromAccountNumber())
                .toAccountNumber(request.getToAccountNumber())
                .amount(request.getAmount())
                .currency("INR")
                .status(TransferStatus.DEBIT_PENDING)
                .initiatedByUserId(user.getUserId())
                .idempotencyKey(normalizedKey)
                .build();

        transferRepository.save(transfer);

        accountCommandPublisher.publish(AccountCommand.builder()
                .transferId(transferId)
                .commandType(AccountCommandType.DEBIT)
                .accountNumber(request.getFromAccountNumber())
                .amount(request.getAmount())
                .currency("INR")
                .correlationId(transferId)
                .initiatedByUserId(user.getUserId())
                .build());

        return toResponse(transfer);
    }

    @Transactional(readOnly = true)
    public TransferResponse getTransfer(String transferId, AuthenticatedUser user) {
        Transfer transfer = findAccessible(transferId, user);
        return toResponse(transfer);
    }

    @Transactional(readOnly = true)
    public List<TransferResponse> listMyTransfers(AuthenticatedUser user) {
        return transferRepository.findByInitiatedByUserIdOrderByCreatedAtDesc(user.getUserId()).stream()
                .map(this::toResponse)
                .toList();
    }

    private Transfer findAccessible(String transferId, AuthenticatedUser user) {
        Transfer transfer = transferRepository.findByTransferId(transferId)
                .orElseThrow(() -> new BusinessException(
                        "Transfer not found",
                        HttpStatus.NOT_FOUND,
                        ApiErrorCodes.NOT_FOUND
                ));

        if (!transfer.getInitiatedByUserId().equals(user.getUserId()) && !"ADMIN".equals(user.getRole())) {
            throw new BusinessException("Transfer not found", HttpStatus.NOT_FOUND, ApiErrorCodes.NOT_FOUND);
        }
        return transfer;
    }

    private TransferResponse toResponse(Transfer transfer) {
        return TransferResponse.builder()
                .transferId(transfer.getTransferId())
                .fromAccountNumber(transfer.getFromAccountNumber())
                .toAccountNumber(transfer.getToAccountNumber())
                .amount(transfer.getAmount())
                .currency(transfer.getCurrency())
                .status(transfer.getStatus())
                .initiatedByUserId(transfer.getInitiatedByUserId())
                .failureReason(transfer.getFailureReason())
                .createdAt(transfer.getCreatedAt())
                .updatedAt(transfer.getUpdatedAt())
                .build();
    }
}
