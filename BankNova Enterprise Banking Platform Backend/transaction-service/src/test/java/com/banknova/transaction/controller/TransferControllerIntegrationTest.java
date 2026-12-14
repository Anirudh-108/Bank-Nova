package com.banknova.transaction.controller;

import com.banknova.transaction.dto.TransferRequest;
import com.banknova.transaction.support.TestJwtSupport;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import java.math.BigDecimal;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class TransferControllerIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void initiateAndListTransfers() throws Exception {
        String token = TestJwtSupport.customerToken(1L, "rahul@example.com");

        TransferRequest request = new TransferRequest();
        request.setFromAccountNumber("BN111111111111");
        request.setToAccountNumber("BN222222222222");
        request.setAmount(new BigDecimal("100.00"));

        String response = mockMvc.perform(post("/api/v1/transactions/transfer")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isAccepted())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.transferId").exists())
                .andExpect(jsonPath("$.data.status").value("DEBIT_PENDING"))
                .andReturn()
                .getResponse()
                .getContentAsString();

        String transferId = objectMapper.readTree(response).get("data").get("transferId").asText();

        mockMvc.perform(get("/api/v1/transactions/" + transferId)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.transferId").value(transferId));

        mockMvc.perform(get("/api/v1/transactions")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].transferId").value(transferId));
    }

    @Test
    void rejectSameAccountTransfer() throws Exception {
        String token = TestJwtSupport.customerToken(1L, "rahul@example.com");

        TransferRequest request = new TransferRequest();
        request.setFromAccountNumber("BN111111111111");
        request.setToAccountNumber("BN111111111111");
        request.setAmount(new BigDecimal("50.00"));

        mockMvc.perform(post("/api/v1/transactions/transfer")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false));
    }

    @Test
    void idempotencyKeyReturnsExistingTransferOnRetry() throws Exception {
        String token = TestJwtSupport.customerToken(2L, "idempotent@example.com");

        TransferRequest request = new TransferRequest();
        request.setFromAccountNumber("BN333333333333");
        request.setToAccountNumber("BN444444444444");
        request.setAmount(new BigDecimal("250.00"));

        String firstResponse = mockMvc.perform(post("/api/v1/transactions/transfer")
                        .header("Authorization", "Bearer " + token)
                        .header("Idempotency-Key", "idem-key-12345")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isAccepted())
                .andExpect(jsonPath("$.data.transferId").exists())
                .andReturn()
                .getResponse()
                .getContentAsString();

        String firstTransferId = objectMapper.readTree(firstResponse).get("data").get("transferId").asText();

        mockMvc.perform(post("/api/v1/transactions/transfer")
                        .header("Authorization", "Bearer " + token)
                        .header("Idempotency-Key", "idem-key-12345")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isAccepted())
                .andExpect(jsonPath("$.data.transferId").value(firstTransferId));
    }
}
