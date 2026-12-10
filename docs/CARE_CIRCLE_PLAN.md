# CareCircle --- Complete Project Plan & Antigravity Build Prompts

**Project theme:** CINNOVA --- Empowering Neighbourhood through Smart
Solutions\
**Project name:** CareCircle\
**Project type:** Local-first, full-stack neighbourhood healthcare
information and community-assistance website\
**Primary audience:** Senior citizens, families, residents and approved
community volunteers\
**Project status:** Planning and implementation specification\
**Important constraint:** No paid APIs, no paid services, no required
cloud infrastructure. The project must run locally on a laptop for
demonstration.

------------------------------------------------------------------------

## 1. Project overview

CareCircle is a neighbourhood healthcare-information and non-emergency
community-support platform. It brings together useful local healthcare
information and a structured way for residents to request practical
assistance.

The website is not a hospital, ambulance service, medical advice
service, government portal or emergency-response operator. It does not
diagnose, prescribe medicines, guarantee hospital availability,
determine scheme eligibility or dispatch emergency services.

### Problem statement

Healthcare information and local support are often scattered across
different sources. Residents---especially senior citizens and
families---may find it difficult to locate healthcare facilities,
understand government health schemes, find important helpline numbers or
get help with simple digital and appointment-related tasks. CareCircle
aims to make this information easier to discover in one accessible
neighbourhood platform and to coordinate safe, non-emergency assistance
through approved volunteers.

### Short explanation for a project presentation

"CareCircle is a neighbourhood healthcare information and senior citizen
support platform. It brings hospital and clinic information, emergency
contacts, government health-scheme guidance and health-awareness
resources together in one place. It also allows residents to request
non-emergency assistance and enables approved volunteers to respond
through a managed workflow. Our aim is to make reliable information and
local support easier to access, especially for senior citizens and
families."

### Main value

CareCircle is more than a static directory. Its central interactive
feature is the **community-assistance workflow**:

1.  A resident submits a non-emergency assistance request.
2.  The backend validates it and stores it in the database.
3.  An administrator reviews the request and, where appropriate, assigns
    an approved volunteer.
4.  The volunteer sees the assigned task and updates its status.
5.  The resident can track progress using a private request reference
    and appropriate verification.

------------------------------------------------------------------------

## 2. Scope and design principles

### Core principles

-   **Local-first:** Run the complete project on a local computer. A
    local demonstration must not depend on a cloud database.
-   **API-light:** Prefer our own backend endpoints and locally stored
    content. Do not depend on paid third-party APIs.
-   **Accessible:** Large readable text, high contrast, clear labels,
    keyboard support, simple language and mobile-friendly layouts.
-   **Privacy-conscious:** Collect only the information required for the
    feature. Do not collect medical records, diagnoses, prescriptions,
    Aadhaar numbers or unnecessary identity documents.
-   **Safe:** Clearly distinguish emergency information from
    non-emergency volunteer assistance.
-   **Honest data:** Label demonstration/sample data. Do not invent real
    hospital phone numbers, addresses, operating hours, scheme
    eligibility rules or official contacts.
-   **Maintainable:** Separate frontend, backend, database, seed data,
    validation and configuration.
-   **Demonstrable:** The app must have realistic end-to-end workflows
    that can be shown without an internet connection, apart from
    optional external links.

### Suggested first-release scope

Build the following as the complete first release:

1.  Home page and common navigation.
2.  Hospital and clinic directory, search, filters and detail pages.
3.  Emergency contacts page with click-to-call links.
4.  Government health-scheme information pages.
5.  Resident registration/login and profile.
6.  Community assistance request form and private tracking.
7.  Volunteer registration, approval and assigned-task dashboard.
8.  Admin dashboard for managing listings, schemes, volunteers and
    requests.
9.  Health and wellness educational articles.
10. Basic medicine/appointment reminders (local app reminders, not
    medical advice).

If development time is limited, finish items 1--8 first. Add reminders
and wellness articles after the core workflows work reliably.

### Explicitly out of scope for the first release

-   Online doctor consultation or diagnosis.
-   Prescription generation or medicine recommendations.
-   Emergency dispatch or ambulance booking.
-   Live ambulance tracking.
-   Real-time hospital bed availability.
-   Online payments.
-   Public social feed or public display of private requests.
-   AI diagnosis, AI triage or AI eligibility decisions.
-   Production deployment or multi-neighbourhood scaling.
-   Integration with government systems unless an official, free and
    documented integration is independently verified and approved.

------------------------------------------------------------------------

## 3. Users and permissions

Use role-based access control. Roles must be checked by the backend on
every protected request; hiding a button in the frontend is not
security.

### Resident

Can: - Browse public hospital, helpline, scheme and wellness
information. - Register and log in. - Create a non-emergency assistance
request. - View only their own requests and request status. - Create,
view, update and delete their own reminders. - Update limited profile
information and change password.

Cannot: - View another resident's private request or contact details. -
Approve volunteers or assign tasks. - Change their own role to volunteer
or admin.

### Volunteer

Can: - Register as a volunteer and submit details for review. - Log in
after approval. - View only tasks assigned to them (or a deliberately
designed pool of eligible tasks if the project later adopts that
workflow). - Accept or decline an assignment where allowed. - Update the
status of their own assigned tasks. - View only the minimum resident
contact information needed for an assigned task.

Cannot: - Approve themselves. - View all resident accounts or all
private requests. - Change another volunteer's tasks. - Provide medical
treatment, diagnosis or emergency response through the platform.

### Admin

Can: - Manage hospitals, clinics, scheme information, helplines and
wellness articles. - Review volunteer applications and approve/reject
them. - Review requests and assign approved volunteers. - Update request
status or resolve inappropriate requests. - View basic aggregate
statistics. - Export appropriate operational data if included.

Admin accounts must be provisioned securely. Do not provide a public
"Sign up as Admin" option.

------------------------------------------------------------------------

## 4. Website structure and navigation

Use a consistent header, footer, page title, breadcrumb/back navigation
and responsive mobile menu.

### Public navigation

-   Home
-   Hospitals & Clinics
-   Emergency Help
-   Health Schemes
-   Community Help
-   Health & Wellness
-   Login / Register

### Authenticated resident navigation

-   Home
-   Hospitals
-   Emergency
-   Health Schemes
-   Community Help
-   My Requests
-   My Reminders
-   My Profile
-   Logout

### Volunteer navigation

-   Volunteer Dashboard
-   My Assigned Requests
-   My Profile
-   Logout

### Admin navigation

-   Admin Dashboard
-   Requests
-   Volunteers
-   Hospitals
-   Schemes
-   Helplines
-   Wellness Articles
-   Logout

### Page-by-page specification

#### A. Home page (`/`)

Sections in this order:

1.  Header with CareCircle logo/name and navigation.
2.  Hero heading: **"Your Health, Your Community, Our Care."**
3.  Supporting text explaining the platform.
4.  Main buttons:
    -   Explore Hospitals → `/hospitals`
    -   Emergency Help → `/emergency`
    -   Request Assistance → `/community-help`
