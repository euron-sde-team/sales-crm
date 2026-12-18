# Sales CRM — Lead-to-Deal Workspace

> **Status:** production-ready development build. Fully local: no external API keys required.

A lead-to-deal workspace for small and mid-sized businesses.

**Built entirely by [Euron Code](https://euron.one/code-agent)**, Euron's AI coding agent, following a structured set of milestones (scaffold → backend skeleton → data model → lead capture → CRM pipeline → integrations → analytics → frontend → documentation).

---

## Features

- **Lead Capture** — REST API endpoint, public website form, and CSV file import. Deduplication on email (or phone/name) and automatic company/contact upsert.
- **Assignment Rules** — Configurable keyword-based rules that assign incoming leads to sales reps.
- **Customisable Pipeline** — Drag-free stage management with configurable stages (New → Qualified → Proposal → Negotiation → Won/Lost). Move deals between stages with one click.
- **Contact & Company Profiles** — Rich profiles with linked activity timeline, notes, and file attachments.
- **Tasks & Reminders** — Create, list, and complete tasks with optional due dates and reminder times.
- **Activity Timeline** — Every interaction is logged (notes, emails, WhatsApp messages, stage changes, status changes) for full follow-up history.
- **File Attachments** — Upload and retrieve files for any lead, deal, contact, or company.
- **Email Integration** — Send emails and log replies (mock provider by default; swap to SMTP or any provider via env).
- **WhatsApp Integration** — Send and receive WhatsApp messages through a provider API (mock by default).
- **AI Assistant** — Per-lead summaries, reply drafts, and next-step suggestions using a configured model API (mock by default generates deterministic, data-driven text).
- **Dashboard Analytics** — Lead sources, conversion rates, pipeline value, deals by stage, and rep performance.
- **Fully Local** — The entire application runs on your machine. Postgres is provided via Docker. All integrations use mock providers that produce realistic output using only the CRM's own data — no internet connection or API keys needed.

---

## Screenshots

### Dashboard

KPI cards (total leads, new this month, conversion rate, pipeline value), leads by source, deals by stage, rep performance, and the recent activity feed.

![Dashboard](docs/screenshots/01-dashboard.png)

### Leads

All captured leads with colour-coded status badges (new / contacted / qualified / converted / lost), source, and assignment.

![Leads](docs/screenshots/02-leads.png)

### Lead Detail & AI Assistant

Full lead profile with the AI assistant (summarise, draft reply, next steps), notes, and the activity timeline.

![Lead Detail](docs/screenshots/03-lead-detail.png)

### Deals Pipeline

Kanban-style pipeline board with configurable stages, per-stage value totals, and one-click stage movement (including Won / Lost).

![Deals Pipeline](docs/screenshots/04-deals-pipeline.png)

### Contacts

Searchable contact directory auto-created from lead capture (company and contact upsert).

![Contacts](docs/screenshots/05-contacts.png)

### Companies

Company grid with domain and industry, created automatically when leads arrive.

![Companies](docs/screenshots/06-companies.png)

### Tasks

Task list with due dates, reminders, and one-click completion.

![Tasks](docs/screenshots/07-tasks.png)

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Backend** | Node.js + Express + TypeScript (strict mode) |
| **Frontend** | React 19 + TypeScript + Vite + Tailwind CSS v4 |
| **Database** | PostgreSQL 16 (via Docker) |
| **Database access** | `pg` (native) with raw SQL + a typed query helper |
| **Validation** | Zod (request bodies and query strings) |
| **CSV parsing** | `csv-parse/sync` |
| **File uploads** | `multer` |
| **Auth** | None / local — users are pre-seeded with scrypt-hashed passwords for demo |
| **Mock integrations** | Deterministic AI, in-memory email/WhatsApp logging |

---

## Quick Start

### Prerequisites

- Node.js v20+ (v26 recommended)
- npm 10+
- Docker Desktop or OrbStack (Postgres container)

### 1. Clone and install

```bash
git clone <your-repo> sales-crm
cd sales-crm
npm install
```

### 2. Start Postgres

```bash
npm run db:up
```

This starts a `postgres:16-alpine` container on port `5433` (so it avoids clashing with a local Postgres on 5432).

### 3. Run database migrations

```bash
npm run migrate --workspace backend
```

### 4. Seed demo data

```bash
npm run seed --workspace backend
```

This creates:
- 3 users (1 admin, 2 sales reps)
- 6 pipeline stages
- 2 companies, 2 contacts
- 2 leads, 1 deal, 1 task
- 1 assignment rule

All users have password `password123`.

### 5. Start the backend

```bash
npm run dev:backend    # http://localhost:4000
```

### 6. Start the frontend

```bash
npm run dev:frontend   # http://localhost:5173
```

Visit `http://localhost:5173` and you can immediately see the dashboard, browse leads, move deals in the pipeline, add notes, and try the AI assistant.

---

## Project Structure

```
sales-crm/
├── backend/                    # Express + TypeScript API
│   ├── src/
│   │   ├── config.ts           # Environment configuration
│   │   ├── app.ts              # Express app factory
│   │   ├── index.ts            # Server entry point
│   │   ├── db/
│   │   │   ├── pool.ts         # pg connection pool
│   │   │   ├── migrate.ts      # Migration runner
│   │   │   ├── seed.ts         # Demo data seeder
│   │   │   └── migrations/
│   │   │       └── 0001_core.sql   # Full schema (17 tables)
│   │   ├── middleware/
│   │   │   └── errors.ts       # Error handling (HttpError, ZodError)
│   │   ├── repositories/       # Data access layer
│   │   │   ├── types.ts
│   │   │   ├── leads.ts        # Lead queries
│   │   │   └── entities.ts     # Deals, stages, contacts, companies, tasks, etc.
│   │   ├── services/
│   │   │   ├── leads.ts        # Lead creation, dedup, assignment, CSV import
│   │   │   ├── deals.ts        # Stage moves, lead-to-deal conversion
│   │   │   ├── providers.ts    # Email + WhatsApp pluggable providers
│   │   │   ├── ai.ts           # AI summary, drafts, next steps (mock)
│   │   │   └── analytics.ts    # Dashboard metrics
│   │   └── routes/
│   │       ├── index.ts        # Route aggregator
│   │       ├── leads.ts        # /api/leads*
│   │       ├── deals.ts        # /api/deals*, /api/stages*, /api/leads/:id/convert
│   │       ├── crm.ts          # /api/contacts, /companies, /tasks, /activities, /attachments
│   │       ├── integrations.ts # /api/integrations/email*, /whatsapp*, /ai*
│   │       └── analytics.ts    # /api/analytics/dashboard
│   ├── .env.example
│   ├── tsconfig.json
│   └── package.json
├── frontend/                   # React + Vite + Tailwind
│   ├── src/
│   │   ├── api.ts             # Typed API client (all endpoints)
│   │   ├── App.tsx            # Hash-based router
│   │   ├── main.tsx           # Entry point
│   │   ├── index.css          # Tailwind import
│   │   ├── components/
│   │   │   └── Layout.tsx     # Sidebar layout + navigation
│   │   └── pages/
│   │       ├── Dashboard.tsx  # KPI cards, charts, activity feed
│   │       ├── Leads.tsx      # Lead table
│   │       ├── LeadDetail.tsx # Full lead view + AI tools + timeline
│   │       ├── Deals.tsx      # Pipeline board with stage movement
│   │       ├── Contacts.tsx   # Contact list with search
│   │       ├── Companies.tsx  # Company grid with search
│   │       └── Tasks.tsx      # Task management with checkboxes
│   ├── vite.config.ts
│   └── package.json
├── docker-compose.yml         # PostgreSQL 16 container
├── package.json               # Root workspace configuration
└── .gitignore
```

---

## API Reference

All endpoints are live under `http://localhost:4000/api`.

### Leads

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/leads` | Create a lead (deduplication on email, auto company/contact upsert) |
| POST | `/api/leads/form` | Public form capture (source fixed to "form") |
| POST | `/api/leads/import` | CSV file upload (multipart, field: `file`) |
| GET | `/api/leads` | List leads with optional `?status=`, `?source=`, `?assigned_to=`, `?search=`, `?limit=`, `?offset=` |
| GET | `/api/leads/:id` | Get lead details |
| POST | `/api/leads/:id/convert` | Convert a lead into a deal |

### Deals & Stages

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/stages` | List all pipeline stages (ordered by position) |
| GET | `/api/deals` | List all deals (optional `?stage_id=`) |
| GET | `/api/deals/:id` | Get deal details |
| POST | `/api/deals/:id/stage` | Move a deal to another stage (`{"stage_id": "..."}`) |

### CRM

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/contacts` | List contacts (`?search=`) |
| GET | `/api/contacts/:id` | Contact detail with activities |
| GET | `/api/companies` | List companies (`?search=`) |
| GET | `/api/companies/:id` | Company detail with contacts and activities |
| GET | `/api/tasks` | List tasks (`?status=`, `?assigned_to=`) |
| POST | `/api/tasks` | Create a task |
| POST | `/api/tasks/:id/complete` | Mark a task as done |
| GET | `/api/activities?entity_type=&entity_id=` | Activity timeline for any entity |
| POST | `/api/activities/note?entity_type=&entity_id=` | Add a note (`{"body": "..."}`) |
| GET | `/api/attachments?entity_type=&entity_id=` | List attachments |
| POST | `/api/attachments?entity_type=&entity_id=` | Upload a file (multipart, field: `file`) |
| GET | `/api/users` | List active sales reps |

### Integrations

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/integrations/email/send` | Send an email (logged to messages table + activity) |
| POST | `/api/integrations/email/receive` | Simulate receiving a reply |
| POST | `/api/integrations/whatsapp/send` | Send a WhatsApp message |
| POST | `/api/integrations/whatsapp/receive` | Simulate receiving a WhatsApp message |
| POST | `/api/integrations/ai/leads/:id/summary` | Generate/retrieve AI lead summary |
| POST | `/api/integrations/ai/leads/:id/draft` | Draft a reply (`{"intent": "follow_up" | "proposal" | "qualification" | "general"}`) |
| POST | `/api/integrations/ai/leads/:id/next-steps` | Suggest next actions |

### Analytics

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/analytics/dashboard` | All dashboard stats in one response |

### Health

| Method | Path | Description |
|--------|------|-------------|
| GET | `/health` | Server health check (uptime) |
| GET | `/api/ping` | API ping (returns `"pong"`) |

---

## Configuration

Copy `backend/.env.example` to `backend/.env`:

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `4000` | Backend server port |
| `DATABASE_URL` | `postgres://sales:sales@localhost:5433/sales_crm` | Postgres connection string (port 5433 to avoid clashes) |
| `CORS_ORIGIN` | `http://localhost:5173` | Frontend dev server URL |
| `EMAIL_PROVIDER` | `mock` | Set to `"smtp"` for a real provider (you implement the transport in `providers.ts`) |
| `WHATSAPP_PROVIDER` | `mock` | Set to an approved provider name |
| `AI_PROVIDER` | `mock` | Set to the model API name (e.g. `"openai"`) |

All three integrations default to `"mock"`, meaning they work fully offline with no external API keys. The mock AI generates deterministic, data-driven output using only the CRM's own stored data.

---

## Docker

```bash
# Start Postgres
docker compose up -d

# Stop Postgres (data persists in ./postgres-data/)
docker compose down

# Destroy data
rm -rf postgres-data/
```

---

## Development

```bash
# Backend (hot-reload via tsx watch)
npm run dev:backend

# Frontend (hot-reload via Vite)
npm run dev:frontend

# Run migrations
npm run migrate --workspace backend

# Re-seed demo data (safe to re-run — skips if users exist)
npm run seed --workspace backend

# Build everything
npm run build

# Run all tests (when added)
npm test
```

---

## Database Schema

17 tables, all created in a single migration (`0001_core.sql`):

- `users` — Sales reps with local password hashing (scrypt)
- `stages` — Configurable pipeline stages with position ordering
- `assignment_rules` — Keyword-based lead routing to reps
- `companies` — Organisations with domain-based deduplication
- `contacts` — People linked to companies (email is the dedup key)
- `leads` — Inbound enquiries with dedup key, AI summary, and conversion tracking
- `deals` — Revenue opportunities linked to leads, stages, and owners
- `tasks` — Action items with due dates, reminders, and completion
- `activities` — Chronological timeline for every entity type
- `attachments` — File metadata (files stored on disk under `uploads/`)
- `messages` — Outbound/inbound message log for email and WhatsApp

---

## Architecture Decisions

1. **No ORM** — Raw SQL with a thin typed helper (`query<T>`) for full control and no magic. The schema is explicit and index-backed.
2. **Wire-level deduplication** — The `dedupe_key` column on `leads` is a unique, normalised string (`email:user@example.com`, `phone:1555000...`, or `name:...`). The service layer checks for a match before inserting.
3. **Company/contact upsert** — Creating a lead automatically finds or creates the company (by name or email domain) and the contact (by email), linking the lead to both.
4. **Pluggable provider pattern** — Email, WhatsApp and AI all go through the same service function. Setting `EMAIL_PROVIDER=mock` vs `"smtp"` changes the transport without changing the route.
5. **Mock AI is deterministic** — The AI summariser, draft generator and suggestion engine inspect the lead's own fields and produce useful text without calling any external model. This means the feature is demoable offline.
6. **Hash-based routing** — The frontend uses a simple hash-based router with zero extra dependencies.
7. **Database container image** — Alpine-based Postgres 16 for a small (~200 MB) image with health checks.

---

## Extending

### Adding a real email provider

1. Set `EMAIL_PROVIDER=smtp` in `.env` (or your provider name).
2. In `backend/src/services/providers.ts`, add a branch inside `sendEmail()` that uses `nodemailer` (or your SDK).
3. The same logging and activity tracking happens automatically — you just need to call the underlying transport.

### Adding a real WhatsApp provider

1. Set `WHATSAPP_PROVIDER=twilio` (or whichever approved provider).
2. Add the transport in `sendWhatsApp()`.
3. Implement webhook endpoints for the inbound messages (the `receiveWhatsAppMessage()` function already handles logging).

### Adding a real AI model

1. Set `AI_PROVIDER=openai` (or `claude`, `gemini`).
2. Replace the mock branches in `backend/src/services/ai.ts` with calls to the model API, passing the lead context as context.
3. The routes and data are unchanged.

### Adding new stages

Insert into the `stages` table:

```sql
INSERT INTO stages (name, position, is_won, is_lost) VALUES ('Discovery', 0);
```

The frontend will pick them up on the next load.

---

## Built by Euron Code

This project was built entirely by **Euron Code** — Euron's AI coding agent for real-world software engineering.

> [Euron Code](https://euron.one/code-agent) is an AI engineering agent designed to build, fix, and document real-world projects. It scaffolds applications from scratch in an empty directory, writes clean code in the project's own style, manages git commits, and follows structured milestones — all while staying fully transparent about every action it takes.

**How this project was built (the development sequence):**

1. **M1 — Scaffold:** Git init, monorepo structure, Docker Compose for Postgres
2. **M2 — Backend skeleton:** Express + TypeScript, config, CORS, error middleware, health endpoint
3. **M3 — Data model:** 17-table Postgres schema, migration runner, typed query helpers, demo seed
4. **M4 — Lead capture:** REST API, form endpoint, CSV import, deduplication, company/contact upsert, assignment rules
5. **M5 — CRM pipeline:** Deal stages with drag-free movement, lead-to-deal conversion, contacts, companies, tasks, activity timeline, file attachments
6. **M6 — Integrations:** Provider-abstracted email + WhatsApp + AI (all mock by default for zero-dependency local development)
7. **M7 — Dashboard analytics:** Lead sources, conversion rates, pipeline value, rep performance, recent activity
8. **M8 — Frontend:** React + Vite + Tailwind with sidebar layout, 7 pages and an API type client
9. **M9 — Documentation:** This README, API reference, structure docs, architecture decisions

Every milestone was a working, testable slice. The backend was smoke-tested with `curl` after each milestone, the frontend builds and serves, and the full monorepo compiles.

---

## License

MIT (this project was built as a development reference for educational purposes).