# Stage 8 — Observability

## What we built

Every service exposes Micrometer **Prometheus** metrics via Actuator:

| Endpoint | Purpose |
|----------|---------|
| `/actuator/health` | Liveness/readiness |
| `/actuator/prometheus` | Prometheus scrape target |
| `/actuator/metrics` | Named metrics |

Gateway also exposes `/actuator/gateway`.

## Example scrape config

```yaml
scrape_configs:
  - job_name: banknova
    metrics_path: /actuator/prometheus
    static_configs:
      - targets:
          - host.docker.internal:8080
          - host.docker.internal:8081
          - host.docker.internal:8082
          - host.docker.internal:8083
          - host.docker.internal:8084
          - host.docker.internal:8085
```

Grafana/Prometheus dashboards can be added later; the instrumentation is ready for frontend ops screens and SRE tooling.