5.  Six service cards:
    -   Find Hospitals
    -   Emergency Contacts
    -   Government Health Schemes
    -   Community Assistance
    -   Health & Wellness
    -   My Reminders (login required)
6.  "How CareCircle Works" three-step explanation.
7.  Featured verified local healthcare listings (if available).
8.  Important helpline cards.
9.  Featured health-scheme links.
10. Footer with About, Contact, Privacy, Safety and disclaimer.

Do not display fake ratings, fake user counts or invented testimonials.

#### B. Hospitals & Clinics (`/hospitals`)

-   Search by facility name, locality or service.
-   Filter by facility type: government hospital, private hospital,
    clinic, diagnostic centre.
-   Optional filters: verified listing, available service.
-   Cards show name, facility type, locality, address and verified phone
    number (only if confirmed).
-   "View details" opens `/hospitals/:slug`.
-   "Call" uses a `tel:` link only when the number has been checked.
-   "Directions" may open an external map website using an ordinary
    address search link. No map API is required.
-   Show "Information last checked" and a "Report incorrect information"
    route/form if time permits.
-   Empty state: "No matching facilities found. Try another name or
    locality."

#### C. Hospital detail (`/hospitals/:slug`)

Show: - Name and type. - Address and locality. - Phone number, if
verified. - Website, if verified. - Services and departments, if
verified. - Opening/OPD hours, only if verified and dated. - Emergency
facilities, only if verified. - Last-verified date and source note. -
Call and directions actions. - Back to directory.

Never imply that a hospital is open or has a particular service unless
the stored information supports that claim.

#### D. Emergency Help (`/emergency`)

-   Keep the page very simple, readable and high contrast.
-   Show the all-India emergency number 112 prominently, after checking
    the current official source.
-   Other contact cards may be added only after confirming the service,
    geographic coverage, operating hours and current number from an
    official source.
-   Each card should include service name, number, what it is for,
    applicable region and source/last-checked date.
-   Use `tel:` links on supported devices.
-   Clearly say: "For an immediate emergency, contact official emergency
    services directly. Do not wait for a CareCircle volunteer."
-   Do not claim CareCircle receives or forwards emergency calls.

#### E. Government Health Schemes (`/schemes`)

Create information cards for relevant schemes, for example: - Ayushman
Bharat PM-JAY. - Ayushman Vay Vandana Card / senior-citizen coverage
information. - Maharashtra MJPJAY. - National Programme for Health Care
of the Elderly (NPHCE).

For each scheme, store and display: - Official scheme name. - Short
plain-language summary. - Geographic applicability. - Eligibility
overview, carefully paraphrased from official sources. - Benefits
overview. - Documents commonly requested (with a note that requirements
may vary). - How to check/apply using the official process. - Official
website/contact link. - Source URL and last-verified date. - Disclaimer:
CareCircle does not determine eligibility or guarantee benefits.

Do not hard-code scheme details as permanent facts without a source and
review date. Admin should be able to update the content.

#### F. Scheme detail (`/schemes/:slug`)

Show the complete scheme information, "Who may be eligible?", "What it
may cover", "How to check", "Documents to keep ready", official link and
last-verified date. Avoid promising that any individual qualifies.

#### G. Community Help landing page (`/community-help`)

Explain that this is for **non-emergency practical assistance only**.

Two prominent actions: - "I Need Help" → `/community-help/request`
(login required). - "I Want to Volunteer" → `/volunteer/register`.

Examples of allowed request categories: - Help finding a healthcare
facility. - Help understanding how to access an official online health
service. - Non-emergency appointment-booking guidance. - Help locating a
diagnostic centre. - General digital assistance for a senior citizen.

Not allowed: - Medical diagnosis/treatment. - Medicine administration or
handling prescriptions. - Emergency response. - Transporting a person in
an emergency. - Requests requiring a volunteer to handle cash, bank
credentials, OTPs, passwords or identity documents.

#### H. Request assistance form (`/community-help/request`)

Fields: - Category (required). - Short description (required; limit
length). - Locality/area (required). - Preferred contact method. -
Preferred time window (optional). - Contact number (use verified account
number or ask user to confirm it). - Consent checkbox explaining that
limited contact details will be shared with the assigned approved
volunteer.

Do not ask for diagnosis, medical history, Aadhaar, bank details,
passwords or OTPs.

After submission: - Backend validates the request. - Save it with a
random, non-sequential public reference code. - Show confirmation and
the reference code. - Redirect to `/my-requests/:id` or the My Requests
page.

#### I. My Requests (`/my-requests`)

-   Login required.
-   Show only requests belonging to the logged-in resident.
-   Show reference code, category, submission date and status.
-   Status sequence: Pending Review → Approved → Assigned → In Progress
    → Completed. Also support Rejected/Cancelled where appropriate.
-   Request details page shows status history and safe notes.
-   Do not expose volunteer or resident private details to unauthorised
    users.

Private tracking should require login. If an unguessable tracking token
is used instead, store only a hash of it, make it revocable and
rate-limit attempts. Do not use a simple sequential ID as a secret.

#### J. Volunteer registration (`/volunteer/register`)

Fields: - Full name. - Email or mobile number (only what the project
needs). - Locality. - Assistance categories they can support. -
Availability. - Short motivation/experience text. - Consent to volunteer
code of conduct and privacy notice.

Do not collect Aadhaar, bank information, medical records or unnecessary
identity documents. Explain that registration does not mean automatic
approval.

Volunteer status: Pending → Approved or Rejected/Suspended.

#### K. Volunteer dashboard (`/volunteer/dashboard`)

-   Approved volunteers only.
-   Show assigned tasks and their status.
-   Task details contain minimum necessary resident contact details.
-   Actions: Accept (if applicable), Start, Mark Completed, Report a
    Concern.
-   Record status changes in an audit/status-history table.
-   Do not allow volunteers to assign tasks to themselves or access all
    requests.

#### L. Admin login (`/admin/login`) and dashboard (`/admin`)

Admin login should be separate or clearly role-restricted. Admin
accounts are seeded/created using a secure setup command or
environment-based initial credential, then password is changed
immediately.

Dashboard widgets: - New requests. - Pending volunteer approvals. -
Assigned requests. - Completed requests. - Total active hospital
listings.

Admin pages: - `/admin/requests` - `/admin/volunteers` -
`/admin/hospitals` - `/admin/schemes` - `/admin/helplines` -
`/admin/articles`

All create/edit/delete actions must be authorised on the server and
validated.

#### M. Health & Wellness (`/wellness`)

Categories: - Healthy ageing. - Nutrition and hydration. - Physical
activity and fall prevention. - Preventive check-ups. - General
awareness about common conditions (non-diagnostic). - Digital health
literacy.

