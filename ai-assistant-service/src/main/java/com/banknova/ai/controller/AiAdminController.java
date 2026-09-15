package com.banknova.ai.controller;

import com.banknova.ai.dto.ReindexResponse;
import com.banknova.ai.service.KnowledgeAdminService;
import com.banknova.ai.web.ApiResponseSupport;
import com.banknova.common.response.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/ai/admin")
@RequiredArgsConstructor
@Tag(name = "AI Admin", description = "Knowledge base administration")
@SecurityRequirement(name = "Bearer Authentication")
public class AiAdminController {

    private final KnowledgeAdminService knowledgeAdminService;

    @Operation(
            summary = "Reindex knowledge documents",
            description = "Re-reads classpath Markdown under /knowledge, chunks, embeds, and upserts into pgvector. Admin only."
    )
    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/reindex")
    public ResponseEntity<ApiResponse<ReindexResponse>> reindex(
            @RequestParam(defaultValue = "false") boolean force,
            HttpServletRequest httpRequest
    ) {
        ReindexResponse response = knowledgeAdminService.reindex(force);
        return ApiResponseSupport.ok(response, "Knowledge reindex completed", httpRequest);
    }
}
