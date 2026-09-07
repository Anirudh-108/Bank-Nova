package com.banknova.transaction.kafka;

import com.banknova.common.events.AccountCommand;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@Profile("test")
public class NoOpAccountCommandPublisher implements AccountCommandPublisher {

    @Override
    public void publish(AccountCommand command) {
        log.debug("No-op publish {} for transferId={}", command.getCommandType(), command.getTransferId());
    }
}