Article details (`/wellness/:slug`) should include author/source,
reviewed date, educational disclaimer and official references. Avoid
prescribing medicines or providing individualised medical advice.

#### N. My Reminders (`/reminders`)

-   Login required.
-   Create, edit, complete and delete personal reminders.
-   Types: appointment, medicine schedule entered by the user, health
    check-up, other.
-   Store title, date/time, optional note and completion state.
-   Do not suggest a medicine or dose.
-   Reminders are convenience tools, not a substitute for medical
    instructions.
-   For local demo, reminders can be displayed in the app. Browser
    notifications are optional and may not work if the browser is
    closed.

#### O. Authentication and profile

-   Register/login/logout.
-   Password hashing using a modern password-hashing library (Argon2id
    preferred; bcrypt is an acceptable fallback).
-   Server-side session management.
-   Profile edit with minimal fields.
-   Change password.
-   Account deletion/deactivation process if included.
-   Role checks on every protected backend endpoint.

------------------------------------------------------------------------

## 5. User journeys and button destinations

  Starting page         Button/action         Destination/result
  --------------------- --------------------- -------------------------------------------
  Home                  Explore Hospitals     `/hospitals`
  Home                  Emergency Help        `/emergency`
  Home                  View Schemes          `/schemes`
  Home                  Request Assistance    `/community-help`
  Hospitals             View Details          `/hospitals/:slug`
  Hospital details      Call                  `tel:<verified-number>`
  Hospital details      Directions            External address search link
  Schemes               Read More             `/schemes/:slug`
  Community Help        I Need Help           Login, then request form
  Community Help        I Want to Volunteer   `/volunteer/register`
  Request form          Submit                Save request, show confirmation/reference
  Resident dashboard    My Requests           `/my-requests`
  Resident dashboard    My Reminders          `/reminders`
  Volunteer dashboard   View Task             Assigned task detail
  Volunteer dashboard   Update Status         Backend status update
  Admin dashboard       Manage Hospitals      `/admin/hospitals`
  Admin dashboard       Manage Requests       `/admin/requests`
  Header                Login                 `/login`
  Header                Register              `/register`

------------------------------------------------------------------------

## 6. Data plan --- exactly what information the project will use

The project should separate **reference information** (hospitals,
schemes, helplines, articles) from **user-generated operational data**
(accounts, requests, assignments, reminders).

### A. Reference data

#### Hospitals

Suggested fields: - `id` - `name` - `slug` - `facility_type` -
`address` - `locality` - `city` - `state` - `pincode` (optional) -
`phone` - `website_url` (optional) - `services` (normalised relation or
JSON) - `opening_hours_text` (optional) - `emergency_facility_note`
(optional) - `source_url` - `verified_at` - `is_published` -
`created_at` - `updated_at`

Data source: - Official hospital website/contact page. - Government
health facility directories. - Official district/municipal health
department pages. - Direct confirmation from the facility where
possible.

Start with a small, manageable number of facilities in the chosen
demonstration locality. The locality is configurable; do not assume one
until the project owner confirms it. Do not scrape websites or copy
third-party directories without checking their terms and data quality.

#### Health schemes

Suggested fields: - `id`, `name`, `slug`, `summary` -
`geographic_scope` - `eligibility_summary` - `benefits_summary` -
`documents_summary` - `how_to_apply` - `official_url` -
`official_contact` - `source_url` - `verified_at` - `is_published`

Data source: official National Health Authority, Ministry of Health and
Family Welfare, Maharashtra Public Health Department and scheme-specific
official portals.

#### Helplines

Suggested fields: - `id`, `service_name`, `phone_number` - `purpose` -
`region` - `operating_hours` - `source_url` - `verified_at` -
`is_published`

Only publish a number after confirming it on an official source. The 112
national emergency number should be checked against the official
Emergency Response Support System source. Do not rely on old blog posts
or social-media graphics.

#### Wellness articles

Suggested fields: - `id`, `title`, `slug`, `category`, `summary`,
`body` - `source_urls` - `reviewed_at` - `is_published`

Use original plain-language summaries based on reliable official health
sources. Do not copy full articles.

### B. User and operational data

#### Users

-   `id` (UUID)
-   `full_name`
-   `email` (nullable if mobile-only login is selected)
-   `phone` (nullable if email-only login is selected)
-   `password_hash`
-   `role` (`resident`, `volunteer`, `admin`)
-   `account_status`
-   `created_at`
-   `updated_at`
-   `last_login_at`

Never store plaintext passwords.

#### Volunteer profiles

-   `user_id`
-   `locality`
-   `skills_categories`
-   `availability`
-   `application_status`
-   `reviewed_by`
-   `reviewed_at`
-   `created_at`

#### Assistance requests

-   `id` (UUID)
-   `public_reference` (random, non-sequential)
-   `resident_user_id`
-   `category`
-   `description`
-   `locality`
-   `preferred_contact_method`
-   `preferred_time`
-   `status`
-   `created_at`
-   `updated_at`
-   `closed_at`

Do not store detailed medical information. Keep resident phone/email in
the user record and expose it only to authorised roles when necessary.

#### Assignments

-   `id`
-   `request_id`
-   `volunteer_user_id`
-   `assigned_by_admin_id`
-   `assignment_status`
-   `assigned_at`
-   `accepted_at`
-   `completed_at`

#### Request status history

-   `id`
-   `request_id`
-   `changed_by_user_id`
-   `old_status`
-   `new_status`
-   `safe_note`
-   `created_at`

#### Reminders

-   `id`
-   `user_id`
-   `title`
-   `reminder_type`
-   `reminder_datetime`
-   `note`
-   `is_completed`
-   `created_at`
-   `updated_at`

#### Audit logs (recommended)

-   `id`
-   `actor_user_id`
-   `action`
-   `entity_type`
-   `entity_id`
-   `created_at`

Do not put passwords, session IDs, tokens, OTPs or sensitive personal
data in logs.

### C. Demonstration data

-   Create clearly labelled sample records for local demonstration.
-   Prefix fake entries with `DEMO` or show a visible "Sample data ---
    not verified" badge.
-   Do not invent real hospital contact details.
-   Keep sample seed data in a separate file from verified reference
    data.
-   Provide an admin workflow to add verified local information later.
-   Include a "last verified" date and source for each published
    hospital, helpline and scheme entry.

------------------------------------------------------------------------

## 7. Technology architecture

### Recommended stack

  -----------------------------------------------------------------------
  Layer                   Choice                  Reason
  ----------------------- ----------------------- -----------------------
  Frontend                React + Vite            Component-based UI and
                                                  quick local development

  Styling                 CSS modules or plain    Lightweight and easy to
                          CSS                     customise

  Backend                 Node.js + Express       Straightforward REST
                                                  API

  Database                SQLite                  Local file database; no
                                                  paid cloud service

  Database access         Prisma or               Use one approach
                          better-sqlite3          consistently

  Validation              Zod or                  Validate all incoming
                          express-validator       data

  Authentication          Server-side sessions    Secure role-based
                                                  access

  Password hashing        Argon2id or bcrypt      Never store plaintext
                                                  passwords

  Testing                 Vitest + Supertest (or  Test frontend/backend
                          equivalent)             workflows

  Version control         Git                     Track changes

  API documentation       Local OpenAPI/Swagger   Developer/testing
                          optional                convenience
  -----------------------------------------------------------------------

