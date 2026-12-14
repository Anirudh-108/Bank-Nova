package com.banknova.ai;

import com.banknova.ai.config.DotEnvBootstrap;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class AiAssistantServiceApplication {

    public static void main(String[] args) {
        DotEnvBootstrap.load();
        SpringApplication.run(AiAssistantServiceApplication.class, args);
    }
}
