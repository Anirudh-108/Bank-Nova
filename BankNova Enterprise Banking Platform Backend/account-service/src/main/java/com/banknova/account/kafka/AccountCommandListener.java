package com.banknova.account.kafka;

import com.banknova.common.events.AccountCommand;
import com.banknova.common.events.AccountOperationResult;
import com.banknova.common.events.KafkaTopics;
import com.banknova.account.service.SagaBalanceService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.annotation.Profile;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@Profile("!test")
@RequiredArgsConstructor
public class AccountCommandListener {

    private final SagaBalanceService sagaBalanceService;
    private final AccountResultPublisher accountResultPublisher;

    @KafkaListener(
            topics = KafkaTopics.ACCOUNT_COMMANDS,
            groupId = "account-service",
            containerFactory = "accountCommandKafkaListenerContainerFactory"
    )
    public void onCommand(AccountCommand command) {
        log.info("Received {} for transferId={} account={}",
                command.getCommandType(), command.getTransferId(), command.getAccountNumber());
        AccountOperationResult result = sagaBalanceService.process(command);
        accountResultPublisher.publish(result);
    }
}
