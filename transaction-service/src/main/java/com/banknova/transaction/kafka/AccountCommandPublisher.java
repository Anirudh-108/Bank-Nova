package com.banknova.transaction.kafka;

import com.banknova.common.events.AccountCommand;

public interface AccountCommandPublisher {

    void publish(AccountCommand command);
}
