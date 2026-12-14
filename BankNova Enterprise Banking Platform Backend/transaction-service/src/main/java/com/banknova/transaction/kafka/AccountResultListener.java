package com.banknova.transaction.kafka;

import com.banknova.common.events.AccountOperationResult;
import com.banknova.common.events.KafkaTopics;
import com.banknova.transaction.saga.TransferSagaOrchestrator;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.annotation.Profile;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@Profile("!test")
@RequiredArgsConstructor
public class AccountResultListener {

    private final TransferSagaOrchestrator transferSagaOrchestrator;

    @KafkaListener(
            topics = KafkaTopics.ACCOUNT_RESULTS,
            groupId = "transaction-service",
            containerFactory = "accountResultKafkaListenerContainerFactory"
    )
    public void onAccountResult(AccountOperationResult result) {
        log.info("Received {} result success={} for transferId={}",
                result.getCommandType(), result.isSuccess(), result.getTransferId());
        transferSagaOrchestrator.handleResult(result);
    }
}
