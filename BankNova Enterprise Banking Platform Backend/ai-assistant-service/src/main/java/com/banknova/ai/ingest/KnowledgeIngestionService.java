package com.banknova.ai.ingest;

import com.banknova.ai.entity.DocumentIngestLog;
import com.banknova.ai.repository.DocumentIngestLogRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.ai.document.Document;
import org.springframework.ai.reader.markdown.MarkdownDocumentReader;
import org.springframework.ai.reader.markdown.config.MarkdownDocumentReaderConfig;
import org.springframework.ai.transformer.splitter.TokenTextSplitter;
import org.springframework.ai.vectorstore.VectorStore;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.support.PathMatchingResourcePatternResolver;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.Instant;
import java.util.HexFormat;
import java.util.List;
import java.util.Locale;

@Service
public class KnowledgeIngestionService {

    private static final Logger log = LoggerFactory.getLogger(KnowledgeIngestionService.class);
    private static final String KNOWLEDGE_PATTERN = "classpath:knowledge/*.md";

    private final VectorStore vectorStore;
    private final DocumentIngestLogRepository ingestLogRepository;
    private final JdbcTemplate jdbcTemplate;
    private final TokenTextSplitter textSplitter = new TokenTextSplitter();

    @Value("${banknova.ai.rag.ingest-on-startup:true}")
    private boolean ingestOnStartup;

    public KnowledgeIngestionService(
            VectorStore vectorStore,
            DocumentIngestLogRepository ingestLogRepository,
            JdbcTemplate jdbcTemplate
    ) {
        this.vectorStore = vectorStore;
        this.ingestLogRepository = ingestLogRepository;
        this.jdbcTemplate = jdbcTemplate;
    }

    public boolean isIngestOnStartup() {
        return ingestOnStartup;
    }

    @Transactional
    public IngestSummary ingestClasspathKnowledge(boolean force) {
        Resource[] resources;
        try {
            resources = new PathMatchingResourcePatternResolver().getResources(KNOWLEDGE_PATTERN);
        } catch (IOException ex) {
            throw new IllegalStateException("Failed to scan knowledge resources", ex);
        }

        int sourcesProcessed = 0;
        int chunksUpserted = 0;

        for (Resource resource : resources) {
            if (!resource.isReadable()) {
                continue;
            }
            try {
                int chunks = ingestResource(resource, force);
                if (chunks > 0) {
                    sourcesProcessed++;
                    chunksUpserted += chunks;
                }
            } catch (IOException ex) {
                throw new IllegalStateException("Failed to ingest " + resource.getFilename(), ex);
            }
        }

        log.info("Knowledge ingest complete: sources={}, chunks={}", sourcesProcessed, chunksUpserted);
        return new IngestSummary(sourcesProcessed, chunksUpserted);
    }

    private int ingestResource(Resource resource, boolean force) throws IOException {
        String filename = resource.getFilename() == null ? "unknown.md" : resource.getFilename();
        String sourceId = filename.replace(".md", "").toLowerCase(Locale.ROOT);
        String raw = resource.getContentAsString(StandardCharsets.UTF_8);
        String contentHash = sha256(raw);
        String title = extractTitle(raw, sourceId);

        var existing = ingestLogRepository.findBySourceId(sourceId);
        if (!force && existing.isPresent() && contentHash.equals(existing.get().getContentHash())) {
            log.debug("Skipping unchanged source {}", sourceId);
            return 0;
        }

        deleteVectorsBySourceId(sourceId);

        MarkdownDocumentReaderConfig config = MarkdownDocumentReaderConfig.builder()
                .withHorizontalRuleCreateDocument(true)
                .withIncludeCodeBlock(false)
                .withIncludeBlockquote(true)
                .withAdditionalMetadata("sourceId", sourceId)
                .withAdditionalMetadata("title", title)
                .withAdditionalMetadata("visibility", "PUBLIC")
                .withAdditionalMetadata("docType", "policy")
                .build();

        List<Document> documents = new MarkdownDocumentReader(resource, config).get();
        List<Document> chunks = textSplitter.apply(documents);
        for (Document chunk : chunks) {
            chunk.getMetadata().putIfAbsent("sourceId", sourceId);
            chunk.getMetadata().putIfAbsent("title", title);
            chunk.getMetadata().putIfAbsent("visibility", "PUBLIC");
        }

        if (!chunks.isEmpty()) {
            vectorStore.add(chunks);
        }

        DocumentIngestLog logEntry = existing.orElseGet(() -> DocumentIngestLog.builder().sourceId(sourceId).build());
        logEntry.setTitle(title);
        logEntry.setContentHash(contentHash);
        logEntry.setChunkCount(chunks.size());
        logEntry.setIngestedAt(Instant.now());
        ingestLogRepository.save(logEntry);

        log.info("Ingested source={} title='{}' chunks={}", sourceId, title, chunks.size());
        return chunks.size();
    }

    private void deleteVectorsBySourceId(String sourceId) {
        // Spring AI pgvector stores metadata as JSON; wipe prior chunks for idempotent re-ingest.
        try {
            int deleted = jdbcTemplate.update(
                    "DELETE FROM vector_store WHERE metadata->>'sourceId' = ?",
                    sourceId
            );
            if (deleted > 0) {
                log.info("Removed {} existing vectors for sourceId={}", deleted, sourceId);
            }
        } catch (Exception ex) {
            // Table may not exist on first boot before Spring AI initializes schema.
            log.debug("vector_store delete skipped for {}: {}", sourceId, ex.getMessage());
        }
    }

    static String extractTitle(String markdown, String fallback) {
        for (String line : markdown.split("\\R")) {
            String trimmed = line.trim();
            if (trimmed.startsWith("# ")) {
                return trimmed.substring(2).trim();
            }
        }
        return fallback;
    }

    static String sha256(String content) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(content.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(hash);
        } catch (NoSuchAlgorithmException ex) {
            throw new IllegalStateException("SHA-256 not available", ex);
        }
    }

    public record IngestSummary(int sourcesProcessed, int chunksUpserted) {
    }
}
