CREATE TABLE transfers (
    id                  BIGSERIAL PRIMARY KEY,
    transfer_id         VARCHAR(36) NOT NULL UNIQUE,
    from_account_number VARCHAR(20) NOT NULL,
    to_account_number   VARCHAR(20) NOT NULL,
    amount              NUMERIC(19, 2) NOT NULL,
    currency            VARCHAR(3) NOT NULL DEFAULT 'INR',
    status              VARCHAR(30) NOT NULL,
    initiated_by_user_id BIGINT NOT NULL,
    failure_reason      VARCHAR(500),
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_transfers_initiated_by ON transfers (initiated_by_user_id);
CREATE INDEX idx_transfers_status ON transfers (status);
CREATE INDEX idx_transfers_from_account ON transfers (from_account_number);
CREATE INDEX idx_transfers_to_account ON transfers (to_account_number);