**Important:** Antigravity should inspect the existing project before
selecting or changing libraries. Do not mix multiple database ORMs or
authentication approaches.

### Architecture diagram

``` text
Browser (React + Vite)
        |
        | HTTP requests to same local origin / configured API base
        v
Node.js + Express backend
        |
        +---- Authentication + session middleware
        |
        +---- Role/permission checks
        |
        +---- Input validation + business rules
        |
        +---- Services / controllers
        |
        v
SQLite database (local file)
        |
        +---- users
        +---- hospitals
        +---- schemes
        +---- helplines
        +---- volunteer_profiles
        +---- assistance_requests
        +---- assignments
        +---- request_status_history
        +---- reminders
        +---- wellness_articles
        +---- audit_logs
```

The browser must not connect directly to SQLite. All database access
goes through the backend.

### Suggested project folder structure

``` text
carecircle/
├── client/
│   ├── public/
│   │   ├── images/
│   │   └── icons/
│   └── src/
│       ├── assets/
│       ├── components/
│       ├── layouts/
│       ├── pages/
│       ├── features/
│       ├── hooks/
│       ├── services/
│       ├── styles/
│       ├── utils/
│       └── main.jsx
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── controllers/
│   │   ├── services/
│   │   ├── validators/
│   │   ├── repositories/
│   │   ├── utils/
│   │   └── app.js
│   ├── prisma/ or database/
│   └── tests/
├── data/
│   ├── seed/
│   └── uploads/
├── docs/
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

Adapt this structure if the chosen database library requires a different
layout. Do not create empty folders that are never used.

------------------------------------------------------------------------

## 8. Free-only and API policy

### Required policy

-   No paid APIs.
-   No paid SaaS dependency.
-   No API key should be necessary for core functionality.
-   The complete local demo must work without external API calls.
-   External official websites are links for users to visit; they are
    not required runtime APIs.
-   Do not put any secret or private key in frontend code.
-   Do not use a service merely because it has a free trial. Confirm
    that the required use remains free and does not require a payment
    method.

### Preferred no-API implementation

  Feature                Implementation
  ---------------------- ---------------------------------------------
  Hospital search        Search SQLite records using backend query
  Hospital filters       SQL filters
  Scheme information     Local SQLite content managed by admin
  Emergency contacts     Locally stored, verified records
  Community requests     Our own Express endpoints
  Volunteer assignment   Our own backend workflow
  Reminders              SQLite records and in-app display
  Images                 Local project assets
  Maps/directions        Ordinary external map search link; optional
  Icons                  Local SVG/icon package
  Authentication         Our own backend and sessions

### Optional free services --- only if later approved

-   OpenStreetMap-based map display may be considered, but do not assume
    every public tile/geocoding service permits unlimited use. Respect
    attribution, usage policies and rate limits.
-   Browser geolocation is a browser capability, not a paid API, but
    must be optional and require user permission. A manual locality
    search must always be available.
-   Email notifications are not needed for the first local version. Do
    not use a paid email provider.
-   Browser notifications are optional and must gracefully fail if
    unsupported or permission is denied.

The project must remain useful if all external services are unavailable.

------------------------------------------------------------------------

## 9. Backend API design

These are our own local backend endpoints, not paid third-party APIs.
Use a consistent `/api/v1` prefix and JSON responses.

### Public reference endpoints

``` text
GET    /api/v1/hospitals
GET    /api/v1/hospitals/:slug
GET    /api/v1/schemes
GET    /api/v1/schemes/:slug
GET    /api/v1/helplines
GET    /api/v1/articles
GET    /api/v1/articles/:slug
```

### Authentication endpoints

``` text
POST   /api/v1/auth/register
POST   /api/v1/auth/login
POST   /api/v1/auth/logout
GET    /api/v1/auth/me
POST   /api/v1/auth/change-password
```

### Resident endpoints

``` text
POST   /api/v1/requests
GET    /api/v1/requests/mine
GET    /api/v1/requests/:id
POST   /api/v1/reminders
GET    /api/v1/reminders
PATCH  /api/v1/reminders/:id
DELETE /api/v1/reminders/:id
```

### Volunteer endpoints

``` text
POST   /api/v1/volunteers/application
GET    /api/v1/volunteers/me
GET    /api/v1/volunteers/assignments
GET    /api/v1/volunteers/assignments/:id
PATCH  /api/v1/volunteers/assignments/:id/status
```

### Admin endpoints

``` text
GET    /api/v1/admin/dashboard
GET    /api/v1/admin/requests
PATCH  /api/v1/admin/requests/:id/status
POST   /api/v1/admin/requests/:id/assign
GET    /api/v1/admin/volunteers
PATCH  /api/v1/admin/volunteers/:id/review
POST   /api/v1/admin/hospitals
PATCH  /api/v1/admin/hospitals/:id
DELETE /api/v1/admin/hospitals/:id
POST   /api/v1/admin/schemes
PATCH  /api/v1/admin/schemes/:id
POST   /api/v1/admin/helplines
PATCH  /api/v1/admin/helplines/:id
POST   /api/v1/admin/articles
PATCH  /api/v1/admin/articles/:id
```

Implement only the endpoints needed by the pages. Do not create fake
endpoints that return hard-coded success. Use correct HTTP status codes
and consistent error responses.

------------------------------------------------------------------------

## 10. Security and privacy requirements --- mandatory

Security must be implemented from the beginning, not added at the end.

### A. Environment variables and `.gitignore`

-   Keep secrets only in local `.env` files.
-   Commit `.env.example` with placeholder values only.
-   Add `.env`, `.env.*` and secret files to `.gitignore`, while
    allowing `.env.example`.
-   Keep server secrets in the server environment, not in Vite
    variables.
-   Never use `VITE_` for secrets; Vite exposes `VITE_` variables to
    browser code.
-   Never commit database files containing real user data, uploaded
    private files, session stores, backups or logs.
-   Do not paste real passwords, secret keys or tokens into Antigravity
    prompts, source code, screenshots or Git commits.

Example root `.gitignore`:

``` gitignore
# Environment and secrets
.env
.env.*
!.env.example
!.env.*.example

# Dependencies and builds
node_modules/
dist/
build/

# Local database and private runtime data
*.db
*.sqlite
*.sqlite3
data/private/
data/uploads/
server/uploads/

# Logs and temporary files
*.log
logs/
tmp/
temp/

# Local secrets and certificates
*.pem
*.key
*.p12
*.pfx

