package com.banknova.account.service;

import com.banknova.account.entity.Account;
import com.banknova.account.entity.AccountStatus;
import com.banknova.account.entity.SagaProcessedStep;
import com.banknova.account.exception.BusinessException;
import com.banknova.account.repository.AccountRepository;
import com.banknova.account.repository.SagaProcessedStepRepository;
import com.banknova.common.events.AccountCommand;
import com.banknova.common.events.AccountCommandType;
import com.banknova.common.events.AccountOperationResult;
import com.banknova.common.response.ApiErrorCodes;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.orm.ObjectOptimisticLockingFailureException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;

@Slf4j
@Service
@RequiredArgsConstructor
public class SagaBalanceService {

    private final AccountRepository accountRepository;
    private final SagaProcessedStepRepository sagaProcessedStepRepository;

    @Transactional
    public AccountOperationResult process(AccountCommand command) {
        if (alreadyProcessed(command)) {
            log.info("Idempotent skip for transferId={} type={}", command.getTransferId(), command.getCommandType());
            return success(command);
        }

        try {
            return switch (command.getCommandType()) {
                case DEBIT -> debit(command);
                case CREDIT -> credit(command);
                case COMPENSATE_DEBIT -> compensate(command);
            };
        } catch (BusinessException ex) {
            return failure(command, ex.getMessage());
        } catch (ObjectOptimisticLockingFailureException ex) {
            return failure(command, "Concurrent balance update — please retry");
        }
    }

    private AccountOperationResult debit(AccountCommand command) {
        Account account = findActiveAccount(command.getAccountNumber());

        if (command.getInitiatedByUserId() == null || !account.getUserId().equals(command.getInitiatedByUserId())) {
            return failure(command, "Source account is not owned by the transfer initiator");
        }

        if (account.getBalance().compareTo(command.getAmount()) < 0) {
            return failure(command, "Insufficient balance");
        }

        account.setBalance(account.getBalance().subtract(command.getAmount()));
        accountRepository.save(account);
        markProcessed(command);
        return success(command);
    }

    private AccountOperationResult credit(AccountCommand command) {
        Account account = findActiveAccount(command.getAccountNumber());
        account.setBalance(account.getBalance().add(command.getAmount()));
        accountRepository.save(account);
        markProcessed(command);
        return success(command);
    }

    private AccountOperationResult compensate(AccountCommand command) {
        Account account = findAccount(command.getAccountNumber());
        if (account.getStatus() == AccountStatus.CLOSED) {
            return failure(command, "Cannot compensate into a closed account");
        }
        account.setBalance(account.getBalance().add(command.getAmount()));
        accountRepository.save(account);
        markProcessed(command);
        return success(command);
    }

    private Account findActiveAccount(String accountNumber) {
        Account account = findAccount(accountNumber);
        if (account.getStatus() != AccountStatus.ACTIVE) {
            throw new BusinessException(
                    "Account is not active: " + account.getStatus(),
                    HttpStatus.CONFLICT,
                    ApiErrorCodes.CONFLICT
            );
        }
        return account;
    }

    private Account findAccount(String accountNumber) {
        return accountRepository.findByAccountNumber(accountNumber)
                .orElseThrow(() -> new BusinessException(
                        "Account not found",
                        HttpStatus.NOT_FOUND,
                        ApiErrorCodes.NOT_FOUND
                ));
    }

    private boolean alreadyProcessed(AccountCommand command) {
        return sagaProcessedStepRepository.existsByTransferIdAndCommandType(
                command.getTransferId(),
                command.getCommandType().name()
        );
    }

    private void markProcessed(AccountCommand command) {
        try {
            sagaProcessedStepRepository.save(SagaProcessedStep.builder()
                    .transferId(command.getTransferId())
                    .commandType(command.getCommandType().name())
                    .build());
        } catch (DataIntegrityViolationException ex) {
            log.info("Duplicate saga step ignored for transferId={} type={}",
                    command.getTransferId(), command.getCommandType());
        }
    }

    private AccountOperationResult success(AccountCommand command) {
        return AccountOperationResult.builder()
                .transferId(command.getTransferId())
                .commandType(command.getCommandType())
                .accountNumber(command.getAccountNumber())
                .amount(command.getAmount())
                .success(true)
                .correlationId(command.getCorrelationId())
                .build();
    }

    private AccountOperationResult failure(AccountCommand command, String reason) {
        return AccountOperationResult.builder()
                .transferId(command.getTransferId())
                .commandType(command.getCommandType())
                .accountNumber(command.getAccountNumber())
                .amount(command.getAmount() != null ? command.getAmount() : BigDecimal.ZERO)
                .success(false)
                .failureReason(reason)
                .correlationId(command.getCorrelationId())
                .build();
    }
}
