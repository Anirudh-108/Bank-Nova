# BankNova Enterprise Banking Platform — Frontend

Modern, responsive React + TypeScript Single Page Application (SPA) for the **BankNova Enterprise Banking Platform**, featuring a clean light enterprise banking theme, Google OAuth 2.0 Sign-In, real-time account and transfer workflows, admin operations, and an integrated **AI Concierge (RAG)** assistant.

---

## Table of Contents

- [Technology Stack](#technology-stack)
- [Features & Routes](#features--routes)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Quick Start](#quick-start)
- [Environment Variables](#environment-variables)
- [Available Scripts](#available-scripts)
- [API Proxy & Backend Integration](#api-proxy--backend-integration)
- [Docker Build](#docker-build)
- [Design System](#design-system)

---

## Technology Stack

| Category | Technology |
| :--- | :--- |
| **Core** | React `18.3`, TypeScript `5.6`, Vite `5.4` |
| **Styling & UI** | Tailwind CSS `3.4`, Radix UI (`@radix-ui/react-label`, `@radix-ui/react-slot`), Lucide Icons, Framer Motion `10` |
| **Routing** | Wouter `3.7` |
| **Data Fetching & State** | TanStack React Query `5`, Axios `1.12` |
| **Authentication** | JWT Bearer Auth + `@react-oauth/google` |
| **Linting & Build** | Oxlint, PostCSS, Autoprefixer, TypeScript Project References (`tsc -b`) |

---

## Features & Routes

| Route | Description |
| :--- | :--- |
| `/` | Enterprise landing page and platform overview |
| `/login` | Email/password authentication and **Sign in with Google** (OAuth 2.0) |
| `/register` | New customer registration |
| `/dashboard` | Customer banking hub — account management, deposits, idempotent fund transfers, statements, notifications, and loan applications |
| `/assistant` | **AI Concierge** powered by Spring AI RAG (`ai-assistant-service`) for banking policies, fees, transfer limits, and loan FAQs |
| `/admin` | Administrator console for loan approvals/rejections and system audit logs |

---

## Project Structure

```text
BankNova Enterprise Banking Platform Frontend/
├── public/                 # Static assets (logo, favicons)
├── src/
│   ├── api/                # Axios client, interceptors, banking API modules & TypeScript types
│   ├── components/         # Reusable UI components and layout primitives
│   ├── pages/              # Route views (Landing, Login, Register, Dashboard, Assistant, Admin)
│   ├── App.tsx             # Application router and providers
│   └── main.tsx            # React entry point
├── .env.example            # Environment variable template
├── Dockerfile              # Production container build
├── index.html              # HTML entry point
├── package.json            # Dependencies and npm scripts
├── tailwind.config.js      # Tailwind CSS theme configuration
└── vite.config.ts          # Vite dev server and API Gateway proxy configuration
```

---

## Prerequisites

- **Node.js 18+** (LTS recommended) and **npm 9+**
- **BankNova Backend** running with `api-gateway` listening on `http://localhost:8080`
- *(Optional)* `ai-assistant-service` (`:8086`) with `OPENAI_API_KEY` configured for `/assistant`
- *(Optional)* Google Cloud OAuth 2.0 Client ID with `http://localhost:5173` added under **Authorized JavaScript origins**

---

## Quick Start

### 1. Configure Environment

```powershell
Copy-Item .env.example .env
```

Update `.env` with your `VITE_GOOGLE_CLIENT_ID` (must match `GOOGLE_CLIENT_ID` in `auth-service/.env`).

### 2. Install Dependencies & Start Dev Server

```powershell
npm install
npm run dev
```

Open **`http://localhost:5173`** in your browser.

---

## Environment Variables

| Variable | Required | Description |
| :--- | :---: | :--- |
| `VITE_GOOGLE_CLIENT_ID` | Optional | Google OAuth 2.0 Client ID for **Sign in with Google** |
| `VITE_MOCK_AUTH` | Optional | Set to `true` to enable UI-only mock login (`demo@banknova.com` / `demo123`). Restart Vite after changing. Dashboard APIs still require the backend. |

---

## Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts the Vite development server at `http://localhost:5173` |
| `npm run build` | Type-checks with `tsc -b` and builds the production bundle into `dist/` |
| `npm run preview` | Serves the production build locally for verification |
| `npm run lint` | Runs `oxlint` across the codebase |

---

## API Proxy & Backend Integration

In development, Vite automatically proxies backend requests to the API Gateway at `http://localhost:8080`:

- `/api` → `http://localhost:8080`
- `/oauth2` → `http://localhost:8080`
- `/login/oauth2` → `http://localhost:8080`

No CORS configuration changes are required for local development when running on `http://localhost:5173`.

---

## Docker Build

```powershell
docker build -t banknova-frontend .
```

---

## Design System

- **Typography:** Outfit
- **Color Palette:**
  - Canvas: `#F4F7FB` (cool off-white)
  - Primary Brand Blue: `#0B5CAD`
  - Enterprise Navy: `#003B70`
  - Soft Accent Tint: `#E8F1FB`
- **Motion:** Subtle Framer Motion transitions, hover shimmer, and fade-in effects.