# Editor / OS
.vscode/
.idea/
.DS_Store
Thumbs.db
```

If the project needs to ship harmless demo images or seed files, keep
them in a separate tracked folder. Do not ignore all `data/` if it
contains intentional public seed data; ignore only private runtime data.

Example `.env.example` (placeholders only):

``` dotenv
NODE_ENV=development
PORT=4000
DATABASE_URL=file:./dev.db
SESSION_SECRET=replace-with-a-long-random-secret
APP_ORIGIN=http://localhost:5173
SESSION_COOKIE_SECURE=false
```

Create a real `.env` locally. Generate a strong random `SESSION_SECRET`
locally. Do not copy the placeholder into production. For a
localhost-only HTTP demo, `SESSION_COOKIE_SECURE=false` may be required;
use secure cookies over HTTPS if deployed.

### B. Passwords and authentication

-   Hash passwords using Argon2id or bcrypt with a suitable work factor.
-   Never store or log plaintext passwords.
-   Use server-side sessions with a random session ID.
-   Store session data server-side; use a persistent SQLite session
    store for the local app if appropriate.
-   Cookies should use `HttpOnly`, `SameSite=Lax` or stricter, and
    `Secure` when HTTPS is used.
-   Regenerate session ID after login and privilege changes.
-   Destroy session on logout.
-   Add login rate limiting and generic login errors.
-   Do not reveal whether a particular email/phone exists during login.
-   Protect against session fixation.
-   Admin account creation must be a controlled setup process, not
    public registration.
-   Do not rely on frontend role checks; enforce roles on backend
    routes.

### C. CSRF, CORS and request security

-   Use CSRF protection for cookie-authenticated state-changing
    requests.
-   If frontend and backend are served from the same origin, keep the
    configuration simple.
-   If separate local development ports are used, allow only the exact
    configured frontend origin; never use permissive credentialed CORS
    with `*`.
-   Use security headers (for example, Helmet).
-   Set request body size limits.
-   Validate and sanitise all user input.
-   Use parameterised database queries or ORM-safe query APIs.
-   Avoid constructing SQL by concatenating user input.
-   Rate-limit login, registration, request creation and public tracking
    endpoints.
-   Use generic error messages in production; do not expose stack traces
    or SQL details to users.

### D. File uploads

File uploads are optional. The first version can omit them.

If enabled: - Allow only a small set of image formats (JPEG, PNG,
WebP). - Verify file content/type, not just extension. - Set a strict
file size limit. - Generate random server-side filenames. - Do not trust
the original filename. - Store files outside executable/static code
directories where possible. - Never allow HTML, JavaScript, SVG or
executable uploads. - Do not expose private uploads publicly. - Validate
authorisation before serving a private file. - Consider removing image
uploads from assistance requests if they add risk without clear benefit.

### E. Data minimisation and privacy

-   Do not collect Aadhaar, PAN, bank details, passwords, OTPs, full
    medical histories or prescriptions.
-   Do not request detailed diagnoses in community-help forms.
-   Explain why a phone number is needed and who may see it.
-   Only assigned approved volunteers may see the minimum contact
    information needed for a task.
-   Do not publish residents' names, phone numbers or request
    descriptions on public pages.
-   Add a privacy notice and consent before sharing contact details with
    an assigned volunteer.
-   Provide a way for a user to request account deletion or data removal
    for the local demo.
-   Keep audit logs free of secrets and unnecessary personal
    information.

### F. Local database protection

-   Keep the SQLite database outside the public frontend folder.
-   Do not serve the database file through Express static hosting.
-   Use filesystem permissions appropriate to the operating system.
-   Back up the database securely and do not commit real-data backups.
-   Use transactions for multi-step operations such as assigning a
    volunteer and updating request status.
-   Use migrations or a documented schema setup.
-   Use synthetic data for evaluation.

### G. Security testing

Test at least: - Resident cannot access admin pages/endpoints. -
Volunteer cannot view another volunteer's assigned requests. - Resident
cannot view another resident's requests. - Unapproved volunteer cannot
access volunteer dashboard. - Invalid/oversized input is rejected. - SQL
injection-like input is safely treated as data. - Login rate limiting
works. - Logout invalidates the session. - CSRF protection is active for
state-changing requests. - `.env` and database files are not served or
committed. - Private uploads, if any, cannot be accessed by guessing a
URL.

------------------------------------------------------------------------

## 11. Accessibility and user experience

Design for older adults and users with limited digital confidence.

-   Body text should be comfortably readable (aim for 16--18px).
-   Buttons should be large, clearly labelled and easy to tap.
-   Avoid tiny icons without text labels.
-   Use strong contrast and do not communicate status using colour
    alone.
-   Use plain language and short instructions.
-   Use visible form labels, not placeholder-only labels.
-   Show helpful validation errors next to fields.
-   Support keyboard navigation and visible focus states.
-   Add alt text to meaningful images.
-   Use responsive layouts for mobile, tablet and desktop.
-   Avoid flashing content, unnecessary animation and clutter.
-   Provide a text alternative for every icon-based action.
-   Ensure emergency contact details are prominent but not misleading.

Suggested visual style: clean white background, calm green/teal primary
colour, dark readable text, restrained accent colour, rounded cards and
consistent spacing. Avoid an overly playful look.

------------------------------------------------------------------------

## 12. Development phases and Antigravity prompts

**Important working rule:** Antigravity should not attempt to generate
the whole website in one prompt. Give it one phase at a time. Review the
files and run the project after each phase. Commit or back up a working
phase before moving to the next.

Before using the prompts: 1. Create a folder named `carecircle`. 2. Open
that folder in Antigravity. 3. Save this plan as
`docs/CARE CIRCLE PLAN.md` or keep it available as project context. 4.
Ask Antigravity to inspect this plan and follow it as the source of
truth. 5. Do not provide real credentials or private information in
prompts.

### Phase 0 --- Project discovery and implementation plan

**Prompt to Antigravity:**

``` text
You are helping me build CareCircle, a local-first full-stack neighbourhood healthcare information and non-emergency community-assistance website.

Read the complete CareCircle project plan in docs/CARE_CIRCLE_PLAN.md (or the plan file I provide) before making changes. Treat it as the source of truth.

Do NOT build the entire website now. Do NOT skip phases. First inspect the current workspace, identify whether it is empty or contains existing work, and report:
1. Proposed frontend/backend/database architecture.
2. Exact folder structure.
3. Dependencies and why each is needed.
4. Database approach and migration strategy.
5. Authentication/session strategy.
6. Security risks and how you will address them.
7. The first phase's exact files to create.

Constraints:
- Local-first and fully demonstrable on one laptop.
- No paid APIs or paid services.
- No required external API for core functionality.
- React + Vite frontend, Node.js + Express backend, SQLite database unless you identify a strong compatibility reason to adjust.
- Never put secrets in frontend code.
- Use .env for server secrets and .gitignore to exclude private files.
- Use .env.example with placeholders only.
- Enforce permissions on the backend.
- Do not invent real hospital contacts or scheme information.

