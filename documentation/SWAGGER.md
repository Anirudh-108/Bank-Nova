# Swagger / OpenAPI — BankNova Platform Standard

Every BankNova microservice uses **SpringDoc OpenAPI** for interactive API documentation.

## Why SpringDoc (not springfox)?

| Tool | Status |
|------|--------|
| **springfox** | Deprecated — does not support Spring Boot 3 / Jakarta EE |
| **SpringDoc OpenAPI** | Active, supports Spring Boot 3.x, generates OpenAPI 3.1 |

**OpenAPI** is the industry-standard API specification (formerly Swagger spec). **Swagger UI** is the interactive browser UI to try APIs.

## URLs (per service)

When a service runs on port `808X`:

| URL | Purpose |
|-----|---------|
| `http://localhost:808X/swagger-ui.html` | Interactive Swagger UI |
| `http://localhost:808X/v3/api-docs` | Raw OpenAPI JSON |
| `http://localhost:808X/v3/api-docs.yaml` | Raw OpenAPI YAML |

### Auth Service (Stage 1)

- Swagger UI: **http://localhost:8081/swagger-ui.html**
- OpenAPI JSON: **http://localhost:8081/v3/api-docs**

### Account Service (Stage 2)

- Swagger UI: **http://localhost:8082/swagger-ui.html**
- OpenAPI JSON: **http://localhost:8082/v3/api-docs**

### API Gateway — Unified Swagger (Stage 3+)

- **Swagger UI:** **http://localhost:8080/swagger-ui.html**
- Merges Auth + Account + Transaction OpenAPI specs into **one unified API list**
- Aggregated spec: **http://localhost:8080/v3/api-docs/aggregated**
- Requires **auth (8081)**, **account (8082)**, and **transaction (8083)** to be running
- Use **API Gateway** as the server when testing via gateway Swagger

### Transaction Service (Stage 4)

- Swagger UI: **http://localhost:8083/swagger-ui.html**
- OpenAPI JSON: **http://localhost:8083/v3/api-docs**


## How to test JWT-protected APIs in Swagger UI

1. Open Swagger UI
2. Call `POST /api/v1/auth/login` with valid credentials
3. Copy the `accessToken` from **`data.accessToken`** in the response
4. Click **Authorize** (lock icon, top right)
5. Paste the token (without `Bearer` prefix)
6. Call protected endpoints like `GET /api/v1/auth/me`

## Adding Swagger to a new service (checklist)

When we add `account-service`, `transaction-service`, etc.:

### 1. Parent POM (already done)

Version is managed in root `pom.xml`:

```xml
<springdoc.version>2.8.9</springdoc.version>
```

### 2. Service `pom.xml`

```xml
<dependency>
    <groupId>org.springdoc</groupId>
    <artifactId>springdoc-openapi-starter-webmvc-ui</artifactId>
</dependency>
```

### 3. `OpenApiConfig.java`

Copy from `auth-service` and update title/description/port.

### 4. `SecurityConfig.java` — permit Swagger paths

```java
.requestMatchers(
    "/swagger-ui.html",
    "/swagger-ui/**",
    "/v3/api-docs/**"
).permitAll()
```

### 5. `application.yml`

```yaml
springdoc:
  api-docs:
    path: /v3/api-docs
  swagger-ui:
    path: /swagger-ui.html
    operations-sorter: method
    tags-sorter: alpha
```

### 6. Controller annotations

Use these on every REST controller:

```java
@Tag(name = "Accounts", description = "...")
@Operation(summary = "...", description = "...")
@ApiResponses({ @ApiResponse(responseCode = "200", ...) })
@SecurityRequirement(name = "Bearer Authentication")  // for protected endpoints
```

### 7. DTO annotations

```java
@Schema(description = "...", example = "...")
```

## Production note

In production, Swagger UI is typically **disabled** or protected behind admin auth:

```yaml
springdoc:
  swagger-ui:
    enabled: false   # production profile
```

We will configure this when we add environment profiles in a later stage.

## Future: API Gateway aggregation

Implemented at **http://localhost:8080/swagger-ui.html**. The gateway merges service specs at `/v3/api-docs/aggregated`.

Individual service specs are also proxied for debugging:

| Spec URL | Source |
|----------|--------|
| `/v3/api-docs/auth-service` | auth-service |
| `/v3/api-docs/account-service` | account-service |
| `/v3/api-docs/transaction-service` | transaction-service |

When new services are added, extend `OpenApiAggregationService` to fetch and merge the new spec.
