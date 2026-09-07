# BankNova Enterprise Banking Platform

Microservices banking backend — **Stages 1–9 complete**. Ready for frontend development against the API Gateway.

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
   └─ loan-service          :8085
```

Shared: `common-lib` (ApiResponse, JWT, Kafka events) · PostgreSQL · Kafka · Redis (optional)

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
```

### Infra with Docker (optional but recommended)

```powershell
docker compose up -d
```

Starts Postgres (with DB init), Redis, and Kafka.

## Build & test

```powershell
mvn clean test
```

## Run services (6 terminals, from project root)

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

# 6 Gateway (last)
mvn -pl api-gateway -am package -DskipTests
mvn -pl api-gateway spring-boot:run
```

**Unified Swagger:** http://localhost:8080/swagger-ui.html  
**Frontend base URL:** `http://localhost:8080`

## Core API map (via gateway)

| Area | Paths |
|------|--------|
| Auth | `POST /api/v1/auth/register`, `/login`, `/refresh`, `/logout`, `GET /me` |
| Accounts | `POST/GET /api/v1/accounts`, deposit, balance, freeze |
| Transfers | `POST /api/v1/transactions/transfer`, `GET /{id}`, statements |
| Notifications | `GET /api/v1/notifications`, mark read |
| Audit | `GET /api/v1/audit` (ADMIN) |
| Loans | `POST/GET /api/v1/loans`, approve/reject (ADMIN) |

All responses use `ApiResponse<T>` — see `documentation/API_RESPONSE.md`.

## Google Sign-In (OAuth 2.0)

Guide: **`documentation/GOOGLE_OAUTH.md`**

- Put Google Client ID/Secret in **`auth-service/.env`** (auto-loaded on startup; see `.env.example`)
- SPA button: `POST /api/v1/auth/google` with Google ID token  
- Redirect: `GET /oauth2/authorization/google` (needs `GOOGLE_OAUTH_ENABLED=true`)

## Frontend (React)

```bash
cd frontend
npm install
npm run dev
```

App: **http://localhost:5173** (proxies API to gateway `:8080`). Theme matches FinGenie (Outfit + `#FF5A48`). See `frontend/README.md`.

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
| **Frontend** | **Next** |

Docs: `documentation/STAGE1.md` … `STAGE9.md`.