Ask me before making a major architecture change. For now, provide the plan and wait for my approval.
```

**My action after Phase 0:** Review the architecture. Confirm the folder
structure and stack. Do not let Antigravity start all modules at once.

### Phase 1 --- Scaffold frontend and backend

**Prompt:**

``` text
Implement Phase 1 only for CareCircle, following the approved project plan.

Create a clean React + Vite frontend and Node.js + Express backend. Set up development scripts so both can run locally. Add a health-check endpoint such as GET /api/v1/health. Add a basic frontend shell with a responsive header, footer, routing, and a simple home placeholder.

Requirements:
- Keep client and server code separated.
- Use environment configuration on the server.
- Create .env.example with placeholder values.
- Create a correct .gitignore that excludes .env, private databases, uploads, logs, dependencies and build output, while allowing .env.example.
- Never put secrets in VITE_ variables or frontend files.
- Add a README with exact install and run commands.
- Add basic error handling and security headers.
- Do not build business modules yet.
- Do not add paid API integrations.

At the end, list every file created/changed, commands to run, and tests performed. Run the app and fix startup errors before finishing.
```

**My action after Phase 1:** - Install Node.js LTS if it is not already
installed. - Open the project terminal. - Run the install command
Antigravity documents. - Run frontend and backend development
commands. - Open the local URL in a browser. - Confirm the homepage
shell loads and `/api/v1/health` responds. - Check that `.env` is
ignored by Git.

### Phase 2 --- Database schema and seed data

**Prompt:**

``` text
Implement Phase 2 only: SQLite database setup for CareCircle.

Read the project plan. Use one database library consistently. Create migrations/schema for:
users, hospitals, schemes, helplines, wellness_articles, volunteer_profiles, assistance_requests, assignments, request_status_history, reminders and audit_logs.

Requirements:
- Use UUIDs or similarly unguessable internal identifiers where appropriate.
- Add foreign keys, indexes, uniqueness constraints and timestamps.
- Store password_hash only, never plaintext passwords.
- Use appropriate status constraints/enums.
- Keep the SQLite file outside the public frontend directory.
- Create a seed process with clearly labelled synthetic demo data.
- Do not invent real hospital phone numbers or claim sample records are verified.
- Add source_url and verified_at fields to public reference data.
- Add migration and seed commands to README.
- Ensure database files are ignored by Git.
- Add tests for schema creation and important constraints.

Do not build the UI or all API routes in this phase. Run migrations and seed locally, then report the tables and commands.
```

**My action after Phase 2:** - Run migrations and seed commands. -
Inspect the SQLite database using a local SQLite viewer if desired. -
Confirm tables and sample records exist. - Confirm the database file is
ignored by Git. - Keep real personal data out of the demo database.

### Phase 3 --- Authentication, sessions and role permissions

**Prompt:**

``` text
Implement Phase 3 only: secure authentication and role-based authorisation.

Create resident and volunteer registration/login/logout and GET current-user functionality. Admin must be provisioned through a secure local setup command or controlled environment-based bootstrap, never public admin signup.

Requirements:
- Hash passwords with Argon2id or bcrypt.
- Use server-side sessions and a persistent local session store where appropriate.
- Use HttpOnly, SameSite cookies; Secure cookies when HTTPS is used.
- Regenerate session after login and destroy it on logout.
- Add CSRF protection for cookie-authenticated state-changing routes.
- Add login/registration rate limits.
- Validate all fields on the server.
- Enforce resident, approved-volunteer and admin permissions in backend middleware.
- Do not trust role values sent by the browser.
- Never log passwords, session IDs or tokens.
- Add tests for login, logout, role access, unapproved volunteers and unauthorised access.
- Document how to create the first admin securely and change the initial password.

Do not implement hospital or community-help modules yet. Report security controls and test results.
```

**My action after Phase 3:** - Create the local `.env` and generate a
strong random session secret. - Follow the documented secure
admin-bootstrap process. - Register a resident and volunteer test
account. - Test login/logout and role restrictions. - Never use a real
password that you use elsewhere.

### Phase 4 --- Public pages: home, hospitals, schemes and helplines

**Prompt:**

``` text
Implement Phase 4 only: public information pages and their backend read endpoints.

Build:
1. Home page with CareCircle introduction and clear service cards.
2. Hospital directory with search, locality and facility-type filters.
3. Hospital details page.
4. Emergency contacts page.
5. Health scheme listing and scheme details pages.

Backend:
- GET /api/v1/hospitals and /:slug
- GET /api/v1/schemes and /:slug
- GET /api/v1/helplines

Requirements:
- Use database records, not hard-coded frontend arrays.
- Search/filter input must be validated and safely parameterised.
- Display a visible demo/unverified label for synthetic records.
- Display source and last-verified date for published real information.
- Use click-to-call only for verified numbers.
- Use external official links for scheme application/eligibility.
- Do not claim real-time hospital availability or scheme eligibility.
- No paid APIs and no required maps API.
- Use local images/assets where possible; add descriptive alt text.
- Make all pages responsive and accessible to senior citizens.
- Add loading, empty and error states.
- Test all routes and filters.

Do not implement volunteer or admin management in this phase.
```

**My action after Phase 4:** - Collect a small set of real hospital
details from official sources for the chosen locality. - Verify each
phone number, address and service before publishing it. - Save image
assets locally and check their licence. - Add official scheme source
links and review dates. - Keep sample data clearly marked until
verified.

### Phase 5 --- Community assistance request workflow

**Prompt:**

``` text
Implement Phase 5 only: resident community-assistance workflow.

Build:
- Community Help landing page.
- Login-protected request form.
- Resident My Requests page and request detail/status page.
- Backend create/list/detail endpoints for the logged-in resident.

Allowed categories:
- Finding a healthcare facility.
- Non-emergency appointment guidance.
- Finding a diagnostic centre.
- Help accessing an official online health service.
- General digital assistance for a senior citizen.

Requirements:
- State clearly that the service is not for medical emergencies or treatment.
- Validate and limit request descriptions.
- Do not collect diagnosis, medical history, prescriptions, Aadhaar, bank details, OTPs or passwords.
- Store requests in SQLite.
- Generate random non-sequential public references; do not expose sequential database IDs as secret tracking codes.
- Residents may view only their own requests.
- Use a status history table.
- Add consent explaining that limited contact details may be shared with an approved assigned volunteer.
- Add rate limiting and safe error messages.
- Test that one resident cannot access another resident's request.
- Do not assign volunteers automatically yet.

Finish with a working end-to-end resident request and tracking demo.
```

**My action after Phase 5:** - Register two resident test accounts. -
Create a request from each account. - Confirm each account can see only
its own request. - Try an invalid or oversized form submission and
confirm it is rejected. - Verify the emergency warning is visible.

### Phase 6 --- Volunteer registration, approval and assignment

**Prompt:**

``` text
Implement Phase 6 only: volunteer workflow.

