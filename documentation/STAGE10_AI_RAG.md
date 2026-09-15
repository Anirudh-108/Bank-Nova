# Stage 10 — AI Concierge (Spring AI RAG)

Interview-ready guide for BankNova’s Retrieval-Augmented Generation assistant.

## What was built

A dedicated microservice **`ai-assistant-service`** (port **8086**) that:

1. **Ingests** Markdown policy docs from `classpath:knowledge/*.md`
2. **Chunks** text (`TokenTextSplitter`)
3. **Embeds** chunks (`text-embedding-3-small` via Spring AI OpenAI)
4. **Stores** vectors in **PostgreSQL + pgvector**
5. **Retrieves** top‑K similar chunks with metadata filter `visibility == 'PUBLIC'`
6. **Generates** grounded answers with `ChatClient` + `QuestionAnswerAdvisor`
7. **Refuses** when retrieval returns nothing (no hallucinated fees/rates)
8. Returns **citations** (source id, title, excerpt) to the UI

Gateway route: `POST /api/v1/ai/**` → `http://localhost:8086`  
UI: **`/assistant`** (AI Concierge) for any authenticated user.

```
Frontend /assistant
        │ JWT
        ▼
  API Gateway :8080  /api/v1/ai/**
        ▼
  ai-assistant-service :8086
        ├─ KnowledgeIngestionService (ETL)
        ├─ RagChatService (retrieve + generate)
        └─ pgvector (banknova_ai)
```

## Why this design (interview talking points)

| Decision | Rationale |
|----------|-----------|
| Separate `ai-assistant-service` | Isolates LLM cost/latency/secrets; fits microservice boundaries |
| pgvector on Postgres | Reuses platform DB skillset; production-capable for mid-scale RAG |
| Spring AI `ChatClient` + `QuestionAnswerAdvisor` | Idiomatic Spring RAG; portable filter expressions |
| Idempotent ingest + content hash | Safe restarts / reindex without duplicate junk vectors |
| Metadata `visibility=PUBLIC` | Pattern for future tenant / role filtering |
| Refuse when ungrounded | Banking-safe: never invent interest rates or fees |
| Citations in API + UI | Trust / auditability — strong resume differentiator |

## RAG pipeline (end-to-end)

### Ingestion (ETL)

```
Markdown → MarkdownDocumentReader → TokenTextSplitter → EmbeddingModel → PgVectorStore
                     ↓
            document_ingest_log (source_id, content_hash, chunk_count)
```

- Startup runner ingests if `AI_INGEST_ON_STARTUP=true` (default)
- Admin reindex: `POST /api/v1/ai/admin/reindex?force=true` (ADMIN role)
- Prior vectors for a `sourceId` are deleted before re-embed (idempotent)

### Query (online path)

```
User question
  → similaritySearch (topK, threshold, filter)
  → if empty → refuse (grounded=false)
  → else ChatClient + QuestionAnswerAdvisor → answer + citations
```

Tunables (`application.yml` / env):

- `AI_RAG_TOP_K` (default 5)
- `AI_RAG_SIMILARITY_THRESHOLD` (default 0.55)

## Knowledge corpus

| File | Topics |
|------|--------|
| `knowledge/fee-schedule.md` | Fees, ATM, statements |
| `knowledge/account-types.md` | Savings / Current |
| `knowledge/transfer-limits.md` | Limits, saga statuses |
| `knowledge/loan-faq.md` | Loan rate / flow |
| `knowledge/kyc-security.md` | Auth, security tips |

**Important:** Live balances and transfers stay in account/transaction services. RAG covers **policies**, not PII dumps.

## APIs

| Method | Path | Auth | Purpose |
|--------|------|------|---------|
| POST | `/api/v1/ai/chat` | JWT | Ask Concierge |
| POST | `/api/v1/ai/admin/reindex?force=` | ADMIN | Re-embed knowledge |

Chat body:

