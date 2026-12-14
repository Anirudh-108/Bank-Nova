# Stage 4 — Transaction Service + Kafka Saga

## What we built

Stage 4 adds **money transfers** as an asynchronous **orchestrated saga** over **Kafka**:

1. **`transaction-service`** on port **8083** — accepts transfers, owns transfer state, orchestrates the saga
2. **`account-service`** listens for debit/credit/compensate commands and publishes results
3. Shared event contracts in **`common-lib`**
4. **Deposit API** on account-service so accounts can be funded before transferring
5. **API Gateway** routes `/api/v1/transactions/**` → transaction-service
6. **`docker-compose.yml`** runs a local Kafka (KRaft) broker on port **9092**

## Saga flow

```
Client
  │ POST /api/v1/transactions/transfer
  ▼
transaction-service
  │ status=DEBIT_PENDING
  │ publish AccountCommand(DEBIT)
  ▼
Kafka: banknova.account.commands
  │
  ▼
account-service
  │ debit source (owner + balance checks)
  │ publish AccountOperationResult
  ▼
Kafka: banknova.account.results
  │
  ▼
transaction-service (TransferSagaOrchestrator)
  │ success → publish CREDIT  (status=CREDIT_PENDING)
  │ failure → status=FAILED
  ▼
account-service credits destination
  │
  ▼
transaction-service
  │ credit success → COMPLETED
  │ credit failure → COMPENSATING → COMPENSATE_DEBIT → COMPENSATED
```

| Status | Meaning |
|--------|---------|
| `DEBIT_PENDING` | Waiting for source debit |
| `CREDIT_PENDING` | Source debited; waiting for destination credit |
| `COMPLETED` | Money moved successfully |
| `FAILED` | Debit failed (e.g. insufficient balance / not owner) |
| `COMPENSATING` | Credit failed; refunding source |
| `COMPENSATED` | Refund applied after credit failure |
| `COMPENSATION_FAILED` | Manual intervention needed |

## APIs

### Transaction service

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/v1/transactions/transfer` | Start transfer (202 Accepted) |
| GET | `/api/v1/transactions/{transferId}` | Poll saga status |
| GET | `/api/v1/transactions` | List my transfers |

### Account service (new)

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/v1/accounts/{accountNumber}/deposit` | Fund an owned active account |

## Prerequisites

1. PostgreSQL databases:

```sql
CREATE DATABASE banknova_transaction;
-- banknova_auth and banknova_account already exist from earlier stages
```

2. Kafka (from project root):

```powershell
docker compose up -d
```

## Run locally

Start Kafka first, then four Spring Boot apps from project root:

```powershell
# Terminal 1 — auth
mvn -pl auth-service -am package -DskipTests
mvn -pl auth-service spring-boot:run

# Terminal 2 — account
mvn -pl account-service -am package -DskipTests
mvn -pl account-service spring-boot:run

# Terminal 3 — transaction
mvn -pl transaction-service -am package -DskipTests
mvn -pl transaction-service spring-boot:run

# Terminal 4 — gateway
mvn -pl api-gateway -am package -DskipTests
mvn -pl api-gateway spring-boot:run
```

## End-to-end happy path

1. Register + login via gateway (`8080`)
2. Open two accounts (or one each for two users)
3. Deposit into the source account
4. `POST /api/v1/transactions/transfer` with from/to/amount
5. Poll `GET /api/v1/transactions/{transferId}` until `COMPLETED`
6. Check balances on both accounts

## Concepts

### Orchestrated saga

The **orchestrator** (transaction-service) owns the workflow steps. Participants (account-service) only execute local transactions and report results. This is easier to reason about than pure choreography for a learning platform.

### Compensating transaction

If credit fails after debit succeeded, the orchestrator issues `COMPENSATE_DEBIT` (refund) so money is not lost in limbo.

### Idempotency

`account-service` stores `(transfer_id, command_type)` in `saga_processed_steps` so Kafka redelivery does not double-debit.

### Optimistic locking

Accounts have a `version` column (`@Version`) to detect concurrent balance updates.

## Files to study

| File | Purpose |
|------|---------|
| `TransferService.java` | Starts transfer + first DEBIT command |
| `TransferSagaOrchestrator.java` | Saga state machine |
| `SagaBalanceService.java` | Debit / credit / compensate rules |
| `AccountCommand` / `AccountOperationResult` | Shared Kafka payloads |
| `docker-compose.yml` | Local Kafka |

## What's NOT in Stage 4 (by design)

- Refresh-token rotation / Redis blacklist
- Exactly-once Kafka semantics beyond idempotent steps
- Outbox pattern / CDC
- Notification emails on COMPLETED (Stage 5)

See `README.md` roadmap for next stages.
