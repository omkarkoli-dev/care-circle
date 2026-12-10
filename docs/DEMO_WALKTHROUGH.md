# CareCircle — 5 to 7 Minute Project Demonstration Walkthrough

Use only synthetic accounts and sample data during evaluation.

1. **Home Page (`/`):** Introduce the neighbourhood healthcare problem, CareCircle's mission ("Your Health, Your Community, Our Care"), and the 6 accessible service cards.
2. **Hospital Directory (`/hospitals`):** Search by locality or facility type, open a hospital detail page, and point out the `"Sample data — not verified"` badge, external map search link (zero paid Maps API), and disabled `tel:` link for unverified demo numbers.
3. **Emergency Help (`/emergency`) & Health Schemes (`/schemes`):** Show high-contrast emergency cards (112) with the emergency disclaimer, and open a government scheme page showing official portal links and non-eligibility disclaimer.
4. **Resident Request Workflow:**
   - Log in as **Resident A** (`asha.resident@demo.carecircle.local` / `ResidentDemo#2026`).
   - Go to **Community Help → I Need Help**, note the non-emergency warning and consent checkbox, and submit a new request.
   - View the generated non-sequential reference code (`CC-...`) in **My Requests**.
5. **Admin Review & Assignment:**
   - Log in via `/admin/login` as **Admin** (`admin@demo.carecircle.local` / `AdminDemo#2026`).
   - View live SQLite stats on the **Admin Dashboard**.
   - Open **Admin → Volunteers** to show pending vs. approved volunteers.
   - Open **Admin → Requests** and assign Resident A's new request to **Priya (Approved Volunteer)**.
6. **Volunteer Status Update:**
   - Log in as **Priya** (`priya.volunteer@demo.carecircle.local` / `VolunteerDemo#2026`).
   - Open **Volunteer Dashboard**, view only her assigned tasks, and update the status to **In Progress** or **Completed**.
7. **Resident Confirmation & Data Isolation:**
   - Return to **Resident A** to see the updated status history.
   - Optionally show **Personal Reminders (`/reminders`)** and explain backend security controls (bcrypt hashing, HttpOnly SQLite sessions, CSRF tokens, RBAC middleware, and automated Supertest suite).
