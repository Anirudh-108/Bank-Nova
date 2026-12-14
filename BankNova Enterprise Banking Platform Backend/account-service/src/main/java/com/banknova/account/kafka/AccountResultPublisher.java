package com.banknova.account.kafka;

import com.banknova.common.events.AccountOperationResult;
import com.banknova.common.events.KafkaTopics;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.annotation.Profile;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@Profile("!test")
@RequiredArgsConstructor
public class AccountResultPublisher {

    private final KafkaTemplate<String, Object> kafkaTemplate;

    public void publish(AccountOperationResult result) {
        log.info("Publishing {} result success={} for transferId={}",
                result.getCommandType(), result.isSuccess(), result.getTransferId());
        kafkaTemplate.send(KafkaTopics.ACCOUNT_RESULTS, result.getTransferId(), result);
    }
}
