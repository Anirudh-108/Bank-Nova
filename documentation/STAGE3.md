# Stage 3 — API Gateway

## What we built

Stage 3 adds a **single entry point** for all BankNova APIs using **Spring Cloud Gateway**:

1. **`api-gateway`** on port **8080**
2. Routes traffic to auth-service (8081) and account-service (8082)
3. **JWT validation at the edge** for protected routes (same `ApiResponse` error envelope)
4. Public routes pass through without a token

## Architecture

```
Client  →  API Gateway (:8080)  →  auth-service (:8081)
                               →  account-service (:8082)
```

| Route pattern | Downstream |
|---------------|------------|
| `/api/v1/auth/**` | auth-service |
| `/api/v1/accounts/**` | account-service |

## Public vs protected routes

| Route | Auth required at gateway? |
|-------|---------------------------|
| `POST /api/v1/auth/register` | No |
| `POST /api/v1/auth/login` | No |
| `GET /actuator/**` | No |
| All other `/api/v1/**` | Yes — valid JWT access token |

Downstream services **still validate JWT** (defence in depth).

## Run locally

Start all three services (three terminals, from project root):

```powershell
# Terminal 1
mvn -pl auth-service -am package -DskipTests
mvn -pl auth-service spring-boot:run

# Terminal 2
mvn -pl account-service -am package -DskipTests
mvn -pl account-service spring-boot:run

# Terminal 3
mvn -pl api-gateway -am package -DskipTests
mvn -pl api-gateway spring-boot:run
```

## URLs

| URL | Purpose |
|-----|---------|
| http://localhost:8080/actuator/health | Gateway health |
| http://localhost:8080/actuator/gateway/routes | View configured routes |
| http://localhost:8080/swagger-ui.html | **Unified Swagger UI** (all services) |
| http://localhost:8080/api/v1/auth/login | Login via gateway |
| http://localhost:8080/api/v1/accounts | Accounts via gateway |

Per-service Swagger (still available for direct debugging):

| Service | Swagger UI |
|---------|------------|
| Auth | http://localhost:8081/swagger-ui.html |
| Account | http://localhost:8082/swagger-ui.html |

## Example via gateway

Open **http://localhost:8080/swagger-ui.html** and use the service dropdown (Auth Service / Account Service).

Select **API Gateway** as the server in each spec when using "Try it out".

```http
POST http://localhost:8080/api/v1/auth/login
Content-Type: application/json

{
  "email": "rahul@example.com",
  "password": "Password@123"
}
```

Then use `data.accessToken` against:

```http
GET http://localhost:8080/api/v1/accounts
Authorization: Bearer <accessToken>
```

## Files to study

| File | Purpose |
|------|---------|
| `application.yml` | Route definitions + service URLs |
| `JwtAuthenticationGatewayFilter.java` | Edge JWT validation |
| `JwtConfig.java` | Shared `JwtTokenValidator` bean |

## What's NOT in Stage 3 (by design)

- Service discovery (Eureka/Consul) — hardcoded URLs for learning
- Rate limiting / Redis

See `README.md` roadmap for next stages.
