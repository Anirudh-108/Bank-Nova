# API Response Standard — BankNova Platform

Every BankNova REST API returns responses in a **consistent envelope** so clients, mobile apps, and API gateways can handle success and failure uniformly.

Shared classes live in **`common-lib`** (`com.banknova.common.response`).

## Success response

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "accessToken": "eyJhbG...",
    "refreshToken": "eyJhbG...",
    "tokenType": "Bearer",
    "expiresIn": 900
  },
  "timestamp": "2026-08-19T16:30:00.123Z",
  "path": "/api/v1/auth/login"
}
```

| Field | Type | Description |
|-------|------|-------------|
| `success` | boolean | Always `true` for 2xx responses |
| `message` | string | Human-readable outcome |
| `data` | object \| array \| null | Payload (tokens, user profile, account list, etc.) |
| `timestamp` | ISO-8601 | Server time when response was generated |
| `path` | string | Request path |

## Error response

```json
{
  "success": false,
  "message": "Validation failed",
  "error": {
    "code": "VALIDATION_FAILED",
    "status": 400,
    "fieldErrors": {
      "email": "must be a well-formed email address"
    }
  },
  "timestamp": "2026-08-19T16:30:00.123Z",
  "path": "/api/v1/auth/register"
}
```

| Field | Type | Description |
|-------|------|-------------|
| `success` | boolean | Always `false` for error responses |
| `message` | string | Summary error message |
| `error.code` | string | Machine-readable code (see below) |
| `error.status` | number | HTTP status code |
| `error.fieldErrors` | object | Field → message map for validation errors |

### Standard error codes (`ApiErrorCodes`)

| Code | HTTP | When |
|------|------|------|
| `VALIDATION_FAILED` | 400 | Bean validation / `@Valid` failures |
| `UNAUTHORIZED` | 401 | Missing/invalid credentials or JWT |
| `FORBIDDEN` | 403 | Authenticated but not allowed / account locked |
| `NOT_FOUND` | 404 | Resource not found |
| `CONFLICT` | 409 | Duplicate email, insufficient balance, etc. |
| `INTERNAL_ERROR` | 500 | Unexpected server error |

## Implementation checklist (every new service)

1. Add `common-lib` dependency in service `pom.xml`.
2. Return `ResponseEntity<ApiResponse<T>>` from controllers — never raw DTOs.
3. Use `ApiResponseSupport.ok(...)` / `ApiResponseSupport.created(...)` or `ApiResponse.success(...)`.
4. Handle errors in `@RestControllerAdvice` returning `ApiResponse<Void>` via `ApiResponse.error(...)`.
5. Wire `SecurityErrorResponseHandler` (or equivalent) so Spring Security 401/403 use the same envelope.
6. Put business payloads in `data`; keep `message` short and user-facing.
7. Document endpoints in Swagger with `ApiResponse` as the response schema.

## Auth service examples

### Register (201)

```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "email": "rahul@example.com",
    "fullName": "Rahul Sharma"
  },
  "timestamp": "...",
  "path": "/api/v1/auth/register"
}
```

### Login (200)

JWT tokens are inside `data`:

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "accessToken": "...",
    "refreshToken": "...",
    "tokenType": "Bearer",
    "expiresIn": 900
  }
}
```

### Swagger JWT testing

Copy `data.accessToken` (not the root) when authorizing in Swagger UI.

## Do not

- Return naked DTOs from controllers (`AuthResponse`, `Map`, etc.).
- Use different error JSON shapes per endpoint.
- Put HTTP status only in the body without matching the response status code.
