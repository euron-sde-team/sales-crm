# Architecture

## High-level overview

```
┌─────────────────────────────────┐
│        Browser (React SPA)      │
│  localhost:5173 (Vite dev)      │
│                                 │
│  ┌────────┐ ┌────────┐ ┌─────┐  │
│  │Dashboard│ │ Leads  │ │Deals│  │
│  └────────┘ └────────┘ └─────┘  │
│  ┌────────┐ ┌────────┐ ┌─────┐  │
│  │Contacts│ │Companies│ │Tasks│  │
│  └────────┘ └────────┘ └─────┘  │
└──────────────┬──────────────────┘
               │ HTTP /api/* (proxied by Vite)
               ▼
┌─────────────────────────────────┐
│     Backend (Express, port 4000) │
│     ┌──────────────────────┐    │
│     │    Routes / Middleware │    │
│     │  Zod validation       │    │
│     └──────┬───────────────┘    │
│            ▼                    │
│     ┌──────────────────────┐    │
│     │    Services            │    │
│     │  (business logic)      │    │
│     └──────┬───────────────┘    │
│            ▼                    │
│     ┌──────────────────────┐    │
│     │    Repositories        │    │
│     │  (typed query helpers)  │    │
│     └──────┬───────────────┘    │
└──────────────┬──────────────────┘
               │ SQL over pg (native driver)
               ▼
┌─────────────────────────────────┐
│    PostgreSQL 16 (Docker)        │
│    container: sales-crm-db       │
│    host port: 5433               │
│    database: sales_crm           │
│    user/pass: sales / sales      │
└─────────────────────────────────┘
```

## Directory layering

The backend follows a layered architecture:

1. **Routes** (`routes/`): HTTP concerns only — parse request params with Zod, call a service, return JSON.
2. **Services** (`services/`): Business logic — deduplication, assignment rules, lead conversion, analytics computation.
3. **Repositories** (`repositories/`): Data access — typed SQL queries through the `pg` pool.
4. **Middleware** (`middleware/`): Cross-cutting concerns — error handling.
5. **Database** (`db/`): Connection pool, migration runner, seed script, raw SQL migrations.

## Integration provider pattern

Email, WhatsApp and AI features all follow the same pluggable pattern:

- A service function (e.g. `sendEmail()`) reads `config.integrations.email`
- If `"mock"`, it logs the action to the DB and returns. This is the default — zero external dependencies.
- If a real provider name is set (e.g. `"smtp"`), the function dispatches to the real transport.

This means the routes and the database model never change when swapping providers.

## Frontend routing

The frontend uses a simple hash-based router (`App.tsx`) with no external dependency:

- `#dashboard` → Dashboard page
- `#leads` → Leads list
- `#leads/:id` → Lead detail view
- `#deals` → Pipeline board
- `#contacts` → Contact list
- `#companies` → Company grid
- `#tasks` → Task manager

## Database migration strategy

- Migrations are plain `.sql` files in `backend/src/db/migrations/`, sorted by name.
- The `_migrations` table tracks which have been applied.
- The migration runner (`migrate.ts`) applies new ones inside a transaction.
- This is simple, explicit, and avoids heavyweight migration tools.