package com.banknova.transaction.saga;

import com.banknova.common.events.AccountCommand;
import com.banknova.common.events.AccountCommandType;
import com.banknova.common.events.AccountOperationResult;
import com.banknova.common.events.TransferLifecycleEvent;
import com.banknova.transaction.entity.Transfer;
import com.banknova.transaction.entity.TransferStatus;
import com.banknova.transaction.kafka.AccountCommandPublisher;
import com.banknova.transaction.kafka.TransferEventPublisher;
import com.banknova.transaction.repository.TransferRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;

@Slf4j
@Service
@RequiredArgsConstructor
public class TransferSagaOrchestrator {

    private final TransferRepository transferRepository;
    private final AccountCommandPublisher accountCommandPublisher;
    private final TransferEventPublisher transferEventPublisher;

    @Transactional
    public void handleResult(AccountOperationResult result) {
        Transfer transfer = transferRepository.findByTransferId(result.getTransferId()).orElse(null);
        if (transfer == null) {
            log.warn("Ignoring result for unknown transferId={}", result.getTransferId());
            return;
        }

        switch (result.getCommandType()) {
            case DEBIT -> handleDebitResult(transfer, result);
            case CREDIT -> handleCreditResult(transfer, result);
            case COMPENSATE_DEBIT -> handleCompensateResult(transfer, result);
        }
    }

    private void handleDebitResult(Transfer transfer, AccountOperationResult result) {
        if (transfer.getStatus() != TransferStatus.DEBIT_PENDING) {
            log.debug("Skipping debit result for transferId={} status={}", transfer.getTransferId(), transfer.getStatus());
            return;
        }

        if (!result.isSuccess()) {
            transfer.setStatus(TransferStatus.FAILED);
            transfer.setFailureReason(result.getFailureReason());
            transferRepository.save(transfer);
            publishLifecycle(transfer);
            return;
        }

        transfer.setStatus(TransferStatus.CREDIT_PENDING);
        transferRepository.save(transfer);

        accountCommandPublisher.publish(AccountCommand.builder()
                .transferId(transfer.getTransferId())
                .commandType(AccountCommandType.CREDIT)
                .accountNumber(transfer.getToAccountNumber())
                .amount(transfer.getAmount())
                .currency(transfer.getCurrency())
                .correlationId(transfer.getTransferId())
                .build());
    }

    private void handleCreditResult(Transfer transfer, AccountOperationResult result) {
        if (transfer.getStatus() != TransferStatus.CREDIT_PENDING) {
            log.debug("Skipping credit result for transferId={} status={}", transfer.getTransferId(), transfer.getStatus());
            return;
        }

        if (result.isSuccess()) {
            transfer.setStatus(TransferStatus.COMPLETED);
            transferRepository.save(transfer);
            publishLifecycle(transfer);
            return;
        }

        transfer.setStatus(TransferStatus.COMPENSATING);
        transfer.setFailureReason(result.getFailureReason());
        transferRepository.save(transfer);

        accountCommandPublisher.publish(AccountCommand.builder()
                .transferId(transfer.getTransferId())
                .commandType(AccountCommandType.COMPENSATE_DEBIT)
                .accountNumber(transfer.getFromAccountNumber())
                .amount(transfer.getAmount())
                .currency(transfer.getCurrency())
                .correlationId(transfer.getTransferId())
                .build());
    }

    private void handleCompensateResult(Transfer transfer, AccountOperationResult result) {
        if (transfer.getStatus() != TransferStatus.COMPENSATING) {
            log.debug("Skipping compensate result for transferId={} status={}", transfer.getTransferId(), transfer.getStatus());
            return;
        }

        if (result.isSuccess()) {
            transfer.setStatus(TransferStatus.COMPENSATED);
        } else {
            transfer.setStatus(TransferStatus.COMPENSATION_FAILED);
            transfer.setFailureReason(
                    "Compensation failed: " + result.getFailureReason()
                            + (transfer.getFailureReason() != null ? " | original: " + transfer.getFailureReason() : "")
            );
        }
        transferRepository.save(transfer);
        publishLifecycle(transfer);
    }

    private void publishLifecycle(Transfer transfer) {
        transferEventPublisher.publish(TransferLifecycleEvent.builder()
                .transferId(transfer.getTransferId())
                .fromAccountNumber(transfer.getFromAccountNumber())
                .toAccountNumber(transfer.getToAccountNumber())
                .amount(transfer.getAmount())
                .currency(transfer.getCurrency())
                .status(transfer.getStatus().name())
                .initiatedByUserId(transfer.getInitiatedByUserId())
                .failureReason(transfer.getFailureReason())
                .occurredAt(Instant.now())
                .build());
    }
}
