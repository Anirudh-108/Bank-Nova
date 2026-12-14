package com.banknova.transaction.config;

import com.banknova.common.events.AccountOperationResult;
import com.banknova.common.events.KafkaTopics;
import org.apache.kafka.clients.admin.NewTopic;
import org.apache.kafka.clients.consumer.ConsumerConfig;
import org.apache.kafka.common.serialization.StringDeserializer;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;
import org.springframework.kafka.config.ConcurrentKafkaListenerContainerFactory;
import org.springframework.kafka.config.TopicBuilder;
import org.springframework.kafka.core.ConsumerFactory;
import org.springframework.kafka.core.DefaultKafkaConsumerFactory;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.kafka.listener.DeadLetterPublishingRecoverer;
import org.springframework.kafka.listener.DefaultErrorHandler;
import org.springframework.kafka.support.serializer.JsonDeserializer;
import org.springframework.util.backoff.FixedBackOff;

import java.util.HashMap;
import java.util.Map;

@Configuration
@Profile("!test")
public class KafkaConfig {

    @Bean
    NewTopic accountCommandsTopic() {
        return TopicBuilder.name(KafkaTopics.ACCOUNT_COMMANDS).partitions(3).replicas(1).build();
    }

    @Bean
    NewTopic accountResultsTopic() {
        return TopicBuilder.name(KafkaTopics.ACCOUNT_RESULTS).partitions(3).replicas(1).build();
    }

    @Bean
    NewTopic transferEventsTopic() {
        return TopicBuilder.name(KafkaTopics.TRANSFER_EVENTS).partitions(3).replicas(1).build();
    }

    @Bean
    NewTopic accountResultsDltTopic() {
        return TopicBuilder.name(KafkaTopics.ACCOUNT_RESULTS + ".DLT").partitions(3).replicas(1).build();
    }

    @Bean
    ConsumerFactory<String, AccountOperationResult> accountResultConsumerFactory(
            @Value("${spring.kafka.bootstrap-servers}") String bootstrapServers
    ) {
        Map<String, Object> props = new HashMap<>();
        props.put(ConsumerConfig.BOOTSTRAP_SERVERS_CONFIG, bootstrapServers);
        props.put(ConsumerConfig.GROUP_ID_CONFIG, "transaction-service");
        props.put(ConsumerConfig.AUTO_OFFSET_RESET_CONFIG, "earliest");
        props.put(ConsumerConfig.KEY_DESERIALIZER_CLASS_CONFIG, StringDeserializer.class);
        props.put(ConsumerConfig.VALUE_DESERIALIZER_CLASS_CONFIG, JsonDeserializer.class);
        props.put(JsonDeserializer.TRUSTED_PACKAGES, "com.banknova.common.events");
        props.put(JsonDeserializer.VALUE_DEFAULT_TYPE, AccountOperationResult.class.getName());
        props.put(JsonDeserializer.USE_TYPE_INFO_HEADERS, false);
        return new DefaultKafkaConsumerFactory<>(props);
    }

    @Bean
    ConcurrentKafkaListenerContainerFactory<String, AccountOperationResult> accountResultKafkaListenerContainerFactory(
            ConsumerFactory<String, AccountOperationResult> accountResultConsumerFactory,
            KafkaTemplate<Object, Object> kafkaTemplate
    ) {
        ConcurrentKafkaListenerContainerFactory<String, AccountOperationResult> factory =
                new ConcurrentKafkaListenerContainerFactory<>();
        factory.setConsumerFactory(accountResultConsumerFactory);
        DefaultErrorHandler errorHandler = new DefaultErrorHandler(
                new DeadLetterPublishingRecoverer(kafkaTemplate),
                new FixedBackOff(1000L, 3L)
        );
        factory.setCommonErrorHandler(errorHandler);
        return factory;
    }
}
