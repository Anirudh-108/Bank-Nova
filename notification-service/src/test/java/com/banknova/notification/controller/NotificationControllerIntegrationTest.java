package com.banknova.notification.controller;

import com.banknova.common.events.TransferLifecycleEvent;
import com.banknova.notification.entity.Notification;
import com.banknova.notification.repository.NotificationRepository;
import com.banknova.notification.service.NotificationService;
import com.banknova.notification.support.TestJwtSupport;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import java.math.BigDecimal;
import java.time.Instant;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class NotificationControllerIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private NotificationRepository notificationRepository;

    @Autowired
    private NotificationService notificationService;

    @BeforeEach
    void setUp() {
        notificationRepository.deleteAll();
    }

    @Test
    void listAndMarkReadNotifications() throws Exception {
        Notification saved = notificationRepository.save(Notification.builder()
                .userId(1L)
                .title("Transfer completed")
                .message("Your transfer completed successfully.")
                .type("TRANSFER")
                .referenceId("xfer-1")
                .read(false)
                .build());

        String token = TestJwtSupport.customerToken(1L, "rahul@example.com");

        mockMvc.perform(get("/api/v1/notifications")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data[0].id").value(saved.getId()))
                .andExpect(jsonPath("$.data[0].read").value(false));

        mockMvc.perform(post("/api/v1/notifications/" + saved.getId() + "/read")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.read").value(true));
    }

    @Test
    void markReadRejectsOtherUsersNotification() throws Exception {
        Notification saved = notificationRepository.save(Notification.builder()
                .userId(2L)
                .title("Other user")
                .message("Not yours")
                .type("TRANSFER")
                .referenceId("xfer-2")
                .read(false)
                .build());

        String token = TestJwtSupport.customerToken(1L, "rahul@example.com");

        mockMvc.perform(post("/api/v1/notifications/" + saved.getId() + "/read")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.success").value(false));
    }

    @Test
    void auditEndpointRequiresAdmin() throws Exception {
        notificationService.handleTransferLifecycle(TransferLifecycleEvent.builder()
                .transferId("xfer-audit-1")
                .fromAccountNumber("BN111111111111")
                .toAccountNumber("BN222222222222")
                .amount(new BigDecimal("100.00"))
                .currency("INR")
                .status("COMPLETED")
                .initiatedByUserId(1L)
                .occurredAt(Instant.now())
                .build());

        String customerToken = TestJwtSupport.customerToken(1L, "rahul@example.com");
        mockMvc.perform(get("/api/v1/audit")
                        .header("Authorization", "Bearer " + customerToken))
                .andExpect(status().isForbidden());

        String adminToken = TestJwtSupport.adminToken(99L, "admin@banknova.com");
        mockMvc.perform(get("/api/v1/audit")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data[0].eventType").value("TRANSFER_COMPLETED"))
                .andExpect(jsonPath("$.data[0].resourceId").value("xfer-audit-1"));
    }
}
