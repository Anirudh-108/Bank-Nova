package com.banknova.transaction;

import com.banknova.common.security.AuthenticatedUser;
import com.banknova.transaction.dto.TransferRequest;
import com.banknova.transaction.dto.TransferResponse;
import com.banknova.transaction.entity.TransferStatus;
import com.banknova.transaction.service.TransferService;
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
class TransferPostgresContainerIntegrationTest {

    @Container
    @ServiceConnection
    static PostgreSQLContainer<?> postgres = new PostgreSQLContainer<>("postgres:16-alpine");

    @Autowired
    private TransferService transferService;

    @Test
    void flywayMigrationsAndIdempotencyWorkAgainstRealPostgres() {
        AuthenticatedUser user = AuthenticatedUser.builder()
                .userId(99L)
                .email("tc@banknova.com")
                .role("CUSTOMER")
                .build();

        TransferRequest request = new TransferRequest();
        request.setFromAccountNumber("BN100000000001");
        request.setToAccountNumber("BN100000000002");
        request.setAmount(new BigDecimal("500.00"));

        TransferResponse first = transferService.initiateTransfer(request, user, "pg-idem-001");
        TransferResponse second = transferService.initiateTransfer(request, user, "pg-idem-001");

        assertThat(first.getStatus()).isEqualTo(TransferStatus.DEBIT_PENDING);
        assertThat(second.getTransferId()).isEqualTo(first.getTransferId());
    }
}
