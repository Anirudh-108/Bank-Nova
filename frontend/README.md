# BankNova Frontend

React + Vite SPA matching the FinGenie visual language (black canvas, Outfit, coral `#FF5A48`).

## Run

1. Start API Gateway on `http://localhost:8080` (and dependent services).
2. Copy `.env.example` → `.env` and set `VITE_GOOGLE_CLIENT_ID` (same value as `auth-service` `GOOGLE_CLIENT_ID`).
3. In Google Cloud Console, add authorized JavaScript origin: `http://localhost:5173`
4. Install & start:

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

## Theme reference

Ported from FinGenie: Outfit font, dark default, zinc surfaces, brand coral `#FF5A48`, accents `#486CFF` / `#92FE9E` / `#FE92E5`.