Build:
- Volunteer registration/application page.
- Admin volunteer approval/rejection screen.
- Approved volunteer dashboard.
- Assigned task details and status updates.

Requirements:
- New volunteers start with Pending status.
- Only admins can approve, reject or suspend volunteers.
- Only approved volunteers can access volunteer routes.
- Admin assigns a request to a volunteer.
- A volunteer can see only their own assigned tasks.
- A volunteer can update only tasks assigned to them and only through valid status transitions.
- Residents see their own request status updates.
- Record assignment and status history.
- Share only the minimum resident contact information needed for an assigned task.
- Do not allow volunteers to handle money, OTPs, passwords, bank details, identity documents or medical treatment.
- Add a report-concern action.
- Add backend permission tests for every role.
- Use database transactions for assignment and status updates.

Do not expose all requests to every volunteer. Complete and test one full resident → admin → volunteer → resident workflow.
```

**My action after Phase 6:** - Submit a volunteer application. - Log in
as admin and approve it. - Create a resident request. - Assign it to the
approved volunteer. - Log in as volunteer and update status. - Log back
in as resident and confirm the status changed. - Test that an unapproved
volunteer cannot access tasks.

### Phase 7 --- Admin management dashboard

**Prompt:**

``` text
Implement Phase 7 only: admin dashboard and content management.

Build admin pages for:
- Dashboard overview.
- Assistance requests.
- Volunteer approvals.
- Hospital listings.
- Health schemes.
- Helplines.
- Wellness articles.

Requirements:
- Every admin endpoint must enforce admin role on the backend.
- Add create, read, update and delete operations where appropriate.
- Validate all fields on the server.
- Add source_url and verified_at management for public health information.
- Mark entries as draft/published.
- Ask for confirmation before destructive actions.
- Add audit logs for important admin actions without recording secrets.
- Dashboard statistics must come from database queries.
- Do not use fake hard-coded analytics.
- Add tests for admin permissions and CRUD operations.

Do not expose private resident information unnecessarily. Complete and test each admin workflow.
```

**My action after Phase 7:** - Add one hospital record and edit it. -
Add or update a scheme record and source date. - Add a helpline only
after official verification. - Approve/reject a volunteer. - Assign a
request and inspect the audit/status history. - Check that a resident
cannot access admin pages or endpoints.

### Phase 8 --- Wellness content and reminders

**Prompt:**

``` text
Implement Phase 8 only: health-awareness articles and personal reminders.

Build:
- Wellness listing and article detail pages.
- Resident reminders page.
- Create/edit/complete/delete reminder actions.

Requirements:
- Articles are educational, not diagnostic or prescriptive.
- Store article sources and reviewed date.
- Do not copy entire external articles.
- Users can access only their own reminders.
- Reminder fields: title, type, date/time, optional note, completed status.
- Do not recommend medicines or doses.
- Clearly state that reminders do not replace professional instructions.
- Browser notifications are optional and must fail gracefully if unavailable or denied.
- No paid notification service.
- Add tests for ownership and CRUD operations.
```

**My action after Phase 8:** - Add a test wellness article with an
official source. - Create, edit and complete a reminder. - Confirm one
resident cannot see another resident's reminders. - Test the app without
granting browser notification permission.

### Phase 9 --- UI polish, accessibility and responsive design

**Prompt:**

``` text
Implement Phase 9 only: visual refinement and accessibility review across the existing CareCircle app.

Design direction:
- Clean healthcare style.
- White background with calm green/teal accents.
- Dark readable text.
- Large buttons and clear headings.
- Consistent cards, spacing and navigation.
- Friendly but professional appearance.

Requirements:
- Mobile, tablet and desktop responsive layouts.
- Readable font sizes and strong contrast.
- Keyboard navigation and visible focus.
- Labels for all form fields.
- Helpful validation and error messages.
- Alt text for meaningful images.
- Status must not rely on colour alone.
- Add accessible menu behaviour.
- Keep emergency contacts easy to find.
- Do not remove working functionality or replace database-backed data with static demo arrays.
- Test all main page flows after styling.

Report any accessibility issues that remain.
```

**My action after Phase 9:** - Open the site on laptop and phone-sized
browser widths. - Test navigation using keyboard only. - Check font size
and contrast. - Ask someone unfamiliar with the project to find a
hospital and submit a help request.

### Phase 10 --- Full testing, security review and final documentation

**Prompt:**

``` text
Implement Phase 10 only: final verification and project handover.

Do a complete review of the CareCircle project against docs/CARE_CIRCLE_PLAN.md.

Test:
- Frontend and backend startup.
- Database migrations and seed.
- Public pages and search/filter.
- Registration/login/logout.
- Resident request submission and ownership.
- Volunteer approval, assignment and status workflow.
- Admin CRUD and role restrictions.
- Reminders ownership and CRUD.
- Invalid inputs, rate limits and error states.
- CSRF/session configuration.
- Upload safety if uploads exist.
- .env and database files are not publicly served.
- Git ignore rules exclude secrets and private runtime data.
- No paid API or required external service is used.
- No fake verified contacts or misleading medical claims appear.

Add or update:
- README with exact setup/run/test/reset instructions.
- .env.example with placeholders only.
- A sample-data disclaimer.
- Architecture overview.
- Database table overview.
- API endpoint overview.
- Known limitations and future improvements.
- A short demo walkthrough for project evaluation.

