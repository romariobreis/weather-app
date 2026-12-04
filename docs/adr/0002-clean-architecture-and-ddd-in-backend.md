# Clean Architecture, DDD, and SOLID in the NestJS Backend

We will structure the NestJS backend (`apps/api`) using Clean Architecture and tactical DDD with explicit `domain/`, `application/`, and `infrastructure/` layers, repository ports decoupled from Prisma, and SOLID principles. Even though the weather domain is compact, this separation keeps business rules (password policies, session duration rules, favorite ordering and limits, location identity, and search deduplication) independent of NestJS and Prisma, and makes the codebase explicitly structured around dependency inversion and single-responsibility use cases.

## Considered Options

- **Pragmatic NestJS modules calling Prisma directly**: Less boilerplate for a small CRUD-heavy app, but couples domain rules directly to Prisma models and NestJS services.
- **Clean Architecture + DDD with decoupled repositories (chosen)**: Introduces explicit domain entities/value objects, application use cases, and repository/gateway ports implemented by Prisma and HTTP adapters in `infrastructure/`, enforcing SOLID (especially SRP and DIP) across the backend.

## Consequences

- `domain/` contains pure TypeScript entities, value objects, domain rules, and repository/gateway port interfaces with zero imports from NestJS, Prisma, or HTTP libraries.
- `application/` contains focused use cases orchestrating domain objects and ports (one responsibility per use case).
- `infrastructure/` contains NestJS controllers, DTOs, guards, Prisma repository implementations/mappers, and adapters for OpenWeatherMap, Resend, Google OAuth, and Clock.
- Integration tests still run at the HTTP seam (real NestJS controllers -> use cases -> Prisma repositories -> test PostgreSQL), only faking external third-party adapters and `Clock`.
