# BankNova Enterprise Banking Platform

Microservices banking backend — **Stages 1–10 complete** (including Spring AI RAG Concierge).

## Architecture

```
Frontend / Swagger
        │
        ▼
  API Gateway :8080
   ├─ auth-service          :8081
   ├─ account-service       :8082
   ├─ transaction-service   :8083  (Kafka saga)
   ├─ notification-service  :8084  (notifications + audit)
   ├─ loan-service          :8085
   └─ ai-assistant-service  :8086  (Spring AI RAG + pgvector)
```

Shared: `common-lib` (ApiResponse, JWT, Kafka events) · PostgreSQL (+ pgvector for AI) · Kafka · Redis (optional)

## Prerequisites

- Java 17+, Maven 3.9+
- PostgreSQL (local or via Docker)
- Kafka for transfers/notifications (Docker recommended)
- Redis optional (in-memory token store by default)

### Databases

```sql
CREATE DATABASE banknova_auth;
CREATE DATABASE banknova_account;
CREATE DATABASE banknova_transaction;
CREATE DATABASE banknova_notification;
CREATE DATABASE banknova_loan;
CREATE DATABASE banknova_ai;
```

### Infra with Docker (optional but recommended)

```powershell
docker compose up -d
```

Starts Postgres **with pgvector** (DB init including `banknova_ai`), Redis, and Kafka.

> If you previously used plain `postgres:16` volumes, recreate once: `docker compose down -v` then `up -d` (wipes local DB data).

## Build & test

```powershell
mvn clean test
```

## Run services (7 terminals, from project root)

Start **Kafka** first if you will test transfers/notifications.

```powershell
# 1 Auth
mvn -pl auth-service -am package -DskipTests
mvn -pl auth-service spring-boot:run

# 2 Account
mvn -pl account-service -am package -DskipTests
mvn -pl account-service spring-boot:run

# 3 Transaction
mvn -pl transaction-service -am package -DskipTests
mvn -pl transaction-service spring-boot:run

# 4 Notification
mvn -pl notification-service -am package -DskipTests
mvn -pl notification-service spring-boot:run

# 5 Loan
mvn -pl loan-service -am package -DskipTests
mvn -pl loan-service spring-boot:run

# 6 AI Concierge (RAG) — requires OPENAI_API_KEY in ai-assistant-service/.env
mvn -pl ai-assistant-service -am package -DskipTests
mvn -pl ai-assistant-service spring-boot:run

# 7 Gateway (last)
mvn -pl api-gateway -am package -DskipTests
mvn -pl api-gateway spring-boot:run
```

**Unified Swagger:** http://localhost:8080/swagger-ui.html  
**Frontend base URL:** `http://localhost:8080`  
**AI Concierge UI:** http://localhost:5173/assistant (after login)

## Core API map (via gateway)

| Area | Paths |
|------|--------|
| Auth | `POST /api/v1/auth/register`, `/login`, `/refresh`, `/logout`, `GET /me` |
| Accounts | `POST/GET /api/v1/accounts`, deposit, balance, freeze |
| Transfers | `POST /api/v1/transactions/transfer`, `GET /{id}`, statements |
| Notifications | `GET /api/v1/notifications`, mark read |
| Audit | `GET /api/v1/audit` (ADMIN) |
| Loans | `POST/GET /api/v1/loans`, approve/reject (ADMIN) |
| AI RAG | `POST /api/v1/ai/chat`, `POST /api/v1/ai/admin/reindex` (ADMIN) |

All responses use `ApiResponse<T>` — see `documentation/API_RESPONSE.md`.

## Google Sign-In (OAuth 2.0)

Guide: **`documentation/GOOGLE_OAUTH.md`**

- Put Google Client ID/Secret in **`auth-service/.env`** (auto-loaded on startup; see `.env.example`)
- SPA button: `POST /api/v1/auth/google` with Google ID token  
- Redirect: `GET /oauth2/authorization/google` (needs `GOOGLE_OAUTH_ENABLED=true`)

## AI Concierge (Spring AI RAG)

Guide: **`documentation/STAGE10_AI_RAG.md`**

- Put **`OPENAI_API_KEY`** in **`ai-assistant-service/.env`** (see `.env.example`)
- Chat: `POST /api/v1/ai/chat` or UI **AI Concierge**
- Knowledge docs live under `ai-assistant-service/src/main/resources/knowledge/`

## Frontend (React)

```bash
cd frontend
npm install
npm run dev
```

App: **http://localhost:5173** (proxies API to gateway `:8080`). Light banking theme (Outfit + `#0B5CAD` / `#003B70`). See `frontend/README.md`.

## Quick happy path

1. Register + login → copy `data.accessToken`
2. Authorize in Swagger
3. Open 2 accounts → deposit into source
4. Transfer → poll until `COMPLETED`
5. Check notifications + statement

## Roadmap

| Stage | Status |
|-------|--------|
| 1 Auth | ✅ |
| 2 Account | ✅ |
| 3 API Gateway | ✅ |
| 4 Transaction + Kafka Saga | ✅ |
| 5 Notification + Audit | ✅ |
| 6 Redis (token store) | ✅ |
| 7 Fraud / Statement / Loan | ✅ |
| 8 Observability (Prometheus) | ✅ |
| 9 Docker infra + CI | ✅ |
| 10 AI Concierge (Spring AI RAG) | ✅ |
| **Frontend** | ✅ (incl. AI Concierge UI) |

Docs: `documentation/STAGE1.md` … `STAGE10_AI_RAG.md`.
