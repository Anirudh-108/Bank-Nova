package com.banknova.ai.service;

import com.banknova.ai.dto.ChatRequest;
import com.banknova.ai.dto.ChatResponse;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.vectorstore.SearchRequest;
import org.springframework.ai.vectorstore.VectorStore;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class RagChatServiceTest {

    @Mock
    private ChatClient chatClient;

    @Mock
    private VectorStore vectorStore;

    private RagChatService ragChatService;

    @BeforeEach
    void setUp() {
        ragChatService = new RagChatService(chatClient, vectorStore, 5, 0.55);
    }

    @Test
    void chat_refusesWhenNoDocumentsRetrieved() {
        when(vectorStore.similaritySearch(any(SearchRequest.class))).thenReturn(List.of());

        ChatRequest request = new ChatRequest();
        request.setQuestion("What is the fee for quantum mortgages?");
        request.setConversationId("conv-1");

        ChatResponse response = ragChatService.chat(request);

        assertFalse(response.isGrounded());
        assertEquals("conv-1", response.getConversationId());
        assertTrue(response.getCitations().isEmpty());
        assertTrue(response.getAnswer().toLowerCase().contains("don't have enough"));
        verify(chatClient, never()).prompt();
    }
}
