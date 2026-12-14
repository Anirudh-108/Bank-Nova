package com.banknova.account.service;

import com.banknova.account.entity.Account;
import com.banknova.account.entity.AccountStatus;
import com.banknova.account.entity.AccountType;
import com.banknova.account.repository.AccountRepository;
import com.banknova.account.repository.SagaProcessedStepRepository;
import com.banknova.common.events.AccountCommand;
import com.banknova.common.events.AccountCommandType;
import com.banknova.common.events.AccountOperationResult;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class SagaBalanceServiceTest {

    @Mock
    private AccountRepository accountRepository;

    @Mock
    private SagaProcessedStepRepository sagaProcessedStepRepository;

    @InjectMocks
    private SagaBalanceService sagaBalanceService;

    private Account account;

    @BeforeEach
    void setUp() {
        account = Account.builder()
                .accountNumber("BN111")
                .userId(1L)
                .accountType(AccountType.SAVINGS)
                .balance(new BigDecimal("500.00"))
                .status(AccountStatus.ACTIVE)
                .version(0L)
                .build();
    }

    @Test
    void debitSucceedsWhenOwnerHasBalance() {
        when(sagaProcessedStepRepository.existsByTransferIdAndCommandType("t-1", "DEBIT")).thenReturn(false);
        when(accountRepository.findByAccountNumber("BN111")).thenReturn(Optional.of(account));
        when(accountRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

        AccountOperationResult result = sagaBalanceService.process(AccountCommand.builder()
                .transferId("t-1")
                .commandType(AccountCommandType.DEBIT)
                .accountNumber("BN111")
                .amount(new BigDecimal("100.00"))
                .initiatedByUserId(1L)
                .build());

        assertThat(result.isSuccess()).isTrue();
        assertThat(account.getBalance()).isEqualByComparingTo("400.00");
        verify(sagaProcessedStepRepository).save(any());
    }

    @Test
    void debitFailsOnInsufficientBalance() {
        when(sagaProcessedStepRepository.existsByTransferIdAndCommandType("t-1", "DEBIT")).thenReturn(false);
        when(accountRepository.findByAccountNumber("BN111")).thenReturn(Optional.of(account));

        AccountOperationResult result = sagaBalanceService.process(AccountCommand.builder()
                .transferId("t-1")
                .commandType(AccountCommandType.DEBIT)
                .accountNumber("BN111")
                .amount(new BigDecimal("999.00"))
                .initiatedByUserId(1L)
                .build());

        assertThat(result.isSuccess()).isFalse();
        assertThat(result.getFailureReason()).contains("Insufficient");
        assertThat(account.getBalance()).isEqualByComparingTo("500.00");
    }

    @Test
    void debitFailsWhenNotOwner() {
        when(sagaProcessedStepRepository.existsByTransferIdAndCommandType("t-1", "DEBIT")).thenReturn(false);
        when(accountRepository.findByAccountNumber("BN111")).thenReturn(Optional.of(account));

        AccountOperationResult result = sagaBalanceService.process(AccountCommand.builder()
                .transferId("t-1")
                .commandType(AccountCommandType.DEBIT)
                .accountNumber("BN111")
                .amount(new BigDecimal("10.00"))
                .initiatedByUserId(99L)
                .build());

        assertThat(result.isSuccess()).isFalse();
        assertThat(result.getFailureReason()).contains("not owned");
    }
}
