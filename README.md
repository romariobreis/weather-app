<div align="center">

# Weather App

**Painel meteorológico pessoal full-stack — limpo, bilíngue e orientado a locais favoritos.**

![Next.js](https://img.shields.io/badge/Next.js-15-000000?style=flat-square&logo=next.js)
![NestJS](https://img.shields.io/badge/NestJS-11-E0234E?style=flat-square&logo=nestjs)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=flat-square&logo=typescript)
![Prisma](https://img.shields.io/badge/Prisma-6-2D3748?style=flat-square&logo=prisma)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?style=flat-square&logo=postgresql&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Tests](https://img.shields.io/badge/Integration_Tests-65%20passing-10B981?style=flat-square&logo=jest)

[Visão Geral](#-visão-geral) •
[Telas](#-telas-da-aplicação) •
[Regras de Negócio](#-regras-de-negócio) •
[Casos de Uso](#-casos-de-uso) •
[Arquitetura](#-arquitetura) •
[Tecnologias](#-tecnologias-utilizadas) •
[Instalação e Uso](#-como-instalar-e-utilizar)

</div>

---

## Visão Geral

O **Weather App** é uma aplicação web full-stack desenvolvida em monorepo `pnpm` com **Next.js (App Router)** no front-end e **NestJS + Prisma + PostgreSQL** no back-end, estruturado em **Clean Architecture, DDD e SOLID**.

Ao contrário de portais de clima poluídos por anúncios que perdem o contexto a cada visita, o Weather App oferece uma experiência autenticada centrada nos **locais favoritos ordenados** de cada usuário — abrindo automaticamente no local principal escolhido, com previsão de 5 dias em intervalos de 3 horas (OpenWeatherMap), geolocalização em um clique, histórico inteligente de buscas e preferências sincronizadas (`°C`/`°F`, `PT-BR`/`EN` e tema escuro/claro).

---

## Telas da Aplicação

### Landing Page (`/`)
Apresentação do produto com prévia meteorológica interativa (troca entre locais de exemplo, `°C`/`°F` e intervalos de 3h), seletor de idioma `PT-BR`/`EN` salvo em cookie e acesso rápido para Login/Cadastro.

![Landing Page](docs/screenshots/landing.png)

### Cadastro (`/register`) e Login (`/login`)
Autenticação com validação em tempo real de senha forte, botão de mostrar/ocultar senha, **Google OAuth**, escolha explícita de duração da sessão (*Manter logado*: 15 min vs. 24h) e recuperação de senha.

| Cadastro (`/register`) | Login (`/login`) |
| :---: | :---: |
| ![Cadastro](docs/screenshots/register.png) | ![Login](docs/screenshots/login.png) |

### Dashboard Meteorológico (`/dashboard`)
Clima atual com hora local do destino, métricas detalhadas, previsão de 5 dias com intervalos de 3 em 3 horas, busca com autocomplete (Geocoding) + atalho `/`, geolocalização, locais favoritos ordenáveis com ação de **Desfazer** e histórico recente.

![Dashboard](docs/screenshots/dashboard.png)

---

## Regras de Negócio

Todas as regras de negócio residem na camada `domain/` e nos casos de uso em `application/` (desacoplados do NestJS e do Prisma), seguindo o vocabulário canônico de [`GLOSSARY.md`](GLOSSARY.md):

### Autenticação e Sessões
- **Política de senha forte (`StrongPassword`)**: toda senha cadastrada ou redefinida deve ter **mínimo de 8 caracteres**, **1 letra maiúscula**, **1 número** e **1 caractere especial** — validada dinamicamente na interface e rigorosamente no backend.
- **Duração absoluta de sessão (`15 min` vs. `24h`)**:
  - Com **"Manter logado" desmarcado**: emite apenas `access_token` JWT em cookie `HttpOnly` com expiração de **15 minutos** (sem `RefreshSession`); qualquer `refresh_token` anterior é limpo/revogado.
  - Com **"Manter logado" marcado**: cria uma `RefreshSession` com expiração absoluta de **24 horas** em cookie `HttpOnly`, renovando access tokens de 15 min apenas até o teto absoluto de 24h (nunca estendendo indefinidamente).
  - Quando a sessão expira, o dashboard redireciona automaticamente para `/login?reason=session_expired` sem exigir reload manual.
- **Google OAuth com vinculação automática**: respeita o estado do checkbox "Manter logado" (15 min ou 24h). Se o e-mail verificado do Google já pertence a um `User` cadastrado com e-mail/senha, a identidade Google é vinculada automaticamente à mesma conta.
- **Recuperação de senha**: gera token aleatório de uso único armazenado como **hash** no banco com validade de **1 hora** (`POST /api/auth/forgot-password` sempre responde `200 OK` genérico sem vazar existência de contas). Ao redefinir, revoga todas as `RefreshSession` ativas do `User` (também permite que usuários criados via Google definam uma senha).
- **Validação estrita em 100% dos endpoints**: `ValidationPipe` global configurado com `whitelist: true`, `forbidNonWhitelisted: true` e `transform: true` rejeitando campos desconhecidos, e-mails malformados, coordenadas fora do intervalo e enums inválidos com `400 Bad Request`.

### Clima, Favoritos, Histórico e Preferências
- **Identidade de `Location`**: cada local é identificado de forma única pelas coordenadas `(latKey, lonKey)` arredondadas para **2 casas decimais** (≈ 1 km), impedindo duplicações e impedindo que clientes sobrescrevam rótulos compartilhados já resolvidos.
- **Proxy e Cache da OpenWeatherMap**: todas as chamadas à OpenWeatherMap (APIs gratuitas **2.5** `/weather` + `/forecast` e **Geocoding 1.0** `/direct` + `/reverse`) passam exclusivamente pelo backend com cache em memória indexado por `(latKey, lonKey, lang)` — **10 minutos** para `CurrentWeather` e **30 minutos** para `Forecast`.
- **Locais Favoritos (`FavoriteLocation`)**: limite máximo de **20 favoritos** por `User`, mantidos em ordem personalizável (`position`). O favorito na posição `0` (**Principal**) carrega automaticamente ao abrir o `/dashboard`.
- **Histórico de Buscas (`SearchEntry`)**: registra automaticamente **apenas buscas explícitas via autocomplete** (`source=search`). Consultas por geolocalização do navegador (`source=geolocation`) e cliques em favoritos (`source=favorite`) **não poluem o histórico**. Re-pesquisar o mesmo local atualiza `searchedAt` (sem duplicar), exibindo os **10 mais recentes**.
- **Preferências do `User`**: unidade de temperatura (`°C` padrão / `°F`), idioma (`PT-BR` padrão / `EN`, refletindo na UI e nas descrições da OpenWeatherMap) e tema (`Escuro` padrão / `Claro`) persistidos no PostgreSQL e sincronizados entre sessões.

---

## Casos de Uso

| Domínio | Casos de Uso (`apps/api/src/application/use-cases/`) |
| --- | --- |
| **Autenticação** | `RegisterUserUseCase`, `LoginUserUseCase`, `RefreshSessionUseCase`, `LogoutUserUseCase`, `GetCurrentUserUseCase`, `StartGoogleOAuthUseCase`, `GoogleOAuthLoginUseCase`, `RequestPasswordResetUseCase`, `ResetPasswordUseCase` |
| **Clima & Geocoding** | `SearchLocationsUseCase`, `GetWeatherForLocationUseCase` |
| **Locais Favoritos** | `ListFavoriteLocationsUseCase`, `AddFavoriteLocationUseCase`, `RemoveFavoriteLocationUseCase`, `ReorderFavoriteLocationsUseCase` |
| **Histórico de Buscas** | `RecordSearchEntryUseCase`, `ListSearchHistoryUseCase`, `DeleteSearchEntryUseCase`, `ClearSearchHistoryUseCase` |
| **Preferências & Saúde** | `UpdateUserPreferencesUseCase`, `CheckHealthUseCase` |

---

## Arquitetura

O projeto segue duas decisões arquiteturais documentadas em ADRs:
- **[ADR-0001](docs/adr/0001-separate-nextjs-and-nestjs-monorepo.md)**: Monorepo `pnpm` com `apps/web` (Next.js) e `apps/api` (NestJS) desacoplados, usando **rewrite `/api/:path*`** no Next.js para manter os cookies `HttpOnly` no mesmo origin sem fricção de CORS cross-site.
- **[ADR-0002](docs/adr/0002-clean-architecture-and-ddd-in-backend.md)**: **Clean Architecture + DDD tático + SOLID** no `apps/api`, com camadas `domain/`, `application/` e `infrastructure/` e repositórios desacoplados do Prisma via *ports* e *mappers*.

```mermaid
flowchart LR
    Browser["Navegador"] -->|same-origin /api/*| Web["apps/web (Next.js 15)"]
    Web -->|Next.js rewrite| API["apps/api (NestJS 11 + ValidationPipe)"]
    API --> App["application/ (Use Cases + Services)"]
    App --> Domain["domain/ (Entities, VOs, Policies, Ports)"]
    App --> InfraDB["infrastructure/persistence/ (Prisma Repos + Mappers)"]
    App --> InfraExt["infrastructure/ (OpenWeatherMap, Google OAuth, Resend, Cache)"]
    InfraDB --> PG[("PostgreSQL 16")]
```

### Estrutura do Monorepo

```text
weather-app/
├── docker-compose.yml              # PostgreSQL 16 (dev :5434, test :5433 em tmpfs)
├── GLOSSARY.md                     # Linguagem ubíqua do domínio
├── docs/
│   ├── adr/                        # Decisões arquiteturais (ADR-0001, ADR-0002)
│   └── screenshots/                # Capturas das telas para documentação
└── apps/
    ├── api/                        # Backend NestJS + Prisma
    │   ├── prisma/                 # Schema e migrations PostgreSQL
    │   ├── src/
    │   │   ├── domain/             # Entidades, Value Objects, Erros, Políticas e Ports (TypeScript puro)
    │   │   ├── application/        # Casos de uso (SRP) e serviços de aplicação
    │   │   └── infrastructure/     # Controllers, DTOs, Guards, Prisma Repos, Adapters externos
    │   └── test/                   # 8 suítes de integração (Jest + Supertest + Postgres real)
    └── web/                        # Frontend Next.js App Router
        └── src/
            ├── app/                # Rotas /, /login, /register, /forgot-password, /reset-password, /dashboard
            ├── components/         # UI (shadcn-style), Auth, Landing e Dashboard
            └── lib/                # Clientes HTTP com refresh automático, i18n PT-BR/EN e preferências
```

---

## Tecnologias Utilizadas

| Camada | Tecnologias |
| --- | --- |
| **Front-end (`apps/web`)** | Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS, Lucide Icons, `@fontsource-variable` (Space Grotesk, Plus Jakarta Sans, JetBrains Mono) |
| **Back-end (`apps/api`)** | Node.js 24, NestJS 11, TypeScript, `class-validator`, `class-transformer`, `jsonwebtoken`, `cookie-parser`, `crypto.scrypt` |
| **Banco de Dados & ORM** | PostgreSQL 16, Prisma ORM 6, Docker Compose (dev + test isolados) |
| **Integrações Externas** | OpenWeatherMap 2.5 (`/weather`, `/forecast`) & Geocoding 1.0, Google OAuth 2.0, Resend (e-mail transacional; fallback para console em dev) |
| **Qualidade & Testes** | Jest, Supertest (65 testes de integração na fronteira HTTP com PostgreSQL real e fakes apenas nas portas externas), ESLint, TypeScript strict |

---

## Como Instalar e Utilizar

### Pré-requisitos

- **Node.js** `>= 22` (com `corepack` habilitado para `pnpm`)
- **Docker Desktop** (para subir os bancos PostgreSQL de dev e teste)
- Uma chave gratuita da **[OpenWeatherMap](https://openweathermap.org/api)** (`OPENWEATHER_API_KEY`)
- *(Opcional)* Credenciais **Google OAuth** (`GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET`) e chave **Resend** (`RESEND_API_KEY` — sem ela, links de redefinição de senha são exibidos no console do backend em dev)

### 1. Clonar e instalar dependências

```bash
git clone https://github.com/romariobreis/weather-app.git
cd weather-app
corepack pnpm install
```

### 2. Configurar variáveis de ambiente

Copie os arquivos de exemplo em ambos os apps:

```bash
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local
```

Principais variáveis em `apps/api/.env`:

| Variável | Descrição | Exemplo local |
| --- | --- | --- |
| `PORT` | Porta da API NestJS | `3001` |
| `DATABASE_URL` | PostgreSQL de desenvolvimento | `postgresql://weather:weather_dev_password@localhost:5434/weather_dev?schema=public` |
| `TEST_DATABASE_URL` | PostgreSQL de testes (tmpfs) | `postgresql://weather_test:weather_test_password@localhost:5433/weather_test?schema=public` |
| `JWT_SECRET` | Segredo para assinatura dos JWTs e state OAuth | string aleatória forte |
| `OPENWEATHER_API_KEY` | API key gratuita da OpenWeatherMap | sua chave |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | *(Opcional)* Login com Google OAuth | credenciais do Google Cloud |
| `GOOGLE_CALLBACK_URL` | Callback OAuth (via rewrite do Next.js) | `http://localhost:3000/api/auth/google/callback` |
| `APP_URL` | URL base do front-end (links de reset de senha) | `http://localhost:3000` |
| `RESEND_API_KEY` | *(Opcional)* Envio real de e-mails em produção | vazio em dev (loga no console) |

### 3. Subir o PostgreSQL e aplicar as migrations

```bash
docker compose up -d
corepack pnpm --dir apps/api prisma:generate
corepack pnpm --dir apps/api prisma:migrate:deploy
```

### 4. Rodar a aplicação em desenvolvimento

Abra dois terminais na raiz do repositório:

```bash
# Terminal 1 — API NestJS (http://localhost:3001)
corepack pnpm dev:api

# Terminal 2 — Web Next.js (http://localhost:3000)
corepack pnpm dev:web
```

Acesse **http://localhost:3000** no navegador.

### 5. Rodar testes, lint, typecheck e build

```bash
# Testes de integração da API (65 testes / 8 suítes contra PostgreSQL de teste na porta 5433)
corepack pnpm --dir apps/api test

# Lint e verificação de tipos em todo o monorepo
corepack pnpm lint
corepack pnpm typecheck

# Build de produção (API + Web)
corepack pnpm build
```
