ALTER TABLE transfers
    ADD COLUMN idempotency_key VARCHAR(100);

CREATE UNIQUE INDEX uq_transfers_user_idempotency_key
    ON transfers (initiated_by_user_id, idempotency_key)
    WHERE idempotency_key IS NOT NULL;
