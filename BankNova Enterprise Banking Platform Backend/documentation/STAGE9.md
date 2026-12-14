# Stage 9 — Docker infra + CI

## docker-compose.yml

Starts platform **infrastructure** only (apps still run with Maven locally):

| Service | Port |
|---------|------|
| PostgreSQL 16 | 5432 |
| Redis 7 | 6379 |
| Kafka 3.9 (KRaft) | 9092 |

```powershell
docker compose up -d
```

Init script creates: `banknova_auth`, `banknova_account`, `banknova_transaction`, `banknova_notification`, `banknova_loan`, `banknova_ai`.

Postgres image is **`pgvector/pgvector:pg16`** (required for Stage 10 RAG).

If you already run PostgreSQL on the host, skip the compose Postgres service or change the host port mapping to avoid conflicts.

## CI

`.github/workflows/ci.yml` runs `mvn clean test` on push/PR (Java 17).

## Frontend-ready note

All domain APIs are available through the API Gateway on port **8080**. Use `http://localhost:8080` as the frontend base URL and authorize with JWT from `/api/v1/auth/login`.
