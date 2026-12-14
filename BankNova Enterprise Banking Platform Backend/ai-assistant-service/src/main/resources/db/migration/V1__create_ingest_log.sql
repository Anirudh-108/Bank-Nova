CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE document_ingest_log (
    id              BIGSERIAL PRIMARY KEY,
    source_id       VARCHAR(128) NOT NULL UNIQUE,
    title           VARCHAR(256) NOT NULL,
    content_hash    VARCHAR(64)  NOT NULL,
    chunk_count     INTEGER      NOT NULL,
    ingested_at     TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_document_ingest_log_source_id ON document_ingest_log (source_id);
