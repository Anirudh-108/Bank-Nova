package com.banknova.auth;

import com.banknova.auth.config.DotEnvBootstrap;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;

@SpringBootApplication
@ConfigurationPropertiesScan
public class AuthServiceApplication {

    public static void main(String[] args) {
        DotEnvBootstrap.load();
        SpringApplication.run(AuthServiceApplication.class, args);
    }
}
