package com.banknova.ai.config;

import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.client.advisor.vectorstore.QuestionAnswerAdvisor;
import org.springframework.ai.vectorstore.SearchRequest;
import org.springframework.ai.vectorstore.VectorStore;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class RagConfig {

    public static final String SYSTEM_PROMPT = """
            You are BankNova Concierge, a helpful banking assistant for the BankNova platform.

            Rules (must follow):
            1. Answer ONLY using the provided retrieved context about BankNova products and policies.
            2. If the context is missing, incomplete, or unrelated, say you do not have enough information
               and suggest contacting BankNova support. Do NOT invent fees, interest rates, limits, or eligibility.
            3. Be concise, clear, and professional. Prefer bullet points for lists of fees or limits.
            4. Never ask for or repeat passwords, OTPs, full card numbers, or CVV.
            5. When useful, mention that answers are based on BankNova knowledge documents.
            """;

    @Bean
    ChatClient chatClient(
            ChatClient.Builder builder,
            VectorStore vectorStore,
            @Value("${banknova.ai.rag.top-k:5}") int topK,
            @Value("${banknova.ai.rag.similarity-threshold:0.55}") double similarityThreshold
    ) {
        QuestionAnswerAdvisor qaAdvisor = QuestionAnswerAdvisor.builder(vectorStore)
                .searchRequest(SearchRequest.builder()
                        .topK(topK)
                        .similarityThreshold(similarityThreshold)
                        .build())
                .build();

        return builder
                .defaultSystem(SYSTEM_PROMPT)
                .defaultAdvisors(qaAdvisor)
                .build();
    }
}
