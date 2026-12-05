# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Everyday multi-location users**: People tracking daily conditions across their home city, travel destinations, and places where family or friends live, who want immediate answers without re-searching the same **Location** every session.
- **Technical reviewers and evaluators**: Engineers and recruiters reviewing the product as a portfolio showcase of full-stack product craft (Next.js frontend, NestJS Clean Architecture/DDD backend, PostgreSQL/Prisma persistence, and real OpenWeatherMap integration).

## Product Purpose

Weather App provides an authenticated, clutter-free personal weather dashboard backed by a public product landing page. It exists so each **User** can check **CurrentWeather** and a 5-day **Forecast** (in 3-hour intervals) for any **Location**, keep an ordered list of up to 20 **FavoriteLocation** entries where the primary favorite loads automatically upon sign-in, revisit up to 10 recent **SearchEntry** lookups, and persist their display preferences (temperature unit `°C`/`°F`, interface language `pt-BR`/`en`, and dark/light theme) across sessions and devices.

Success means a returning **User** sees their primary **Location**'s conditions immediately after signing in, can switch or add places in seconds via geocoding autocomplete or browser geolocation, and experiences reliable authentication and input validation throughout.

## Positioning

Unlike ad-heavy, anonymous weather portals that reset user context on every visit, Weather App centers the experience on an authenticated **User**'s personal, ordered **FavoriteLocation** list—opening directly on their chosen primary **Location** with clean, deduplicated **SearchEntry** history and account-synced `°C`/`°F`, `pt-BR`/`en`, and theme preferences.

## Operating Context

- **Public entry**: Visitors arrive at `/` (landing page) with a `pt-BR`/`en` language switcher stored in a cookie and a top-right Login entry point; unauthenticated visits to `/dashboard` redirect to `/login`.
- **Authentication rituals**: Email/password registration (with real-time password strength requirements: 8+ chars, uppercase, number, special character) and login, Google OAuth with automatic account linking on verified email, 1-hour single-use password recovery, and explicit session duration choice via "Keep me signed in" (15-minute unchecked vs. 24-hour absolute checked, with automatic redirect to `/login` upon expiration).
- **Daily weather lookup**: Selecting a **Location** from geocoding autocomplete (recording/deduplicating a **SearchEntry**), clicking "Use my location" via browser geolocation (explicitly excluded from **SearchEntry** history), pinning/unpinning **FavoriteLocation** entries, and reordering which **FavoriteLocation** is primary.
- **Architecture & runtime**: Next.js web app (`apps/web`) rewriting `/api/*` to a standalone NestJS + Prisma + PostgreSQL API (`apps/api`) that proxies and caches OpenWeatherMap 2.5 and Geocoding 1.0 (10m **CurrentWeather** / 30m **Forecast** cache).

## Capabilities and Constraints

- **Domain terminology** (`GLOSSARY.md`): Use `User` (avoid: account, member, client), `Location` (avoid: city, place, spot, destination), `FavoriteLocation` (avoid: bookmark, saved city, starred place), `SearchEntry` (avoid: search log, query history, recent city), `CurrentWeather` (avoid: nowcast, live weather), and `Forecast` (avoid: prediction, outlook).
- **Functional boundaries**: Max 20 **FavoriteLocation** entries per **User**; top 10 most recent **SearchEntry** items; **Location** identity deduplicated by coordinates rounded to 2 decimal places; browser geolocation never creates a **SearchEntry**; weather dashboard requires authentication (no anonymous weather lookup on `/`).
- **Localization**: Default `pt-BR`, switchable to `en` without URL locale prefixes; language preference updates both UI copy and OpenWeatherMap weather descriptions.
- **Theme preference**: Persisted per **User** after login (`DARK` default, switchable to `LIGHT`).
- **Out of scope**: Mandatory email verification before first login, severe weather push alerts, radar maps, air-quality index, historical weather archives, paid OpenWeatherMap One Call 3.0 endpoints, and native mobile apps.

## Brand Commitments

- **Product name**: Weather App.
- **Voice**: Direct, clear, and welcoming in both Portuguese (`pt-BR`) and English (`en`).
- **Identity constraints**: No custom logo mark or external brand book is mandated beyond the existing name and bilingual voice.

## Evidence on Hand

- **Live meteorological data**: Real-time **CurrentWeather**, 5-day 3-hour **Forecast**, and city/reverse geocoding via OpenWeatherMap free 2.5 and Geocoding 1.0 APIs.
- **Verified engineering baseline**: 65 passing Jest + Supertest integration tests across 8 suites in `apps/api`, documented domain glossary (`GLOSSARY.md`), and architectural decision records (`docs/adr/0001-separate-nextjs-and-nestjs-monorepo.md`, `docs/adr/0002-clean-architecture-and-ddd-in-backend.md`).
- **Absences not to fabricate**: No real customer testimonials, user counts, press quotes, awards, pricing tiers, or commercial SLA claims exist—future work must never invent them.

## Product Principles

1. **Primary location first**: Returning users should see their chosen primary **FavoriteLocation** immediately upon entering the dashboard without extra clicks.
2. **Clutter-free clarity**: Surface **CurrentWeather**, 5-day **Forecast**, favorites, and recent searches cleanly with zero ad-portal noise.
3. **Predictable preferences everywhere**: Temperature unit (`°C`/`°F`), language (`pt-BR`/`en`), and theme (`dark`/`light`) stay synchronized with the **User**'s profile across sessions.
4. **Honest, explicit feedback**: Communicate password requirements, geolocation permission states, favorite limits (20), and session expirations clearly and immediately.
5. **Respect domain and architecture boundaries**: Keep UI copy aligned with `GLOSSARY.md` and keep external weather/auth logic strictly behind the backend API boundary.

## Accessibility & Inclusion

- Target **WCAG 2.1 AA** across both dark and light themes: sufficient text and icon contrast (including weather condition icons on light surfaces), keyboard-accessible autocomplete/controls, clear focus states, and descriptive `aria-label`/`aria-expanded`/`aria-pressed` attributes.
