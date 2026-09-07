package com.banknova.notification.kafka;

import com.banknova.common.events.KafkaTopics;
import com.banknova.common.events.TransferLifecycleEvent;
import com.banknova.notification.service.NotificationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.annotation.Profile;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@Profile("!test")
@RequiredArgsConstructor
public class TransferLifecycleEventListener {

    private final NotificationService notificationService;

    @KafkaListener(
            topics = KafkaTopics.TRANSFER_EVENTS,
            groupId = "notification-service",
            containerFactory = "transferLifecycleKafkaListenerContainerFactory"
    )
    public void onTransferLifecycle(TransferLifecycleEvent event) {
        log.info("Received transfer lifecycle event transferId={} status={}",
                event.getTransferId(), event.getStatus());
        notificationService.handleTransferLifecycle(event);
    }
}
