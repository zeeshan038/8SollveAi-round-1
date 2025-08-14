# AI SaaS Admin Dashboard

This repository contains a multi-tenant AI SaaS Admin Dashboard with a Node/Express backend (MySQL via Sequelize) and a React frontend.

- Backend path: `backend/`
- Frontend path: `frontend/` (current app inside `frontend/`)
- Tenant creation script: `backend/scripts/create-tenant.js`
- Postman collection: `docs/AI-SaaS.postman_collection.json`

## Prerequisites
- Node.js LTS (>= 18 recommended)
- npm or yarn
- MySQL server

## Getting Started

### 1) Backend setup

1. Copy environment file
   ```bash
   cd backend && cp .env.example .env
   ```
2. Edit `backend/.env` with your DB credentials and secrets (see variable descriptions below).
3. Install dependencies
   ```bash
   cd backend && npm install
   ```
4. Initialize database connection and optionally sync models
   - Enable schema sync by setting `SYNC_DB=true` (and `SYNC_ALTER=true` to alter existing tables) in `.env`.
5. (Optional) Seed a Super Admin
   - Set `SEED_SUPER_ADMIN=true` and configure `ROOT_TENANT_NAME`, `SUPER_ADMIN_EMAIL`, `SUPER_ADMIN_PASSWORD`.
6. Run the backend server
   ```bash
   npm run server
   ```
   The server starts on `http://localhost:5000` by default (configurable via `PORT`).

### 2) Frontend setup

1. Install dependencies
   ```bash
   cd frontend/my-project && npm install
   ```
2. Start the dev server
   ```bash
   cd frontend/my-project && npm run dev
   ```
   The app runs at `http://localhost:5173` (CORS origin is preconfigured in `backend/index.js`).

## Environment Variables (backend/.env)

See `backend/.env.example` for a ready-to-copy template. Key variables:

- Server
  - `PORT` — API port (default 5000)
  - `NODE_ENV` — `development` | `production`

- Database (MySQL by default)
  - `DB_HOST` — e.g. `localhost`
  - `DB_PORT` — e.g. `3306`
  - `DB_NAME`
  - `DB_USER`
  - `DB_PASS`
  - `DB_DIALECT` — default `mysql`
  - `SYNC_DB` — `true` to run `sequelize.sync()` at startup
  - `SYNC_ALTER` — `true` to run sync with `{ alter: true }`

- Auth & tokens
  - `JWT_SECRET` — Access token secret
  - `JWT_REFRESH_SECRET` — Refresh token secret

- Seeding (optional)
  - `SEED_SUPER_ADMIN` — `true` to seed a Super Admin
  - `ROOT_TENANT_NAME` — default `root`
  - `SUPER_ADMIN_EMAIL` — default `superadmin@example.com`
  - `SUPER_ADMIN_PASSWORD` — default `ChangeMe123!`

## Tenant Creation Script

A helper script exists at `backend/scripts/create-tenant.js`.

Usage:
```bash
node backend/scripts/create-tenant.js --name "tenantName"
```

Options:
- `--name` (required): The tenant name to create.

The script connects using the same `.env` credentials.

## API Overview

Base URL: `http://localhost:5000/api`

- Auth
  - `POST /user/login`
  - `POST /user/refresh`
  - `POST /user/logout` (requires Authorization header)
  - `POST /user/register` (requires Role: SuperAdmin)

- Tenants (requires Authorization header; SuperAdmin role)
  - `POST /tenant/create`
  - `GET /tenant/all`

- Notifications (requires Authorization header)
  - `POST /notifications/create` (SuperAdmin role)
  - `GET /notifications/all`
  - `PATCH /notifications/mark-all-read`
  - `PATCH /notifications/read/:id`
  - `PATCH /notifications/unread/:id`

Import the Postman collection in `docs/AI-SaaS.postman_collection.json` for ready-made requests.

## Scripts

- Backend
  - `npm start` — start API server

- Frontend (inside `frontend/my-project`)
  - `npm run dev` — start Vite dev server

## GitHub Repository

To initialize and push to GitHub:
```bash
git init
git add .
git commit -m "chore: initial project structure"
git branch -M main
git remote add origin <YOUR_GITHUB_REPO_URL>
git push -u origin main
```

## Notes
- CORS origin is set to `http://localhost:5173` in `backend/index.js`.
- Refresh token is set as an HTTP-only cookie `rt`; non-browser clients can pass `refreshToken` in the request body for `/user/refresh`.
