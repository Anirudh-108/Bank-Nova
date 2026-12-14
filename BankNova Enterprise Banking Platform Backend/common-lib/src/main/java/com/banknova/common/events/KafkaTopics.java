package com.banknova.common.events;

public final class KafkaTopics {

    public static final String ACCOUNT_COMMANDS = "banknova.account.commands";
    public static final String ACCOUNT_RESULTS = "banknova.account.results";
    public static final String TRANSFER_EVENTS = "banknova.transfer.events";

    private KafkaTopics() {
    }
}
