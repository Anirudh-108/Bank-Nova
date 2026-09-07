ALTER TABLE accounts ADD COLUMN version BIGINT NOT NULL DEFAULT 0;

CREATE TABLE saga_processed_steps (
    id              BIGSERIAL PRIMARY KEY,
    transfer_id     VARCHAR(36) NOT NULL,
    command_type    VARCHAR(30) NOT NULL,
    processed_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_saga_step UNIQUE (transfer_id, command_type)
);

CREATE INDEX idx_saga_processed_transfer ON saga_processed_steps (transfer_id);