Run tests and fix failures. Do not claim a test passed unless you actually ran it. Do not silently remove features to make tests pass. Finish with a clear list of commands and any remaining manual steps.
```

**My action after Phase 10:** - Follow the README from a clean
terminal. - Test the app from a fresh browser session. - Check Git
status before committing. - Make a backup of the project and synthetic
demo database. - Prepare a short presentation using the demo
walkthrough.

------------------------------------------------------------------------

## 13. What I must do after all Antigravity prompts

This is the practical owner checklist. Antigravity can generate and
modify code, but you must verify the app, its data and its security.

### Step 1 --- Prepare the computer

-   Install Node.js LTS.
-   Install Git.
-   Install a code editor/IDE with Antigravity.
-   Create a project folder called `carecircle`.
-   Open that folder in Antigravity.
-   Keep this plan in the project `docs` folder.

### Step 2 --- Approve each phase before continuing

After every prompt: - Read Antigravity's summary of files changed. -
Check for errors in the terminal. - Run the app. - Test the feature in
the browser. - Ask Antigravity to fix errors before moving forward. -
Save a Git commit or backup after a working phase.

Do not paste all phase prompts together. Give one prompt, test it, then
proceed.

### Step 3 --- Create private environment configuration

-   Copy `.env.example` to `.env` in the correct server/root location
    specified by the code.
-   Generate a long random `SESSION_SECRET`.
-   Set the local database path.
-   Keep real secrets out of chat, source code and Git.
-   Confirm `.env` is ignored by Git.
-   Confirm `.env.example` contains only placeholders.
-   Never put server secrets into `client/.env` or `VITE_` variables.

### Step 4 --- Add real neighbourhood data

Choose the locality for the demonstration before entering real records.

For every hospital: - Verify its official name. - Verify its complete
address. - Verify its contact number. - Verify its website and
services. - Record the source URL and date checked. - Add only
information that you can support.

For every helpline: - Verify the number and purpose on an official
source. - Confirm the applicable region and availability. - Record the
source and review date.

For every scheme: - Use the official government scheme portal. -
Summarise the eligibility and benefits carefully. - Add an official
link. - State that the official authority makes the final eligibility
decision.

Use synthetic accounts and synthetic request records for your
presentation.

### Step 5 --- Add images correctly

-   Choose relevant, appropriately licensed photos or illustrations.
-   Download assets and store them in the local `client/public/images`
    folder (or the app's chosen asset folder).
-   Use descriptive filenames, for example `senior-care-support.webp`.
-   Add alt text.
-   Do not hotlink images from random websites.
-   Do not use government logos in a way that implies official
    endorsement.
-   Check image licence and attribution conditions.

### Step 6 --- Test every user role

Use separate test accounts: - Resident A. - Resident B. - Volunteer
pending approval. - Volunteer approved. - Admin.

Test the full workflow: 1. Resident A registers and logs in. 2. Resident
A submits a non-emergency request. 3. Admin reviews it and
approves/assigns it. 4. Approved volunteer sees the assigned task. 5.
Volunteer updates the status. 6. Resident A sees the updated status. 7.
Resident B cannot see Resident A's request. 8. Pending volunteer cannot
access assigned-task features. 9. Resident cannot open admin routes or
call admin endpoints.

### Step 7 --- Test the local app without internet

-   Disconnect the internet after the app has been installed.
-   Start frontend and backend locally.
-   Confirm the core pages and database-backed workflows still work.
-   External official links will naturally require internet when
    clicked; this is acceptable.
-   Confirm no essential feature silently depends on a paid API or
    remote service.

### Step 8 --- Prepare your project demonstration

Suggested 5--7 minute demonstration: 1. Introduce the neighbourhood
problem and CareCircle's purpose. 2. Show the homepage and service
navigation. 3. Search for a hospital and open its detail page. 4. Show
emergency contacts and scheme information. 5. Register/login as a
resident and submit a sample assistance request. 6. Switch to admin and
assign it to an approved volunteer. 7. Switch to volunteer and update
the task. 8. Return to resident and show the updated status. 9. Briefly
explain the backend, SQLite database and security measures.

Use only synthetic accounts and sample requests during the demo. Do not
show real residents' private information.

------------------------------------------------------------------------

## 14. Local run and maintenance instructions

The exact commands depend on the package scripts Antigravity creates. It
must document them in README. A typical setup may look like:

``` bash
# Install dependencies from the project root
npm install

# Run database migrations
npm run db:migrate

# Load synthetic demonstration data
npm run db:seed

# Start local frontend and backend
npm run dev
```

If the project uses separate `client` and `server` package files, run
the documented install and development commands in each folder instead.

Typical local addresses might be: - Frontend: `http://localhost:5173` -
Backend: `http://localhost:4000` - Health check:
`http://localhost:4000/api/v1/health`

These are examples only. Use the actual ports configured by the project.

### Resetting demonstration data

Provide a documented reset command that: - Warns before deleting local
data. - Uses synthetic seed data only. - Does not delete source files or
`.env`. - Does not accidentally delete a real database.

### Before sharing the project

-   Remove real user data.
-   Do not include `.env`.
-   Do not include private database backups.
-   Do not include private uploads or logs.
-   Keep `.env.example`.
-   Include README and source code.
-   Use synthetic demo accounts and clearly labelled sample content.
-   Do not claim the prototype is an official emergency or healthcare
    service.

------------------------------------------------------------------------

## 15. Acceptance checklist --- when is CareCircle complete?

The project is ready for evaluation when:

-   [ ] Home page navigation works.
-   [ ] Hospital directory reads data from SQLite through the backend.
-   [ ] Hospital search and filters work.
-   [ ] Hospital details show source and verification information.
-   [ ] Emergency contact numbers are verified and clickable.
-   [ ] Scheme pages link to official sources and do not promise
    eligibility.
-   [ ] Resident can register, log in and log out.
-   [ ] Resident can submit and track their own assistance request.
-   [ ] Volunteer application requires admin approval.
-   [ ] Admin can assign a request to an approved volunteer.
-   [ ] Volunteer can update only their own assigned tasks.
-   [ ] Resident sees the updated request status.
-   [ ] Admin can manage public information.
-   [ ] Reminders are private to the logged-in user.
-   [ ] Role and ownership checks are enforced on the backend.
-   [ ] Passwords are hashed and sessions are protected.
-   [ ] `.env`, private database files and uploads are excluded from
    Git.
-   [ ] No paid API is required for the local demo.
-   [ ] App starts using documented commands.
-   [ ] README explains setup, testing, demo and limitations.
-   [ ] All sample records are clearly labelled.
-   [ ] Emergency and medical disclaimers are visible.

------------------------------------------------------------------------

## 16. Limitations to explain honestly during evaluation

CareCircle is a student prototype. It organises information and
coordinates non-emergency community assistance; it does not replace
hospitals, doctors, emergency services or government portals.

-   Hospital data may become outdated and must be periodically
    re-verified.
-   Scheme rules can change; official authorities determine eligibility.
-   Emergency calls are made directly by the user's device; CareCircle
    does not dispatch emergency services.
-   Local volunteer assistance is a demonstration workflow and does not
    guarantee a volunteer will be available.
-   Browser reminders may not fire when the browser or computer is
    closed.
-   The local SQLite database is stored on the demonstration computer
    and is not automatically shared with other devices.
-   The project is not production-ready for real sensitive health
    information without a separate security, privacy, legal and
    operational review.

------------------------------------------------------------------------

## 17. Final project identity

**Project name:** CareCircle\
**Tagline:** Your Health, Your Community, Our Care.\
**Theme alignment:** CINNOVA --- Empowering Neighbourhood through Smart
Solutions\
**Core focus:** Accessible neighbourhood healthcare information and safe
non-emergency community assistance\
**Primary differentiator:** A managed resident--admin--volunteer
assistance workflow\
**Technology:** React, Node.js, Express and SQLite\
**Deployment for evaluation:** Local laptop\
**API policy:** No paid APIs; no third-party API required for core
functionality\
**Primary success measure:** A resident can find useful local healthcare
information and complete a non-emergency assistance workflow that is
securely managed through the backend.

**Build principle:** Make a small number of real workflows work
correctly before adding more features. A reliable, secure and clearly
explained CareCircle prototype is stronger than a large website with
buttons that do not work.