```json
{ "question": "What are savings fees?", "conversationId": "optional-uuid" }
```

Response `data`:

```json
{
  "answer": "...",
  "conversationId": "...",
  "grounded": true,
  "citations": [{ "sourceId": "fee-schedule", "title": "...", "excerpt": "..." }]
}
```

## Run locally

### 1. Infra (pgvector)

Compose now uses `pgvector/pgvector:pg16` and creates `banknova_ai`.

If you already had an old Postgres volume **without** pgvector / `banknova_ai`:

```powershell
docker compose down -v
docker compose up -d
```

> `-v` wipes DB volumes — only do this on local demo data.

### 2. LLM credentials

See **Where to put env values** below. Minimum: `OPENAI_API_KEY`.

### 3. Start service

```powershell
mvn -pl ai-assistant-service -am package -DskipTests
mvn -pl ai-assistant-service spring-boot:run
```

Gateway must list `ai-url: http://localhost:8086` (already configured).

### 4. UI

Login → **AI Concierge** in the nav → ask a sample question.

## Where to put env values (credentials)

| Secret / config | Where | Notes |
|-----------------|-------|-------|
| **`OPENAI_API_KEY`** | **`ai-assistant-service/.env`** | Copy from `.env.example`. Auto-loaded by `DotEnvBootstrap` (same pattern as Google OAuth). **Never commit `.env`.** |
| `OPENAI_CHAT_MODEL` | same `.env` | Default `gpt-4o-mini` |
| `OPENAI_EMBEDDING_MODEL` | same `.env` | Default `text-embedding-3-small` (1536 dims) |
| `AI_RAG_TOP_K` / `AI_RAG_SIMILARITY_THRESHOLD` | `.env` or OS env | Optional tuning |
| `AI_INGEST_ON_STARTUP` | `.env` | `false` to skip auto-embed on boot |
| `JWT_SECRET` | OS env or `.env` | Must match auth-service if overridden |
| Frontend | no OpenAI key | Browser only talks to gateway with user JWT |

Also supported: set the same keys as **OS environment variables** or IDE run configuration — those win over `.env`.

```powershell
# Example: create the file
copy ai-assistant-service\.env.example ai-assistant-service\.env
# then edit OPENAI_API_KEY=sk-...
```

Get a key from [OpenAI API keys](https://platform.openai.com/api-keys). Embedding + chat calls incur usage cost.

## Package map

```
ai-assistant-service/
  config/     RagConfig, JwtConfig, OpenApiConfig, DotEnvBootstrap
  ingest/     KnowledgeIngestionService, startup runner
  service/    RagChatService, KnowledgeAdminService
  controller/ AiChatController, AiAdminController
  resources/knowledge/*.md
```

## Security & banking practices called out in interviews

1. JWT on all AI routes (service + gateway path)
2. No customer PII in the vector corpus (policy docs only)
3. Grounding / refusal when retrieval miss
4. Citations for transparency
5. Secrets outside git (`.gitignore` includes `.env`)
6. Admin-only reindex endpoint

## Resume / interview one-liners

> Built a Spring AI RAG microservice with pgvector, idempotent document ingestion, metadata-filtered retrieval, grounded refusal, and citation-backed answers inside a JWT-secured banking microservices platform.

> Separated policy RAG from transactional APIs so the LLM never became a backdoor to account data.

## Future upgrades (say this if asked “what next?”)

1. `RetrievalAugmentationAdvisor` + query rewrite / re-rank modules
2. Hybrid search (keyword + vector)
3. Tool calling for live balances (agent + RAG)
4. Evaluation set (faithfulness / retrieval hit-rate)
5. Ollama profile for local/dev without cloud keys
6. Semantic cache in Redis for FAQ duplicates

## Related docs

- `documentation/API_RESPONSE.md` — response envelope
- `ai-assistant-service/.env.example` — credential template
- Root `README.md` — how to run all services
