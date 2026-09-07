package com.banknova.account.controller;

import com.banknova.account.dto.OpenAccountRequest;
import com.banknova.account.entity.AccountType;
import com.banknova.account.support.TestJwtSupport;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AccountControllerIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void openListBalanceAndCloseAccount() throws Exception {
        String token = TestJwtSupport.customerToken(1L, "rahul@example.com");

        OpenAccountRequest openRequest = new OpenAccountRequest();
        openRequest.setAccountType(AccountType.SAVINGS);

        String openResponse = mockMvc.perform(post("/api/v1/accounts")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(openRequest)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.accountNumber").exists())
                .andExpect(jsonPath("$.data.balance").value(0))
                .andExpect(jsonPath("$.data.status").value("ACTIVE"))
                .andReturn()
                .getResponse()
                .getContentAsString();

        String accountNumber = objectMapper.readTree(openResponse).get("data").get("accountNumber").asText();

        mockMvc.perform(get("/api/v1/accounts")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data[0].accountNumber").value(accountNumber));

        mockMvc.perform(get("/api/v1/accounts/" + accountNumber + "/balance")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.balance").value(0))
                .andExpect(jsonPath("$.data.currency").value("INR"));

        mockMvc.perform(post("/api/v1/accounts/" + accountNumber + "/close")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("CLOSED"));
    }

    @Test
    void adminCanFreezeAndUnfreezeAccount() throws Exception {
        String customerToken = TestJwtSupport.customerToken(2L, "customer@example.com");
        String adminToken = TestJwtSupport.adminToken(99L, "admin@banknova.com");

        OpenAccountRequest openRequest = new OpenAccountRequest();
        openRequest.setAccountType(AccountType.CURRENT);

        String openResponse = mockMvc.perform(post("/api/v1/accounts")
                        .header("Authorization", "Bearer " + customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(openRequest)))
                .andExpect(status().isCreated())
                .andReturn()
                .getResponse()
                .getContentAsString();

        String accountNumber = objectMapper.readTree(openResponse).get("data").get("accountNumber").asText();

        mockMvc.perform(post("/api/v1/accounts/" + accountNumber + "/freeze")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("FROZEN"));

        mockMvc.perform(post("/api/v1/accounts/" + accountNumber + "/unfreeze")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("ACTIVE"));
    }

    @Test
    void customerCannotFreezeAccount() throws Exception {
        String token = TestJwtSupport.customerToken(3L, "user3@example.com");

        OpenAccountRequest openRequest = new OpenAccountRequest();
        openRequest.setAccountType(AccountType.SAVINGS);

        String openResponse = mockMvc.perform(post("/api/v1/accounts")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(openRequest)))
                .andExpect(status().isCreated())
                .andReturn()
                .getResponse()
                .getContentAsString();

        String accountNumber = objectMapper.readTree(openResponse).get("data").get("accountNumber").asText();

        mockMvc.perform(post("/api/v1/accounts/" + accountNumber + "/freeze")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.success").value(false));
    }
}
