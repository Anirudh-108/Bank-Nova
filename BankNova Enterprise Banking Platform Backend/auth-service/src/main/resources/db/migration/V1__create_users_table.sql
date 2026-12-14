CREATE TABLE users (
    id          BIGSERIAL PRIMARY KEY,
    name        VARCHAR(255) NOT NULL,
    email       VARCHAR(255) NOT NULL UNIQUE,
    mobile      VARCHAR(15) UNIQUE,
    password    VARCHAR(255),
    role        VARCHAR(20) NOT NULL,
    status      VARCHAR(20) NOT NULL,
    provider    VARCHAR(20) NOT NULL DEFAULT 'LOCAL',
    google_sub  VARCHAR(64) UNIQUE,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_users_email ON users (email);
CREATE INDEX idx_users_google_sub ON users (google_sub);
