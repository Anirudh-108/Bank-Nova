# BankNova Enterprise Banking Platform

An enterprise microservices banking platform built with **Java 17**, **Spring Boot 3.4**, **Spring Cloud Gateway**, **Apache Kafka**, **PostgreSQL (+ pgvector)**, **Redis**, **Spring AI (RAG)**, and **React (Vite + TypeScript)**.

## Architecture

```mermaid
flowchart TB
    Client["React Frontend (:5173) / Swagger UI"] --> GW["API Gateway (:8080)<br/>JWT Auth · Resilience4j CB · Redis Rate Limiter · OTel Tracing"]

    GW --> Auth["auth-service (:8081)<br/>JWT · Google OAuth 2.0 · Redis Tokens"]
    GW --> Account["account-service (:8082)<br/>@Version Optimistic Locking · Flyway"]
    GW --> Tx["transaction-service (:8083)<br/>Idempotency-Key · Saga Orchestrator"]
    GW --> Notif["notification-service (:8084)<br/>Notifications · Audit Log"]
    GW --> Loan["loan-service (:8085)<br/>Loan Workflow"]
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

## Transfer Saga Flow (Idempotent + Compensating)

```mermaid
sequenceDiagram
    participant C as Client
    participant GW as API Gateway
    participant TX as transaction-service
    participant K as Kafka (+ .DLT)
    participant ACC as account-service
    participant N as notification-service

    C->>GW: POST /api/v1/transactions/transfer (Idempotency-Key)
    GW->>TX: Forward (Rate Limited + Circuit Breaker)
    TX->>TX: Check Idempotency-Key & save DEBIT_PENDING
    TX-->>C: 202 Accepted (transferId)
    TX->>K: AccountCommand(DEBIT)
    K->>ACC: Consume DEBIT
    ACC->>K: AccountOperationResult(DEBIT, success)
    K->>TX: Update CREDIT_PENDING & publish AccountCommand(CREDIT)
    K->>ACC: Consume CREDIT
    alt Credit succeeds
        ACC->>K: AccountOperationResult(CREDIT, success)
        K->>TX: Mark COMPLETED & publish TransferLifecycleEvent
        K->>N: Create notification + audit entry
    else Credit fails
        ACC->>K: AccountOperationResult(CREDIT, failure)
        K->>TX: Mark COMPENSATING & publish AccountCommand(COMPENSATE_DEBIT)
        K->>ACC: Refund source account & publish result
        K->>TX: Mark COMPENSATED & publish TransferLifecycleEvent
    end
```

## Key Engineering Highlights

- **Microservices & Resilience:** Spring Cloud Gateway with Resilience4j Circuit Breakers, `/fallback/{service}` handlers, timeouts, and Redis-backed IP rate limiting.
- **Distributed Transactions:** Orchestrated Kafka Saga with compensating transactions, `@Version` optimistic locking on accounts, and `Idempotency-Key` deduplication on transfers.
- **Kafka Reliability:** Configured `DefaultErrorHandler` with `FixedBackOff` retries and Dead Letter Topics (`.DLT`) across all Kafka consumers.
- **Database & Testing:** Flyway schema migrations with `ddl-auto: validate` across all services, JaCoCo test coverage reporting, H2 fast tests, and PostgreSQL **Testcontainers** integration tests.
- **Observability:** Prometheus metrics via Spring Boot Actuator and distributed tracing via Micrometer Tracing + OpenTelemetry (`traceId`/`spanId` propagation).
- **AI Concierge:** Spring AI 1.0 RAG pipeline backed by PostgreSQL `pgvector`.

## Quick Start

### 1. Configure Environment
```powershell
cd "BankNova Enterprise Banking Platform Backend"
Copy-Item .env.example .env
# Set a strong base64 JWT_SECRET in .env
```

### 2. Run Full Stack with Docker Compose
```powershell
# Infra only (Postgres + pgvector, Redis, Kafka) for local IDE development:
docker compose up -d

# Full stack (Infra + all 7 Spring Boot microservices):
docker compose --profile full up -d --build
```

### 3. Run Tests & Coverage
```powershell
mvn -B clean test
```

### 4. Run Frontend
```powershell
cd "..\BankNova Enterprise Banking Platform Frontend"
npm install
npm run dev
```

- **Frontend:** http://localhost:5173
- **Unified Swagger UI:** http://localhost:8080/swagger-ui.html
