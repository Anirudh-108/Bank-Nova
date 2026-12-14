# BankNova Frontend

React + Vite SPA with a light enterprise banking theme (Outfit, standard blue `#0B5CAD`, premium navy `#003B70`).

## Run

1. Start API Gateway on `http://localhost:8080` (and dependent services).
2. Copy `.env.example` → `.env` and set `VITE_GOOGLE_CLIENT_ID` (same value as `auth-service` `GOOGLE_CLIENT_ID`).
3. In Google Cloud Console, add authorized JavaScript origin: `http://localhost:5173`
4. Optional UI-only login: set `VITE_MOCK_AUTH=true` in `frontend/.env` (demo@banknova.com / demo123). Restart Vite after changing it. Dashboard APIs still need the backend.
5. Install & start:

```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173**

Vite proxies `/api`, `/oauth2`, and `/login/oauth2` → `http://localhost:8080`.

## Features

| Route | Description |
|-------|-------------|
| `/` | Landing |
| `/login` | Email/password + Sign in with Google |
| `/register` | Local registration |
| `/dashboard` | Accounts, deposit, transfer, notifications, loans |
| `/assistant` | AI Concierge (Spring AI RAG — fees, loans, policies) |
| `/admin` | Admin loans + audit |

Requires `ai-assistant-service` on `:8086` (via gateway) and `OPENAI_API_KEY` in `ai-assistant-service/.env`. See `documentation/STAGE10_AI_RAG.md`.

## Theme reference

Light banking UI: Outfit font, cool off-white canvas (`#F4F7FB`), white cards, brand blue `#0B5CAD`, premium navy `#003B70`, soft blue tint `#E8F1FB`. Hover shimmer, fade-in, and float effects are preserved.
