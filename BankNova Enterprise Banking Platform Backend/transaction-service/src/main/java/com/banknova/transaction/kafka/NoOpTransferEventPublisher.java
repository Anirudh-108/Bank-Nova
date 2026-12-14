package com.banknova.transaction.kafka;

import com.banknova.common.events.TransferLifecycleEvent;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@Profile("test")
public class NoOpTransferEventPublisher implements TransferEventPublisher {

    @Override
    public void publish(TransferLifecycleEvent event) {
        log.debug("No-op transfer event status={} transferId={}", event.getStatus(), event.getTransferId());
    }
}
