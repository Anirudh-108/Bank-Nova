package com.banknova.transaction.kafka;

import com.banknova.common.events.TransferLifecycleEvent;

public interface TransferEventPublisher {

    void publish(TransferLifecycleEvent event);
}
