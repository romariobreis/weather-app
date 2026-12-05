<div align="center">

# Weather App

**Full-stack personal weather dashboard — clutter-free, bilingual, and built around your favorite locations.**

![Next.js](https://img.shields.io/badge/Next.js-15-000000?style=flat-square&logo=next.js)
![NestJS](https://img.shields.io/badge/NestJS-11-E0234E?style=flat-square&logo=nestjs)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=flat-square&logo=typescript)
![Prisma](https://img.shields.io/badge/Prisma-6-2D3748?style=flat-square&logo=prisma)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?style=flat-square&logo=postgresql&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Tests](https://img.shields.io/badge/Integration_Tests-65%20passing-10B981?style=flat-square&logo=jest)

[Overview](#overview) •
[Screenshots](#screenshots) •
[Business Rules](#business-rules) •
[Use Cases](#use-cases) •
[Architecture](#architecture) •
[Tech Stack](#tech-stack) •
[Getting Started](#getting-started)

</div>

---

## Overview

**Weather App** is a full-stack web application built as a `pnpm` monorepo with **Next.js (App Router)** on the frontend and **NestJS + Prisma + PostgreSQL** on the backend, structured around **Clean Architecture, DDD, and SOLID** principles.

Unlike ad-heavy weather portals that reset context on every visit, Weather App delivers an authenticated personal dashboard centered on each **User**'s ordered **FavoriteLocation** list—automatically loading their chosen primary location upon sign-in, with a 5-day 3-hour **Forecast** (OpenWeatherMap), one-click browser geolocation, deduplicated **SearchEntry** history, and persisted display preferences (`°C`/`°F`, `PT-BR`/`EN`, and dark/light theme).

---

## Screenshots

### Landing Page (`/`)
Product showcase featuring an interactive weather preview (switchable sample **FavoriteLocation** tabs, `°C`/`°F` toggle, and 3-hour **Forecast** strip), cookie-persisted `PT-BR`/`EN` language switcher, and direct entry to Login/Register.

![Landing Page](docs/screenshots/landing.png)

### Register (`/register`) and Login (`/login`)
Authentication with real-time strong password validation, show/hide password toggle, **Google OAuth**, explicit session duration control (*Keep me signed in*: 15 min vs. 24h), and password recovery.

| Register (`/register`) | Login (`/login`) |
| :---: | :---: |
| ![Register](docs/screenshots/register.png) | ![Login](docs/screenshots/login.png) |

### Weather Dashboard (`/dashboard`)
**CurrentWeather** with destination local time, detailed meteorological telemetry, 5-day **Forecast** with 3-hour interval breakdown, geocoding autocomplete search with `/` shortcut, browser geolocation, reorderable **FavoriteLocation** list with **Undo** toast, and recent **SearchEntry** rail.

![Dashboard](docs/screenshots/dashboard.png)

---

## Business Rules

All business rules live inside `domain/` and `application/` (decoupled from NestJS and Prisma), adhering to the ubiquitous language defined in [`GLOSSARY.md`](GLOSSARY.md):

### Authentication & Sessions
- **Strong password policy (`StrongPassword`)**: Every registered or reset password must contain **at least 8 characters**, **1 uppercase letter**, **1 number**, and **1 special character**—validated dynamically in the UI and strictly enforced on the backend.
- **Absolute session duration (`15 min` vs. `24h`)**:
  - When **"Keep me signed in"** is **unchecked**: issues only a 15-minute `HttpOnly` JWT `access_token` cookie (no `RefreshSession`); any prior `refresh_token` cookie is cleared and revoked.
  - When **"Keep me signed in"** is **checked**: creates a `RefreshSession` with an absolute **24-hour** expiration in an `HttpOnly` cookie, refreshing 15-minute access tokens only up to the 24-hour cap (never extending indefinitely).
  - When a session expires, `/dashboard` automatically redirects to `/login?reason=session_expired` without requiring a manual page reload.
- **Google OAuth with automatic account linking**: Respects the "Keep me signed in" checkbox state (15 min or 24h). If a verified Google email matches an existing email/password **User**, the Google identity is automatically linked to that same **User**.
- **Password recovery**: Generates a cryptographically random single-use token stored as a **hash** in PostgreSQL with a **1-hour** TTL (`POST /api/auth/forgot-password` always returns a generic `200 OK` without leaking account existence). Completing a reset revokes all active `RefreshSession` records for that **User** and also allows Google-only users to set a password.
- **Strict input validation across every endpoint**: Global NestJS `ValidationPipe` configured with `whitelist: true`, `forbidNonWhitelisted: true`, and `transform: true` rejects malformed emails, weak passwords, out-of-range coordinates, invalid enums, and unknown fields with `400 Bad Request`.

### Weather, Favorites, History & Preferences
- **`Location` identity**: Each **Location** is uniquely identified by coordinates `(latKey, lonKey)` rounded to **2 decimal places** (≈ 1 km), preventing duplicates and ensuring client-supplied query labels never overwrite shared resolved records.
- **OpenWeatherMap proxy & backend cache**: All calls to OpenWeatherMap free **2.5 APIs** (`/weather`, `/forecast`) and **Geocoding 1.0** (`/direct`, `/reverse`) are proxied through the backend with an in-memory cache keyed by `(latKey, lonKey, lang)`—**10 minutes** for **CurrentWeather** and **30 minutes** for **Forecast**.
- **Favorite Locations (`FavoriteLocation`)**: Capped at **20 favorites** per **User**, stored in a user-defined order (`position`). Position `0` (**Primary**) loads automatically whenever the **User** opens `/dashboard`.
- **Search History (`SearchEntry`)**: Automatically records **only explicit autocomplete searches** (`source=search`). Browser geolocation lookups (`source=geolocation`) and favorite clicks (`source=favorite`) never pollute search history. Re-searching an existing **Location** updates its `searchedAt` timestamp (no duplicates), returning the **10 most recent** entries.
- **User preferences**: Temperature unit (`°C` default / `°F`), interface language (`PT-BR` default / `EN`, updating both UI copy and OpenWeatherMap weather descriptions), and color theme (`Dark` default / `Light`) persisted in PostgreSQL and synced across sessions.

---

## Use Cases

| Domain | Use Cases (`apps/api/src/application/use-cases/`) |
| --- | --- |
| **Authentication** | `RegisterUserUseCase`, `LoginUserUseCase`, `RefreshSessionUseCase`, `LogoutUserUseCase`, `GetCurrentUserUseCase`, `StartGoogleOAuthUseCase`, `GoogleOAuthLoginUseCase`, `RequestPasswordResetUseCase`, `ResetPasswordUseCase` |
| **Weather & Geocoding** | `SearchLocationsUseCase`, `GetWeatherForLocationUseCase` |
| **Favorite Locations** | `ListFavoriteLocationsUseCase`, `AddFavoriteLocationUseCase`, `RemoveFavoriteLocationUseCase`, `ReorderFavoriteLocationsUseCase` |
| **Search History** | `RecordSearchEntryUseCase`, `ListSearchHistoryUseCase`, `DeleteSearchEntryUseCase`, `ClearSearchHistoryUseCase` |
| **Preferences & Health** | `UpdateUserPreferencesUseCase`, `CheckHealthUseCase` |

---

## Architecture

Key architectural decisions are documented as ADRs:
- **[ADR-0001](docs/adr/0001-separate-nextjs-and-nestjs-monorepo.md)**: `pnpm` workspace monorepo separating `apps/web` (Next.js) and `apps/api` (NestJS), using a Next.js **`/api/:path*` rewrite** so `HttpOnly` auth cookies remain same-origin without cross-site CORS friction.
- **[ADR-0002](docs/adr/0002-clean-architecture-and-ddd-in-backend.md)**: **Clean Architecture + tactical DDD + SOLID** in `apps/api`, separating `domain/`, `application/`, and `infrastructure/` with Prisma-decoupled repository ports and explicit mappers.

```mermaid
flowchart LR
    Browser["Browser"] -->|same-origin /api/*| Web["apps/web (Next.js 15)"]
    Web -->|Next.js rewrite| API["apps/api (NestJS 11 + ValidationPipe)"]
    API --> App["application/ (Use Cases + Services)"]
    App --> Domain["domain/ (Entities, VOs, Policies, Ports)"]
    App --> InfraDB["infrastructure/persistence/ (Prisma Repos + Mappers)"]
    App --> InfraExt["infrastructure/ (OpenWeatherMap, Google OAuth, Resend, Cache)"]
    InfraDB --> PG[("PostgreSQL 16")]
```

### Monorepo Layout

```text
weather-app/
├── docker-compose.yml              # PostgreSQL 16 (dev :5434, test :5433 on tmpfs)
├── GLOSSARY.md                     # Ubiquitous domain language
├── docs/
│   ├── adr/                        # Architecture Decision Records (ADR-0001, ADR-0002)
│   └── screenshots/                # Application screenshots
└── apps/
    ├── api/                        # NestJS + Prisma backend
    │   ├── prisma/                 # PostgreSQL schema and migrations
    │   ├── src/
    │   │   ├── domain/             # Pure TypeScript entities, VOs, errors, policies, ports
    │   │   ├── application/        # Single-responsibility use cases & application services
    │   │   └── infrastructure/     # Controllers, DTOs, guards, Prisma repos, external adapters
    │   └── test/                   # 8 integration suites (Jest + Supertest + real PostgreSQL)
    └── web/                        # Next.js App Router frontend
        └── src/
            ├── app/                # Routes: /, /login, /register, /forgot-password, /reset-password, /dashboard
            ├── components/         # UI primitives, Auth, Landing, and Dashboard components
            └── lib/                # Refresh-aware API clients, PT-BR/EN i18n, and preferences
```

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend (`apps/web`)** | Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS, Lucide Icons, `@fontsource-variable` (Space Grotesk, Plus Jakarta Sans, JetBrains Mono) |
| **Backend (`apps/api`)** | Node.js 24, NestJS 11, TypeScript, `class-validator`, `class-transformer`, `jsonwebtoken`, `cookie-parser`, `crypto.scrypt` |
| **Database & ORM** | PostgreSQL 16, Prisma ORM 6, Docker Compose (isolated dev & test instances) |
| **External Integrations** | OpenWeatherMap 2.5 (`/weather`, `/forecast`) & Geocoding 1.0, Google OAuth 2.0, Resend (transactional email; logs to console in local dev) |
| **Testing & Quality** | Jest, Supertest (65 HTTP-seam integration tests against real PostgreSQL with external ports faked), ESLint, strict TypeScript |

---

## Getting Started

### Prerequisites

- **Node.js** `>= 22` (with `corepack` enabled for `pnpm`)
- **Docker Desktop** (for local dev and test PostgreSQL containers)
- A free **[OpenWeatherMap](https://openweathermap.org/api)** API key (`OPENWEATHER_API_KEY`)
- *(Optional)* **Google OAuth** credentials (`GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET`) and **Resend** API key (`RESEND_API_KEY` — omitted in dev to log password reset links directly to the backend console)

### 1. Clone and install dependencies

```bash
git clone https://github.com/romariobreis/weather-app.git
cd weather-app
corepack pnpm install
```

### 2. Configure environment variables

Copy the example files in both workspaces:

```bash
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local
```

Key environment variables in `apps/api/.env`:

| Variable | Description | Local example |
| --- | --- | --- |
| `PORT` | NestJS API port | `3001` |
| `DATABASE_URL` | Development PostgreSQL connection | `postgresql://weather:weather_dev_password@localhost:5434/weather_dev?schema=public` |
| `TEST_DATABASE_URL` | Test PostgreSQL connection (tmpfs) | `postgresql://weather_test:weather_test_password@localhost:5433/weather_test?schema=public` |
| `JWT_SECRET` | Secret for JWT signing & OAuth state | strong random string |
| `OPENWEATHER_API_KEY` | Free OpenWeatherMap API key | your API key |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | *(Optional)* Google OAuth sign-in | Google Cloud credentials |
| `GOOGLE_CALLBACK_URL` | OAuth callback (via Next.js rewrite) | `http://localhost:3000/api/auth/google/callback` |
| `APP_URL` | Frontend base URL (password reset links) | `http://localhost:3000` |
| `RESEND_API_KEY` | *(Optional)* Production email delivery | leave empty in dev to log links |

### 3. Start PostgreSQL and run migrations

```bash
docker compose up -d
corepack pnpm --dir apps/api prisma:generate
corepack pnpm --dir apps/api prisma:migrate:deploy
```

### 4. Run the application locally

Open two terminals at the repository root:

```bash
# Terminal 1 — NestJS API (http://localhost:3001)
corepack pnpm dev:api

# Terminal 2 — Next.js Web (http://localhost:3000)
corepack pnpm dev:web
```

Open **http://localhost:3000** in your browser.

### 5. Run tests, lint, typecheck, and production build

```bash
# API integration tests (65 tests / 8 suites against test PostgreSQL on port 5433)
corepack pnpm --dir apps/api test

# Lint and typecheck across the monorepo
corepack pnpm lint
corepack pnpm typecheck

# Production builds (API + Web)
corepack pnpm build
```
