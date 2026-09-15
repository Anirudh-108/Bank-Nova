package com.banknova.ai.controller;

import com.banknova.ai.dto.ChatRequest;
import com.banknova.ai.dto.ChatResponse;
import com.banknova.ai.service.RagChatService;
import com.banknova.ai.web.ApiResponseSupport;
import com.banknova.common.response.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/ai")
@RequiredArgsConstructor
@Tag(name = "AI Concierge", description = "RAG-powered banking Q&A")
@SecurityRequirement(name = "Bearer Authentication")
public class AiChatController {

    private final RagChatService ragChatService;

    @Operation(
            summary = "Ask the BankNova Concierge",
            description = "Retrieves relevant policy chunks from pgvector and generates a grounded answer via Spring AI."
    )
    @PostMapping("/chat")
    public ResponseEntity<ApiResponse<ChatResponse>> chat(
            @Valid @RequestBody ChatRequest request,
            HttpServletRequest httpRequest
    ) {
        ChatResponse response = ragChatService.chat(request);
        return ApiResponseSupport.ok(response, "AI response generated", httpRequest);
    }
}
