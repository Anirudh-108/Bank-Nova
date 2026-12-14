package com.banknova.account;

import com.banknova.account.dto.AccountResponse;
import com.banknova.account.dto.OpenAccountRequest;
import com.banknova.account.entity.AccountType;
import com.banknova.account.service.AccountService;
import com.banknova.common.security.AuthenticatedUser;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.TestPropertySource;
import org.testcontainers.containers.PostgreSQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

import java.math.BigDecimal;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
@ActiveProfiles("test")
@Testcontainers(disabledWithoutDocker = true)
@TestPropertySource(properties = {
        "spring.jpa.hibernate.ddl-auto=validate",
        "spring.flyway.enabled=true"
})
class AccountPostgresContainerIntegrationTest {

    @Container
    @ServiceConnection
    static PostgreSQLContainer<?> postgres = new PostgreSQLContainer<>("postgres:16-alpine");

    @Autowired
    private AccountService accountService;

    @Test
    void flywayMigrationsAndBalanceOperationsWorkAgainstRealPostgres() {
        AuthenticatedUser user = AuthenticatedUser.builder()
                .userId(101L)
                .email("tc-account@banknova.com")
                .role("CUSTOMER")
                .build();

        OpenAccountRequest createReq = new OpenAccountRequest();
        createReq.setAccountType(AccountType.SAVINGS);
        AccountResponse created = accountService.openAccount(createReq, user);

        AccountResponse deposited = accountService.deposit(
                created.getAccountNumber(),
                new BigDecimal("1250.50"),
                user
        );

        assertThat(deposited.getBalance()).isEqualByComparingTo("1250.50");
    }
}
