package com.banknova.ai.service;

import com.banknova.ai.dto.ChatRequest;
import com.banknova.ai.dto.ChatResponse;
import com.banknova.ai.exception.BusinessException;
import com.banknova.common.response.ApiErrorCodes;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.client.advisor.vectorstore.QuestionAnswerAdvisor;
import org.springframework.ai.document.Document;
import org.springframework.ai.vectorstore.SearchRequest;
import org.springframework.ai.vectorstore.VectorStore;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
public class RagChatService {

    private static final Logger log = LoggerFactory.getLogger(RagChatService.class);

    private final ChatClient chatClient;
    private final VectorStore vectorStore;
    private final int topK;
    private final double similarityThreshold;

    public RagChatService(
            ChatClient chatClient,
            VectorStore vectorStore,
            @Value("${banknova.ai.rag.top-k:5}") int topK,
            @Value("${banknova.ai.rag.similarity-threshold:0.55}") double similarityThreshold
    ) {
        this.chatClient = chatClient;
        this.vectorStore = vectorStore;
        this.topK = topK;
        this.similarityThreshold = similarityThreshold;
    }

    public ChatResponse chat(ChatRequest request) {
        String conversationId = (request.getConversationId() == null || request.getConversationId().isBlank())
                ? UUID.randomUUID().toString()
                : request.getConversationId().trim();
        String question = request.getQuestion().trim();

        List<Document> retrieved;
        try {
            retrieved = vectorStore.similaritySearch(
                    SearchRequest.builder()
                            .query(question)
                            .topK(topK)
                            .similarityThreshold(similarityThreshold)
                            .filterExpression("visibility == 'PUBLIC'")
                            .build()
            );
        } catch (Exception ex) {
            log.error("Vector retrieval failed", ex);
            throw new BusinessException(
                    "Knowledge retrieval failed. Ensure pgvector is available and documents are ingested.",
                    HttpStatus.SERVICE_UNAVAILABLE,
                    ApiErrorCodes.INTERNAL_ERROR
            );
        }

        boolean grounded = retrieved != null && !retrieved.isEmpty();
        List<ChatResponse.Citation> citations = toCitations(retrieved);

        if (!grounded) {
            return ChatResponse.builder()
                    .answer("I don't have enough BankNova knowledge to answer that safely. "
                            + "Try asking about fees, account types, transfer limits, loans, or security — "
                            + "or contact BankNova support.")
                    .conversationId(conversationId)
                    .grounded(false)
                    .citations(List.of())
                    .build();
        }

        try {
            String answer = chatClient.prompt()
                    .user(question)
                    .advisors(advisor -> advisor
                            .param(QuestionAnswerAdvisor.FILTER_EXPRESSION, "visibility == 'PUBLIC'"))
                    .call()
                    .content();

            return ChatResponse.builder()
                    .answer(answer == null ? "" : answer.trim())
                    .conversationId(conversationId)
                    .grounded(true)
                    .citations(citations)
                    .build();
        } catch (Exception ex) {
            log.error("LLM generation failed", ex);
            throw new BusinessException(
                    "AI generation failed. Check AZURE_OPENAI_ENDPOINT and AZURE_OPENAI_API_KEY in ai-assistant-service/.env",
                    HttpStatus.BAD_GATEWAY,
                    ApiErrorCodes.INTERNAL_ERROR
            );
        }
    }

    private List<ChatResponse.Citation> toCitations(List<Document> documents) {
        if (documents == null || documents.isEmpty()) {
            return List.of();
        }
        Map<String, ChatResponse.Citation> unique = new LinkedHashMap<>();
        for (Document document : documents) {
            Map<String, Object> metadata = document.getMetadata();
            String sourceId = String.valueOf(metadata.getOrDefault("sourceId", "unknown"));
            if (unique.containsKey(sourceId)) {
                continue;
            }
            String title = String.valueOf(metadata.getOrDefault("title", sourceId));
            String text = document.getText() == null ? "" : document.getText().trim();
            String excerpt = text.length() > 220 ? text.substring(0, 217) + "..." : text;
            unique.put(sourceId, ChatResponse.Citation.builder()
                    .sourceId(sourceId)
                    .title(title)
                    .excerpt(excerpt)
                    .build());
        }
        return new ArrayList<>(unique.values());
    }
}
