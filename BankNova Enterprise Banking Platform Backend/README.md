# BankNova Enterprise Banking Platform — Backend

Enterprise-grade, event-driven microservices banking backend built with **Java 17**, **Spring Boot 3.4**, **Spring Cloud Gateway**, **Apache Kafka**, **PostgreSQL (`pgvector`)**, **Redis**, and **Spring AI (RAG)**.

---

## Table of Contents

- [Architecture](#architecture)
- [Technology Stack](#technology-stack)
- [Microservices & Ports](#microservices--ports)
- [Repository Structure](#repository-structure)
- [Key Engineering Highlights](#key-engineering-highlights)
- [Prerequisites](#prerequisites)
- [Quick Start](#quick-start)
- [Environment Configuration](#environment-configuration)
- [API Reference (via API Gateway)](#api-reference-via-api-gateway)
- [Testing & Code Coverage](#testing--code-coverage)
- [Observability & Resilience](#observability--resilience)
- [Documentation](#documentation)

---

## Architecture

```mermaid
flowchart TB
    Client["React Frontend (:5173) / Swagger UI"] --> GW["API Gateway (:8080)<br/>JWT Auth · Resilience4j CB · Redis Rate Limiter · OTel Tracing"]

    GW --> Auth["auth-service (:8081)<br/>JWT · Google OAuth 2.0 · Redis Tokens"]
    GW --> Account["account-service (:8082)<br/>@Version Optimistic Locking · Flyway"]
    GW --> Tx["transaction-service (:8083)<br/>Idempotency-Key · Saga Orchestrator"]
    GW --> Notif["notification-service (:8084)<br/>Notifications · Audit Log"]
    GW --> Loan["loan-service (:8085)<br/>Loan Origination & Approval"]
    GW --> AI["ai-assistant-service (:8086)<br/>Spring AI RAG · pgvector"]

    Auth --> PG[(PostgreSQL 16 + pgvector)]
    Account --> PG
    Tx --> PG
    Notif --> PG
    Loan --> PG
    AI --> PG

    Auth --> Redis[(Redis 7)]
    GW --> Redis

    Tx <--> Kafka[[Apache Kafka + DLT]]
    Account <--> Kafka
    Kafka --> Notif
```

---

## Technology Stack

| Category | Technology |
| :--- | :--- |
| **Language & Runtime** | Java 17, Maven 3.9+ |
| **Frameworks** | Spring Boot `3.4.13`, Spring Cloud `2024.0.1`, Spring AI `1.0.0` |
| **API Gateway & Security** | Spring Cloud Gateway, Spring Security, JJWT `0.12.6`, Google OAuth 2.0 |
| **Messaging & Eventing** | Apache Kafka (Saga Orchestration, Dead Letter Topics `.DLT`) |
| **Databases & Caching** | PostgreSQL 16 (`pgvector`), Flyway Migrations, Redis 7 |
| **Resilience & Observability** | Resilience4j Circuit Breakers, Spring Boot Actuator, Prometheus, Micrometer Tracing / OpenTelemetry |
| **API Documentation** | SpringDoc OpenAPI `2.8.9` (Unified Swagger UI) |
| **Testing & Quality** | JUnit 5, H2, Testcontainers (PostgreSQL), JaCoCo `0.8.12`, GitHub Actions CI |

---

## Microservices & Ports

| Module | Port | Database | Responsibility |
| :--- | :---: | :--- | :--- |
| `api-gateway` | `8080` | — | Unified entry point, JWT validation, Redis IP rate limiting, Resilience4j circuit breakers, Swagger aggregation |
| `auth-service` | `8081` | `banknova_auth` | User registration, login, JWT access/refresh tokens, Redis token store, Google OAuth 2.0 |
| `account-service` | `8082` | `banknova_account` | Account lifecycle, deposits, balance inquiries, account freeze, `@Version` optimistic locking, Kafka command handler |
| `transaction-service` | `8083` | `banknova_transaction` | Idempotent fund transfers (`Idempotency-Key`), compensating Kafka Saga orchestrator, fraud checks, statements |
| `notification-service` | `8084` | `banknova_notification` | Real-time user notifications and immutable admin audit logs via Kafka events |
| `loan-service` | `8085` | `banknova_loan` | Loan applications, EMI/terms, and admin approval/rejection workflows |
| `ai-assistant-service` | `8086` | `banknova_ai` | Spring AI RAG Concierge backed by `pgvector` embeddings and banking knowledge base |
| `common-lib` | — | — | Shared `ApiResponse<T>` envelope, JWT utilities, and Kafka event contracts |

---

## Repository Structure

```text
BankNova Enterprise Banking Platform Backend/
├── api-gateway/             # Spring Cloud Gateway, rate limiting, circuit breakers, OpenAPI aggregation
├── auth-service/            # Authentication, JWT, Google OAuth 2.0, Redis token store
├── account-service/         # Accounts, balances, optimistic locking, Saga command consumer
├── transaction-service/     # Transfers, Idempotency-Key, Saga orchestrator, fraud checks, statements
├── notification-service/    # Event-driven notifications and audit logging
├── loan-service/            # Loan origination and admin approval workflow
├── ai-assistant-service/    # Spring AI RAG Concierge + pgvector knowledge ingestion
├── common-lib/              # Shared DTOs, ApiResponse<T>, security & Kafka event models
├── docker/                  # Postgres init scripts (databases + pgvector extension)
├── documentation/           # Architecture, API response spec, OAuth guide, and Stage 1–10 docs
├── docker-compose.yml       # Local infra (Postgres, Redis, Kafka) & full-stack profile
├── Dockerfile               # Multi-stage Maven build for microservices
└── pom.xml                  # Parent Maven aggregator POM
```

---

## Key Engineering Highlights

- **Orchestrated Compensating Saga:** Transfers follow `DEBIT_PENDING` → `CREDIT_PENDING` → `COMPLETED` (or `COMPENSATING` → `COMPENSATED` on failure) over Apache Kafka, protected by `Idempotency-Key` deduplication and `@Version` optimistic locking.
- **Kafka Reliability:** `DefaultErrorHandler` with `FixedBackOff` retries and Dead Letter Topics (`.DLT`) across consumers.
- **Gateway Resilience:** Resilience4j circuit breakers, timeouts, `/fallback/{service}` handlers, and Redis-backed IP rate limiting.
- **Strict Schema Management:** Flyway migrations with `spring.jpa.hibernate.ddl-auto=validate` across all services.
- **AI Concierge (RAG):** Spring AI 1.0 retrieval-augmented generation over banking policies stored in `ai-assistant-service/src/main/resources/knowledge/` and indexed in PostgreSQL `pgvector`.

---

## Prerequisites

- **Java 17+** and **Maven 3.9+**
- **Docker & Docker Compose** (recommended for PostgreSQL + `pgvector`, Redis, and Kafka)
- *(Optional)* **OpenAI API Key** for `ai-assistant-service` RAG chat
- *(Optional)* **Google OAuth 2.0 Client ID/Secret** for Google Sign-In

---

## Quick Start

### 1. Configure Environment

```powershell
Copy-Item .env.example .env
# Set a strong Base64-encoded JWT_SECRET in .env
```

### 2. Start Infrastructure (or Full Stack) with Docker Compose

```powershell
# Infrastructure only (PostgreSQL + pgvector, Redis, Kafka) for local IDE development:
docker compose up -d

# Full stack (Infrastructure + all 7 Spring Boot microservices):
docker compose --profile full up -d --build
```

> **Note:** If you previously used a plain `postgres:16` volume without `pgvector`, recreate the volume once with `docker compose down -v && docker compose up -d`.

### 3. Run Services Locally (Optional — without `--profile full`)

Build the shared library and run each service in its own terminal (start `api-gateway` last):

```powershell
mvn -pl auth-service -am spring-boot:run
mvn -pl account-service -am spring-boot:run
mvn -pl transaction-service -am spring-boot:run
mvn -pl notification-service -am spring-boot:run
mvn -pl loan-service -am spring-boot:run
mvn -pl ai-assistant-service -am spring-boot:run
mvn -pl api-gateway -am spring-boot:run
```

- **Unified Swagger UI:** `http://localhost:8080/swagger-ui.html`
- **API Gateway Base URL:** `http://localhost:8080`

---

## Environment Configuration

| Location | Variable | Purpose |
| :--- | :--- | :--- |
| `.env` | `JWT_SECRET` | Base64-encoded HMAC secret shared across all services |
| `auth-service/.env` | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Google OAuth 2.0 Sign-In (see `auth-service/.env.example`) |
| `ai-assistant-service/.env` | `OPENAI_API_KEY` | OpenAI API key for Spring AI RAG embeddings & chat (see `ai-assistant-service/.env.example`) |

---

## API Reference (via API Gateway)

All endpoints return a standardized `ApiResponse<T>` envelope (see `documentation/API_RESPONSE.md`).

| Domain | Endpoints |
| :--- | :--- |
| **Auth** | `POST /api/v1/auth/register`, `/login`, `/refresh`, `/logout`, `/google`, `GET /api/v1/auth/me` |
| **Accounts** | `POST /api/v1/accounts`, `GET /api/v1/accounts`, deposit, balance, freeze |
| **Transactions** | `POST /api/v1/transactions/transfer` (`Idempotency-Key`), `GET /api/v1/transactions/{id}`, statements |
| **Notifications** | `GET /api/v1/notifications`, mark as read |
| **Audit** | `GET /api/v1/audit` (`ADMIN`) |
| **Loans** | `POST /api/v1/loans`, `GET /api/v1/loans`, approve/reject (`ADMIN`) |
| **AI Concierge** | `POST /api/v1/ai/chat`, `POST /api/v1/ai/admin/reindex` (`ADMIN`) |

---

## Testing & Code Coverage

```powershell
# Run full unit & integration test suite with JaCoCo coverage reports
mvn -B clean test
```

- Fast unit and web tests use H2.
- PostgreSQL integration tests use **Testcontainers**.
- JaCoCo reports are generated under each module's `target/site/jacoco/`.

---

## Observability & Resilience

- **Health & Metrics:** Exposed via Spring Boot Actuator (`/actuator/health`, `/actuator/prometheus`).
- **Distributed Tracing:** Micrometer Tracing + OpenTelemetry (`traceId` / `spanId` propagation across Gateway and downstream services).
- **Fault Tolerance:** Resilience4j circuit breakers and fallback routes configured in `api-gateway`.

---

## Documentation

Detailed stage-by-stage design and setup guides are available in the [`documentation/`](./documentation/) directory:

- `documentation/API_RESPONSE.md` — Standardized API response & error format
- `documentation/GOOGLE_OAUTH.md` — Google OAuth 2.0 setup guide
- `documentation/STAGE1.md` through `documentation/STAGE10_AI_RAG.md` — Full architecture and implementation walkthroughs
