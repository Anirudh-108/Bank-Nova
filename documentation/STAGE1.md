# Stage 1 — Auth Service

## What we built

Stage 1 establishes the **foundation** of the platform:

1. **Parent Maven project** (`pom.xml`) — central version management
2. **auth-service** — registration, login, JWT, PostgreSQL persistence

## Concepts (brief)

### Maven multi-module

The root `pom.xml` is the **parent**. Child modules like `auth-service` inherit Java version, Spring Boot version, and shared dependency versions.

**Why:** In microservices, you often keep related services in one repo (monorepo) with consistent tooling.

### Layered architecture

```
Controller  →  Service  →  Repository  →  Database
   (HTTP)      (rules)     (JPA/SQL)
```

- **Controller** — accepts HTTP requests, validates input (`@Valid`)
- **Service** — business logic (duplicate email check, login flow)
- **Repository** — Spring Data JPA interface for DB queries
- **Entity** — maps to `users` table

### Spring Security + JWT

- **BCrypt** — one-way password hashing (never store plain passwords)
- **JWT** — signed token returned after login; client sends `Authorization: Bearer <token>` on later requests
- **Stateless sessions** — no server-side HTTP session; good for microservices scaling
- **JwtAuthenticationFilter** — runs before controllers, validates token, sets security context

### JPA / Hibernate

`spring.jpa.hibernate.ddl-auto: update` creates/updates tables from entities in dev. Production will use **Flyway/Liquibase** migrations (Stage 2+).

### Actuator

`/actuator/health` exposes service health — first step toward observability (Prometheus/Grafana in later stages).

### Swagger / OpenAPI (SpringDoc)

- **What:** Auto-generated interactive API docs from your controllers
- **Why:** Industry standard for documenting REST APIs; lets you test endpoints in the browser
- **How:** SpringDoc scans `@RestController` classes and generates OpenAPI 3.1 spec
- **JWT in Swagger:** Click **Authorize**, paste token from `/login`, then call protected APIs

See `documentation/SWAGGER.md` for the convention used across all future services.

## Files to study

| File | Purpose |
|------|---------|
| `AuthController.java` | REST endpoints |
| `AuthService.java` | Register + login logic |
| `SecurityConfig.java` | Which URLs are public vs protected |
| `JwtService.java` | Token creation and validation |
| `User.java` | Database entity |
| `GlobalExceptionHandler.java` | Consistent API error responses |
| `OpenApiConfig.java` | Swagger metadata + JWT security scheme |

## What's NOT in Stage 1 (by design)

- API Gateway
- Kafka / events
- Refresh token API / Redis blacklist
- Password reset / MFA
- Flyway migrations

These come in later stages so each concept can be learned and tested separately.
