-- CareCircle SQLite Database Schema
-- Enforces foreign keys, UUID-based text IDs, uniqueness constraints, and status enums.

PRAGMA foreign_keys = ON;

-- 1. Users
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  full_name TEXT NOT NULL,
  email TEXT UNIQUE,
  phone TEXT UNIQUE,
  locality TEXT,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('resident', 'volunteer', 'admin')),
  account_status TEXT NOT NULL DEFAULT 'active' CHECK (account_status IN ('active', 'deactivated', 'suspended')),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  last_login_at TEXT,
  CHECK (email IS NOT NULL OR phone IS NOT NULL)
);

CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- 2. Persistent Server-Side Sessions
CREATE TABLE IF NOT EXISTS sessions (
  sid TEXT PRIMARY KEY,
  sess TEXT NOT NULL,
  expired INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_sessions_expired ON sessions(expired);

-- 3. Hospitals & Clinics (Public Reference Data)
CREATE TABLE IF NOT EXISTS hospitals (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  facility_type TEXT NOT NULL CHECK (facility_type IN ('government_hospital', 'private_hospital', 'clinic', 'diagnostic_centre')),
  address TEXT NOT NULL,
  locality TEXT NOT NULL,
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  pincode TEXT,
  phone TEXT,
  website_url TEXT,
  services_json TEXT NOT NULL DEFAULT '[]',
  opening_hours_text TEXT,
  emergency_facility_note TEXT,
  source_url TEXT,
  verified_at TEXT,
  is_demo INTEGER NOT NULL DEFAULT 1 CHECK (is_demo IN (0, 1)),
  is_published INTEGER NOT NULL DEFAULT 1 CHECK (is_published IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_hospitals_type ON hospitals(facility_type);
CREATE INDEX IF NOT EXISTS idx_hospitals_locality ON hospitals(locality);
CREATE INDEX IF NOT EXISTS idx_hospitals_published ON hospitals(is_published);

-- 4. Government Health Schemes (Public Reference Data)
CREATE TABLE IF NOT EXISTS schemes (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  summary TEXT NOT NULL,
  geographic_scope TEXT NOT NULL,
  eligibility_summary TEXT NOT NULL,
  benefits_summary TEXT NOT NULL,
  documents_summary TEXT NOT NULL,
  how_to_apply TEXT NOT NULL,
  official_url TEXT NOT NULL,
  official_contact TEXT,
  source_url TEXT NOT NULL,
  verified_at TEXT,
  is_demo INTEGER NOT NULL DEFAULT 0 CHECK (is_demo IN (0, 1)),
  is_published INTEGER NOT NULL DEFAULT 1 CHECK (is_published IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_schemes_published ON schemes(is_published);

-- 5. Emergency & Support Helplines (Public Reference Data)
CREATE TABLE IF NOT EXISTS helplines (
  id TEXT PRIMARY KEY,
  service_name TEXT NOT NULL,
  phone_number TEXT NOT NULL,
  purpose TEXT NOT NULL,
  region TEXT NOT NULL,
  operating_hours TEXT,
  priority_order INTEGER NOT NULL DEFAULT 10,
  source_url TEXT,
  verified_at TEXT,
  is_demo INTEGER NOT NULL DEFAULT 1 CHECK (is_demo IN (0, 1)),
  is_published INTEGER NOT NULL DEFAULT 1 CHECK (is_published IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_helplines_published ON helplines(is_published);

-- 6. Health & Wellness Articles (Public Educational Reference Data)
CREATE TABLE IF NOT EXISTS wellness_articles (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  category TEXT NOT NULL CHECK (category IN (
    'healthy_ageing',
    'nutrition_hydration',
    'physical_activity',
    'preventive_checkups',
    'general_awareness',
    'digital_health_literacy'
  )),
  summary TEXT NOT NULL,
  body TEXT NOT NULL,
  author_source TEXT NOT NULL,
  source_urls_json TEXT NOT NULL DEFAULT '[]',
  reviewed_at TEXT,
  is_published INTEGER NOT NULL DEFAULT 1 CHECK (is_published IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_articles_category ON wellness_articles(category);
CREATE INDEX IF NOT EXISTS idx_articles_published ON wellness_articles(is_published);

-- 7. Volunteer Profiles
CREATE TABLE IF NOT EXISTS volunteer_profiles (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  locality TEXT NOT NULL,
  skills_categories_json TEXT NOT NULL DEFAULT '[]',
  availability TEXT NOT NULL,
  motivation TEXT NOT NULL,
  consent_accepted INTEGER NOT NULL DEFAULT 0 CHECK (consent_accepted IN (0, 1)),
  application_status TEXT NOT NULL DEFAULT 'pending' CHECK (application_status IN ('pending', 'approved', 'rejected', 'suspended')),
  review_note TEXT,
  reviewed_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  reviewed_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_volunteer_status ON volunteer_profiles(application_status);

-- 8. Community Assistance Requests
CREATE TABLE IF NOT EXISTS assistance_requests (
  id TEXT PRIMARY KEY,
  public_reference TEXT NOT NULL UNIQUE,
  resident_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  category TEXT NOT NULL CHECK (category IN (
    'find_facility',
    'appointment_guidance',
    'find_diagnostic',
    'online_health_service',
    'senior_digital_help'
  )),
  description TEXT NOT NULL,
  locality TEXT NOT NULL,
  preferred_contact_method TEXT NOT NULL CHECK (preferred_contact_method IN ('phone', 'email')),
  preferred_time TEXT,
  contact_phone TEXT,
  consent_accepted INTEGER NOT NULL DEFAULT 0 CHECK (consent_accepted IN (0, 1)),
  status TEXT NOT NULL DEFAULT 'pending_review' CHECK (status IN (
    'pending_review',
    'approved',
    'assigned',
    'in_progress',
    'completed',
    'rejected',
    'cancelled'
  )),
  concern_flagged INTEGER NOT NULL DEFAULT 0 CHECK (concern_flagged IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  closed_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_requests_resident ON assistance_requests(resident_user_id);
CREATE INDEX IF NOT EXISTS idx_requests_status ON assistance_requests(status);
CREATE INDEX IF NOT EXISTS idx_requests_ref ON assistance_requests(public_reference);

-- 9. Volunteer Assignments
CREATE TABLE IF NOT EXISTS assignments (
  id TEXT PRIMARY KEY,
  request_id TEXT NOT NULL REFERENCES assistance_requests(id) ON DELETE CASCADE,
  volunteer_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  assigned_by_admin_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  assignment_status TEXT NOT NULL DEFAULT 'assigned' CHECK (assignment_status IN (
    'assigned',
    'accepted',
    'in_progress',
    'completed',
    'declined',
    'concern_reported'
  )),
  assigned_at TEXT NOT NULL DEFAULT (datetime('now')),
  accepted_at TEXT,
  completed_at TEXT,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_assignments_volunteer ON assignments(volunteer_user_id);
CREATE INDEX IF NOT EXISTS idx_assignments_request ON assignments(request_id);

-- 10. Request Status History
CREATE TABLE IF NOT EXISTS request_status_history (
  id TEXT PRIMARY KEY,
  request_id TEXT NOT NULL REFERENCES assistance_requests(id) ON DELETE CASCADE,
  changed_by_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  old_status TEXT,
  new_status TEXT NOT NULL,
  safe_note TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_history_request ON request_status_history(request_id);

-- 11. Personal Reminders (User-Owned)
CREATE TABLE IF NOT EXISTS reminders (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  reminder_type TEXT NOT NULL CHECK (reminder_type IN ('appointment', 'medicine_schedule', 'health_checkup', 'other')),
  reminder_datetime TEXT NOT NULL,
  note TEXT,
  is_completed INTEGER NOT NULL DEFAULT 0 CHECK (is_completed IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_reminders_user ON reminders(user_id);
CREATE INDEX IF NOT EXISTS idx_reminders_datetime ON reminders(reminder_datetime);

-- 12. Audit Logs (Non-Sensitive Operational Log)
CREATE TABLE IF NOT EXISTS audit_logs (
  id TEXT PRIMARY KEY,
  actor_user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT,
  summary TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_audit_created ON audit_logs(created_at);
