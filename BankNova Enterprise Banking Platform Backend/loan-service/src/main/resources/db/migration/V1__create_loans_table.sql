CREATE TABLE loans (
    id              BIGSERIAL PRIMARY KEY,
    loan_id         VARCHAR(36) NOT NULL UNIQUE,
    user_id         BIGINT NOT NULL,
    amount          NUMERIC(19, 2) NOT NULL,
    tenure_months   INT NOT NULL,
    interest_rate   NUMERIC(5, 2) NOT NULL,
    purpose         VARCHAR(200) NOT NULL,
    status          VARCHAR(20) NOT NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_loans_user_id ON loans (user_id);
CREATE INDEX idx_loans_status ON loans (status);
