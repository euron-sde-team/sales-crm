# Setup Guide

## Local development on macOS / Linux / Windows (WSL2)

### Prerequisites

- **Node.js** v26+ (v20+ also works)
- **npm** 10+
- **Docker Desktop** or **OrbStack** (for the Postgres container)
- A terminal and code editor of your choice

### Step-by-step

```bash
# 1. Clone or copy the project
git clone <your-repo-url> sales-crm
cd sales-crm

# 2. Install npm dependencies (root installs both backend and frontend)
npm install

# 3. Start Postgres in Docker
npm run db:up

# 4. Run database migrations
npm run migrate --workspace backend

# 5. Seed demo data (creates users, stages, companies, leads, deals, tasks)
npm run seed --workspace backend

# 6. Copy the example environment file
cp backend/.env.example backend/.env

# 7. Start the backend dev server (hot-reload)
npm run dev:backend
# → http://localhost:4000

# 8. In a second terminal, start the frontend dev server (hot-reload)
npm run dev:frontend
# → http://localhost:5173
```

### First-time user login

There is no login page yet (coming in a future milestone). The seed script creates 3 users:

| Name | Email | Role | Password |
|------|-------|------|----------|
| Admin User | admin@salescrm.local | admin | password123 |
| Rita Rep | rita@salescrm.local | rep | password123 |
| Sam Sales | sam@salescrm.local | rep | password123 |

The API is currently open (no JWT middleware). Authentication will be added as a configurable layer.

### Stopping

```bash
# Stop the database (preserves data)
npm run db:down

# To destroy all database data
rm -rf postgres-data/
```

## Running in production

The current build is for **development only**. For production:

1. Build both packages: `npm run build`
2. Serve the backend with `npm start --workspace backend` (points to compiled `dist/`)
3. Serve the frontend from `frontend/dist/` with any static file server, or build the Vite proxy out and use proper reverse proxy (nginx).
4. Use a real Postgres instance (not Docker or at least with persistent volume and backups).
5. Set up proper secrets management — never commit `.env`.

## Troubleshooting

| Symptom | Likely cause | Fix |
|---------|-------------|-----|
| `Cannot connect to database` | Docker not running | `npm run db:up` or start Docker Desktop |
| Port 5433 is already in use | Another Postgres on host port 5433 | Change `ports: - "5434:5432"` in docker-compose.yml and update `DATABASE_URL` |
| Port 4000 is already in use | Another process on that port | Set `PORT=4001` in backend/.env |
| `relation "users" does not exist` | Migrations not run | `npm run migrate --workspace backend` |
| Frontend shows blank page | Vite not proxying /api | Check `vite.config.ts` has the proxy rule pointing to the backend port |
| CSV import returns 0 rows | File must be UTF-8 text | Re-encode the CSV as UTF-8 without BOM |
| AI returns "not implemented" | `AI_PROVIDER` is not "mock" | Set `AI_PROVIDER=mock` in backend/.env