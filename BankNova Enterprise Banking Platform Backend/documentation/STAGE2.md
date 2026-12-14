# Stage 2 — Account Service

## What we built

Stage 2 adds **core banking account management** as a separate microservice:

1. **`account-service`** on port **8082**
2. **PostgreSQL database** `banknova_account` with **Flyway** migrations
3. **JWT validation** using shared `common-lib` (same token from auth-service login)
4. **Standard API envelope** (`ApiResponse<T>`) on every endpoint

## Account capabilities

| API | Method | Who | Description |
|-----|--------|-----|-------------|
| `/api/v1/accounts` | POST | Customer | Open Savings or Current account |
| `/api/v1/accounts` | GET | Customer | List own accounts |
| `/api/v1/accounts/{accountNumber}` | GET | Owner / Admin | Account details |
| `/api/v1/accounts/{accountNumber}/balance` | GET | Owner / Admin | View balance |
| `/api/v1/accounts/{accountNumber}/close` | POST | Owner | Close account (balance must be 0) |
| `/api/v1/accounts/{accountNumber}/freeze` | POST | Admin | Freeze account |
| `/api/v1/accounts/{accountNumber}/unfreeze` | POST | Admin | Unfreeze account |

## Database setup

Create the database once in pgAdmin or psql:

```sql
CREATE DATABASE banknova_account;
```

Flyway creates the `accounts` table on startup (`V1__create_accounts_table.sql`).

## Run locally

From project root:

```powershell
mvn -pl account-service -am spring-boot:run
```

**Swagger UI:** http://localhost:8082/swagger-ui.html

**Health:** http://localhost:8082/actuator/health

## How JWT works across services

1. Login on **auth-service** (8081) → copy `data.accessToken`
2. Call **account-service** (8082) with `Authorization: Bearer <token>`

JWT now includes `userId` and `role` claims so account-service knows the owner without calling auth-service on every request.

Shared classes: `common-lib` → `AuthenticatedUser`, `JwtTokenValidator`, `JwtClaimNames`.

## Files to study

| File | Purpose |
|------|---------|
| `AccountController.java` | REST endpoints |
| `AccountService.java` | Business rules (close, freeze, access control) |
| `SecurityConfig.java` | JWT-only security |
| `V1__create_accounts_table.sql` | Flyway schema |
| `GlobalExceptionHandler.java` | Standard error envelope |

## What's NOT in Stage 2 (by design)

- Money transfers / transactions (Stage 4)
- API Gateway routing (Stage 3)
- Kafka events
- Redis caching

See `README.md` roadmap for next stages.
