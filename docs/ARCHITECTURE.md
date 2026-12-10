# CareCircle Architecture Overview

## System Architecture

```text
Browser (React 18 + Vite, http://localhost:5173)
        |
        | HTTP / JSON (Vite dev proxy -> /api/v1/*) with HttpOnly Session Cookie + X-CSRF-Token
        v
Node.js + Express Backend (http://localhost:4000)
        |
        +---- Helmet Security Headers + Strict Origin CORS + Body Size Limit (100KB)
        +---- Express Session (Persistent SQLite Session Store)
        +---- CSRF Synchronizer Token Middleware (timingSafeEqual)
        +---- Rate Limiters (Auth & Request Creation)
        +---- RBAC Middleware (requireAuth, requireRole, requireApprovedVolunteer)
        +---- Zod Input Validation
        +---- Controllers & Transactional Services
        v
SQLite Local Database (server/database/carecircle.db — outside public web root)
```

## Database Tables (`server/database/schema.sql`)

| Table | Purpose |
|---|---|
| `users` | Resident, volunteer, and admin accounts (`password_hash` via bcryptjs, never plaintext) |
| `sessions` | Server-side persistent session records |
| `hospitals` | Neighbourhood hospitals, clinics, diagnostic centres (`is_demo`, `source_url`, `verified_at`) |
| `schemes` | Government health schemes with official portal URLs and review dates |
| `helplines` | Emergency and support helpline cards with region and source verification |
| `wellness_articles` | Educational health-awareness articles with sources and review dates |
| `volunteer_profiles` | Volunteer applications, skills, availability, and approval status (`pending`, `approved`, `rejected`, `suspended`) |
| `assistance_requests` | Non-emergency resident requests with random non-sequential `public_reference` codes |
| `assignments` | Links an assistance request to an approved volunteer and assigning admin |
| `request_status_history` | Immutable status transition log with safe notes |
| `reminders` | User-private appointment and self-entered schedule reminders |
| `audit_logs` | Non-sensitive admin and security action log (never logs passwords or tokens) |

## API Endpoints (`/api/v1`)

### Public Reference
- `GET /api/v1/health`
- `GET /api/v1/hospitals`, `GET /api/v1/hospitals/:slug`
- `GET /api/v1/schemes`, `GET /api/v1/schemes/:slug`
- `GET /api/v1/helplines`
- `GET /api/v1/articles`, `GET /api/v1/articles/:slug`

### Authentication & Profile
- `GET /api/v1/auth/csrf-token`
- `POST /api/v1/auth/register`
- `POST /api/v1/auth/login`
- `POST /api/v1/auth/logout`
- `GET /api/v1/auth/me`
- `PATCH /api/v1/auth/profile`
- `POST /api/v1/auth/change-password`

### Resident (Authenticated)
- `POST /api/v1/requests`
- `GET /api/v1/requests/mine`
- `GET /api/v1/requests/:id`
- `PATCH /api/v1/requests/:id/cancel`
- `GET /api/v1/reminders`, `POST /api/v1/reminders`, `PATCH /api/v1/reminders/:id`, `DELETE /api/v1/reminders/:id`

### Volunteer
- `POST /api/v1/volunteers/application`
- `GET /api/v1/volunteers/me`
- `GET /api/v1/volunteers/assignments` (approved volunteers only)
- `GET /api/v1/volunteers/assignments/:id` (approved volunteers only, own tasks only)
- `PATCH /api/v1/volunteers/assignments/:id/status` (valid transitions + report concern)

### Admin (Admin role enforced on server)
- `GET /api/v1/admin/dashboard`
- `GET /api/v1/admin/requests`, `PATCH /api/v1/admin/requests/:id/status`, `POST /api/v1/admin/requests/:id/assign`
- `GET /api/v1/admin/volunteers`, `PATCH /api/v1/admin/volunteers/:id/review`
- `GET/POST /api/v1/admin/hospitals`, `PATCH/DELETE /api/v1/admin/hospitals/:id`
- `GET/POST /api/v1/admin/schemes`, `PATCH/DELETE /api/v1/admin/schemes/:id`
- `GET/POST /api/v1/admin/helplines`, `PATCH/DELETE /api/v1/admin/helplines/:id`
- `GET/POST /api/v1/admin/articles`, `PATCH/DELETE /api/v1/admin/articles/:id`
- `GET /api/v1/admin/audit-logs`
