package com.banknova.ai.service;

import com.banknova.ai.dto.ReindexResponse;
import com.banknova.ai.ingest.KnowledgeIngestionService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class KnowledgeAdminService {

    private final KnowledgeIngestionService knowledgeIngestionService;

    public ReindexResponse reindex(boolean force) {
        var summary = knowledgeIngestionService.ingestClasspathKnowledge(force);
        return ReindexResponse.builder()
                .sourcesProcessed(summary.sourcesProcessed())
                .chunksUpserted(summary.chunksUpserted())
                .message(force
                        ? "Forced reindex of classpath knowledge documents completed"
                        : "Idempotent reindex of classpath knowledge documents completed")
                .build();
    }
}
