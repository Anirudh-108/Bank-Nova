package com.banknova.transaction.kafka;

import com.banknova.common.events.KafkaTopics;
import com.banknova.common.events.TransferLifecycleEvent;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.annotation.Profile;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@Profile("!test")
@RequiredArgsConstructor
public class KafkaTransferEventPublisher implements TransferEventPublisher {

    private final KafkaTemplate<String, Object> kafkaTemplate;

    @Override
    public void publish(TransferLifecycleEvent event) {
        log.info("Publishing transfer lifecycle status={} transferId={}", event.getStatus(), event.getTransferId());
        kafkaTemplate.send(KafkaTopics.TRANSFER_EVENTS, event.getTransferId(), event);
    }
}
