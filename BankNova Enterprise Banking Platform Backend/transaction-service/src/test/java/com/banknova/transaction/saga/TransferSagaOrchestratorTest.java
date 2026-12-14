package com.banknova.transaction.saga;

import com.banknova.common.events.AccountCommand;
import com.banknova.common.events.AccountCommandType;
import com.banknova.common.events.AccountOperationResult;
import com.banknova.transaction.entity.Transfer;
import com.banknova.transaction.entity.TransferStatus;
import com.banknova.transaction.kafka.AccountCommandPublisher;
import com.banknova.transaction.kafka.TransferEventPublisher;
import com.banknova.transaction.repository.TransferRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class TransferSagaOrchestratorTest {

    @Mock
    private TransferRepository transferRepository;

    @Mock
    private AccountCommandPublisher accountCommandPublisher;

    @Mock
    private TransferEventPublisher transferEventPublisher;

    @InjectMocks
    private TransferSagaOrchestrator orchestrator;

    private Transfer transfer;

    @BeforeEach
    void setUp() {
        transfer = Transfer.builder()
                .transferId("t-1")
                .fromAccountNumber("BN111")
                .toAccountNumber("BN222")
                .amount(new BigDecimal("100.00"))
                .currency("INR")
                .status(TransferStatus.DEBIT_PENDING)
                .initiatedByUserId(1L)
                .build();
    }

    @Test
    void debitSuccessPublishesCreditCommand() {
        when(transferRepository.findByTransferId("t-1")).thenReturn(Optional.of(transfer));
        when(transferRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

        orchestrator.handleResult(AccountOperationResult.builder()
                .transferId("t-1")
                .commandType(AccountCommandType.DEBIT)
                .success(true)
                .amount(new BigDecimal("100.00"))
                .build());

        assertThat(transfer.getStatus()).isEqualTo(TransferStatus.CREDIT_PENDING);

        ArgumentCaptor<AccountCommand> captor = ArgumentCaptor.forClass(AccountCommand.class);
        verify(accountCommandPublisher).publish(captor.capture());
        assertThat(captor.getValue().getCommandType()).isEqualTo(AccountCommandType.CREDIT);
        assertThat(captor.getValue().getAccountNumber()).isEqualTo("BN222");
    }

    @Test
    void debitFailureMarksTransferFailed() {
        when(transferRepository.findByTransferId("t-1")).thenReturn(Optional.of(transfer));
        when(transferRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

        orchestrator.handleResult(AccountOperationResult.builder()
                .transferId("t-1")
                .commandType(AccountCommandType.DEBIT)
                .success(false)
                .failureReason("Insufficient balance")
                .build());

        assertThat(transfer.getStatus()).isEqualTo(TransferStatus.FAILED);
        assertThat(transfer.getFailureReason()).isEqualTo("Insufficient balance");
        verify(accountCommandPublisher, never()).publish(any());
        verify(transferEventPublisher).publish(any());
    }

    @Test
    void creditFailurePublishesCompensateCommand() {
        transfer.setStatus(TransferStatus.CREDIT_PENDING);
        when(transferRepository.findByTransferId("t-1")).thenReturn(Optional.of(transfer));
        when(transferRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

        orchestrator.handleResult(AccountOperationResult.builder()
                .transferId("t-1")
                .commandType(AccountCommandType.CREDIT)
                .success(false)
                .failureReason("Account is not active: FROZEN")
                .build());

        assertThat(transfer.getStatus()).isEqualTo(TransferStatus.COMPENSATING);

        ArgumentCaptor<AccountCommand> captor = ArgumentCaptor.forClass(AccountCommand.class);
        verify(accountCommandPublisher).publish(captor.capture());
        assertThat(captor.getValue().getCommandType()).isEqualTo(AccountCommandType.COMPENSATE_DEBIT);
        assertThat(captor.getValue().getAccountNumber()).isEqualTo("BN111");
    }

    @Test
    void creditSuccessMarksCompleted() {
        transfer.setStatus(TransferStatus.CREDIT_PENDING);
        when(transferRepository.findByTransferId("t-1")).thenReturn(Optional.of(transfer));
        when(transferRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

        orchestrator.handleResult(AccountOperationResult.builder()
                .transferId("t-1")
                .commandType(AccountCommandType.CREDIT)
                .success(true)
                .build());

        assertThat(transfer.getStatus()).isEqualTo(TransferStatus.COMPLETED);
        verify(accountCommandPublisher, never()).publish(any());
    }
}
