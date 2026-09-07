# Stage 5 — Notification + Audit

## What we built

1. **`notification-service`** on port **8084** (DB `banknova_notification`)
2. Transfer lifecycle events on Kafka topic `banknova.transfer.events`
3. User notifications + admin audit trail

## APIs

| Method | Path | Who | Description |
|--------|------|-----|-------------|
| GET | `/api/v1/notifications` | User | List my notifications |
| POST | `/api/v1/notifications/{id}/read` | Owner | Mark as read |
| GET | `/api/v1/audit` | Admin | Recent audit events |

## Flow

```
Transfer COMPLETED/FAILED/COMPENSATED
  → transaction-service publishes TransferLifecycleEvent
  → notification-service creates Notification + AuditEvent
```

## Database

```sql
CREATE DATABASE banknova_notification;
```
