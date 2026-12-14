package com.banknova.transaction.kafka;

import com.banknova.common.events.AccountCommand;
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
public class KafkaAccountCommandPublisher implements AccountCommandPublisher {

    private final KafkaTemplate<String, Object> kafkaTemplate;

    @Override
    public void publish(AccountCommand command) {
        log.info("Publishing {} for transferId={} account={}",
                command.getCommandType(), command.getTransferId(), command.getAccountNumber());
        kafkaTemplate.send(KafkaTopics.ACCOUNT_COMMANDS, command.getTransferId(), command);
    }
}
