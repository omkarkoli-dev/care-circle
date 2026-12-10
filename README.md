# CareCircle

**Your Health, Your Community, Our Care.**

CareCircle is a local-first, full-stack neighbourhood healthcare information and non-emergency community-assistance platform built with **React + Vite**, **Node.js + Express**, and **SQLite**. It runs completely on a local laptop with **zero paid APIs** and **zero required cloud infrastructure**.

> **Important Disclaimer:** CareCircle is a student prototype and community information platform. It is **not** a hospital, ambulance service, medical advice service, government portal, or emergency-response operator. For any medical emergency, contact official emergency services (**112** in India) directly.

---

## Key Features

- **Hospital & Clinic Directory (`/hospitals`)** — Search and filter local healthcare facilities by name, locality, type, and verification status, with click-to-call links enabled only for verified numbers and external map search links (no paid Maps API).
- **Emergency Help (`/emergency`)** — High-contrast, senior-friendly emergency contact cards with direct `tel:` links and clear non-emergency warnings.
- **Government Health Schemes (`/schemes`)** — Plain-language summaries of schemes (PM-JAY, Ayushman Vay Vandana, Maharashtra MJPJAY, NPHCE) with source URLs, last-verified dates, and official portal links.
- **Managed Community Assistance Workflow (`/community-help`, `/my-requests`, `/volunteer/dashboard`, `/admin/requests`)** — Residents submit non-emergency requests → Admins review and assign approved volunteers → Volunteers update task status → Residents track progress privately via non-sequential reference codes.
- **Health & Wellness Articles (`/wellness`)** — Educational articles with source references and review dates.
- **Personal Reminders (`/reminders`)** — Private, user-owned appointment and self-entered schedule reminders with optional graceful browser notifications.
- **Security & Privacy Built In** — `bcryptjs` password hashing, server-side SQLite sessions (`HttpOnly`, `SameSite=Lax`), CSRF protection (`X-CSRF-Token`), strict backend RBAC middleware, Zod input validation, Helmet security headers, rate limiting, and audit logs.

---

## Prerequisites

- **Node.js LTS** (v18 or higher)
- **npm** (v9 or higher)

---

## Quick Start (Local Setup)

### 1. Configure environment variables

Copy `.env.example` to `.env` in the project root:

```bash
cp .env.example .env
```

Open `.env` and replace `SESSION_SECRET` with a long random string (you can generate one with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`).

### 2. Install all dependencies

```bash
npm run install:all
```

### 3. Run database migrations and load synthetic demo data

```bash
npm run db:migrate
npm run db:seed
```

### 4. Start the frontend and backend

```bash
npm run dev
```

- **Frontend:** `http://localhost:5173`
- **Backend API:** `http://localhost:4000/api/v1`
- **Health Check:** `http://localhost:4000/api/v1/health`

---

## Synthetic Demo Accounts (After `npm run db:seed`)

All seeded accounts and sample hospital entries are **synthetic demonstration data**. Change passwords immediately or create your own accounts before any shared demo.

| Role | Email | Password | Notes |
|---|---|---|---|
| **Admin** | `admin@demo.carecircle.local` | `AdminDemo#2026` | Full admin dashboard access |
| **Resident A** | `asha.resident@demo.carecircle.local` | `ResidentDemo#2026` | Has sample requests and reminders |
| **Resident B** | `ramesh.resident@demo.carecircle.local` | `ResidentDemo#2026` | For testing resident data isolation |
| **Approved Volunteer** | `priya.volunteer@demo.carecircle.local` | `VolunteerDemo#2026` | Approved; has assigned sample task |
| **Pending Volunteer** | `rohan.pending@demo.carecircle.local` | `VolunteerDemo#2026` | Pending approval (blocked from dashboard) |

### Creating a New Admin Securely

Admin signup is disabled in the public UI. Provision a new admin locally via CLI:

```bash
npm run admin:create -- --name="Your Name" --email="admin@yourdomain.local" --password="YourStrongPassword#1"
```

---

## Testing & Maintenance Commands

```bash
# Run automated backend API, RBAC, CSRF, and workflow tests
npm test

# Reset the local SQLite database and reload synthetic demo data
# (Requires --confirm flag to prevent accidental data loss)
npm --prefix server run db:reset -- --confirm

# Build frontend for production preview
npm run build
```

---

## Deploying to Vercel (Multi-Service Project)

CareCircle v2.0 is configured in [vercel.json](vercel.json) as a multi-service Vercel project:
- **`client`** (`root: "client"`, `framework: "vite"`): Serves the React + Vite frontend at `/(.*)`.
- **`server`** (`root: "server"`, `framework: "express"`, `entrypoint: "src/server.js"`): Serves the Express REST API at `/api/(.*)`.

### Quick Deployment Steps
1. Push this repository to GitHub/GitLab/Bitbucket and import it in the **Vercel Dashboard** (or test locally with `vercel dev`).
2. Set the **Node.js Version** in Vercel Project Settings to **22.x** (or higher) so built-in `node:sqlite` is available without native compilation.
3. Add a `SESSION_SECRET` environment variable (at least 32 random characters) in Vercel Project Settings → Environment Variables.
4. Deploy — Vercel builds each service independently and routes `/api/*` to `server` and all other paths to `client`. On cold start, `server` initializes `/tmp/carecircle.db` with synthetic demo data.

> **Vercel SQLite Note:** On Vercel serverless functions, `/tmp/carecircle.db` is ephemeral across cold starts and separate lambda instances. This is ideal for live demos and prototype reviews; for persistent multi-user cloud storage, connect an external database such as Postgres or Turso.

---

## Project Structure

```text
carecircle/
├── client/          # React + Vite frontend (accessible senior-friendly UI)
├── server/          # Node.js + Express REST API + SQLite database & tests
├── data/seed/       # Clearly labelled synthetic demonstration seed data
├── docs/            # Project plan, architecture overview & demo walkthrough
├── .env.example     # Safe placeholder environment variables
├── .gitignore       # Excludes .env, SQLite DB files, uploads, logs, builds
└── package.json     # Root scripts to run/test/migrate/seed the full stack
```

See `docs/ARCHITECTURE.md` for database tables and API endpoints, and `docs/DEMO_WALKTHROUGH.md` for a 5–7 minute evaluation walkthrough.

---

## Sample-Data Disclaimer & Known Limitations

- **Sample Data:** Hospital listings prefixed with `[DEMO]` are synthetic placeholders marked `"Sample data — not verified"`. Click-to-call links are intentionally disabled on unverified demo records. Replace or add verified neighbourhood records via the Admin Dashboard after confirming official sources.
- **No Real-Time Availability:** CareCircle does not provide real-time hospital bed availability, live ambulance tracking, or emergency dispatch.
- **Scheme Eligibility:** Government health scheme summaries are educational only; official authorities determine eligibility and benefits.
- **Local SQLite Storage:** Data is stored locally in `server/database/carecircle.db` (ignored by Git) and is not synced to the cloud.
- **Prototype Notice:** Not production-hardened for real medical or sensitive personal health data without an independent security, privacy, and legal review.
