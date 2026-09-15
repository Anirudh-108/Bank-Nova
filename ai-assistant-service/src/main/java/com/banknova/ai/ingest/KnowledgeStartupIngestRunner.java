package com.banknova.ai.ingest;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

@Component
public class KnowledgeStartupIngestRunner implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(KnowledgeStartupIngestRunner.class);

    private final KnowledgeIngestionService knowledgeIngestionService;

    public KnowledgeStartupIngestRunner(KnowledgeIngestionService knowledgeIngestionService) {
        this.knowledgeIngestionService = knowledgeIngestionService;
    }

    @Override
    public void run(ApplicationArguments args) {
        if (!knowledgeIngestionService.isIngestOnStartup()) {
            log.info("Startup knowledge ingest disabled (banknova.ai.rag.ingest-on-startup=false)");
            return;
        }
        try {
            var summary = knowledgeIngestionService.ingestClasspathKnowledge(false);
            log.info(
                    "Startup RAG ingest finished: sources={}, chunks={}",
                    summary.sourcesProcessed(),
                    summary.chunksUpserted()
            );
        } catch (Exception ex) {
            // Allow the service to boot without a key / embedding call so health checks still work;
            // chat endpoints will surface a clear error until credentials + reindex succeed.
            log.warn("Startup knowledge ingest failed: {}", ex.getMessage());
        }
    }
}
