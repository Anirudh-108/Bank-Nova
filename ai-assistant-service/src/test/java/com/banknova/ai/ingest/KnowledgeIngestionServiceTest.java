package com.banknova.ai.ingest;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

class KnowledgeIngestionServiceTest {

    @Test
    void extractTitle_readsFirstMarkdownHeading() {
        String md = "Intro\n\n# BankNova Fee Schedule\n\nBody";
        assertEquals("BankNova Fee Schedule", KnowledgeIngestionService.extractTitle(md, "fallback"));
    }

    @Test
    void extractTitle_fallsBackWhenNoHeading() {
        assertEquals("fee-schedule", KnowledgeIngestionService.extractTitle("no heading here", "fee-schedule"));
    }

    @Test
    void sha256_isStable() {
        String hash = KnowledgeIngestionService.sha256("hello");
        assertEquals(64, hash.length());
        assertEquals(hash, KnowledgeIngestionService.sha256("hello"));
        assertTrue(!hash.equals(KnowledgeIngestionService.sha256("hello!")));
    }
}
