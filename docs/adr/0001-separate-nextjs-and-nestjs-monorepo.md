# Separate Next.js and NestJS Monorepo

We structured the project as a `pnpm` workspace monorepo with a Next.js frontend (`apps/web`) and an independent NestJS backend (`apps/api`), rather than putting API logic inside Next.js Route Handlers. This keeps backend domain logic, Prisma persistence, JWT/OAuth authentication, and OpenWeatherMap proxying decoupled from the frontend framework while Next.js rewrites `/api/*` to the NestJS server so cookies remain same-origin.

## Considered Options

- **Unified Next.js full-stack (Route Handlers + Prisma)**: Simpler deployment and zero proxy setup, but couples the backend API directly to Next.js.
- **Monorepo with Fastify or Express**: Lighter than NestJS, but lacks NestJS's built-in module structure, DI, guards, and global validation pipes.
- **Monorepo with NestJS (chosen)**: Gives a structured, standalone Node.js backend with first-class validation pipes, auth guards, and Jest/Supertest testing.

## Consequences

- Both `apps/web` and `apps/api` run and deploy as separate processes.
- Next.js rewrites `/api/:path*` to the NestJS API URL so `HttpOnly` auth cookies work on the same origin without cross-site CORS issues.
