# Stage 6 — Redis token store

## What we built

- **TokenStore** abstraction in `auth-service`
- **In-memory** store by default (`banknova.redis.enabled=false`) — works without Docker
- **Redis** store when profile `redis` is active or `BANKNOVA_REDIS_ENABLED=true`
- **Refresh** token rotation: `POST /api/v1/auth/refresh`
- **Logout** blacklists access token JTI + revokes refresh: `POST /api/v1/auth/logout`

## Local (no Redis)

Default config already uses in-memory store. No changes needed.

## With Redis

```powershell
docker compose up -d redis
mvn -pl auth-service spring-boot:run -Dspring-boot.run.profiles=redis
```

## APIs

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/v1/auth/refresh` | Public | New access+refresh pair |
| POST | `/api/v1/auth/logout` | JWT | Revoke session |
