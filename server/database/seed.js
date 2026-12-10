const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const { getDb, runMigrations, closeDb } = require('../src/config/database');
const { generateId, generatePublicReference } = require('../src/utils/crypto');

function seedDatabase(db) {
  runMigrations(db);

  const repoDemoPath = path.resolve(__dirname, '../../data/seed/demo-data.json');
  const localDemoPath = path.resolve(__dirname, './demo-data.json');
  const demoPath = fs.existsSync(repoDemoPath) ? repoDemoPath : localDemoPath;
  const demo = JSON.parse(fs.readFileSync(demoPath, 'utf8'));

  const hash = (pw) => bcrypt.hashSync(pw, 10);

  const tx = db.transaction(() => {
    // 1. Seed Reference Hospitals
    const insertHospital = db.prepare(`
      INSERT OR IGNORE INTO hospitals (
        id, name, slug, facility_type, address, locality, city, state, pincode,
        phone, website_url, services_json, opening_hours_text, emergency_facility_note,
        source_url, verified_at, is_demo, is_published
      ) VALUES (
        @id, @name, @slug, @facility_type, @address, @locality, @city, @state, @pincode,
        @phone, @website_url, @services_json, @opening_hours_text, @emergency_facility_note,
        @source_url, @verified_at, @is_demo, @is_published
      )
    `);
    for (const h of demo.hospitals) {
      insertHospital.run({
        ...h,
        id: generateId(),
        services_json: JSON.stringify(h.services || []),
      });
    }

    // 2. Seed Helplines
    const existingHelplines = db.prepare('SELECT COUNT(*) AS count FROM helplines').get().count;
    if (existingHelplines === 0) {
      const insertHelpline = db.prepare(`
        INSERT INTO helplines (
          id, service_name, phone_number, purpose, region, operating_hours,
          priority_order, source_url, verified_at, is_demo, is_published
        ) VALUES (
          @id, @service_name, @phone_number, @purpose, @region, @operating_hours,
          @priority_order, @source_url, @verified_at, @is_demo, @is_published
        )
      `);
      for (const item of demo.helplines) {
        insertHelpline.run({ ...item, id: generateId() });
      }
    }

    // 3. Seed Government Health Schemes
    const insertScheme = db.prepare(`
      INSERT OR IGNORE INTO schemes (
        id, name, slug, summary, geographic_scope, eligibility_summary,
        benefits_summary, documents_summary, how_to_apply, official_url,
        official_contact, source_url, verified_at, is_demo, is_published
      ) VALUES (
        @id, @name, @slug, @summary, @geographic_scope, @eligibility_summary,
        @benefits_summary, @documents_summary, @how_to_apply, @official_url,
        @official_contact, @source_url, @verified_at, @is_demo, @is_published
      )
    `);
    for (const s of demo.schemes) {
      insertScheme.run({ ...s, id: generateId() });
    }

    // 4. Seed Wellness Articles
    const insertArticle = db.prepare(`
      INSERT OR IGNORE INTO wellness_articles (
        id, title, slug, category, summary, body, author_source,
        source_urls_json, reviewed_at, is_published
      ) VALUES (
        @id, @title, @slug, @category, @summary, @body, @author_source,
        @source_urls_json, @reviewed_at, @is_published
      )
    `);
    for (const a of demo.articles) {
      insertArticle.run({
        ...a,
        id: generateId(),
        source_urls_json: JSON.stringify(a.source_urls || []),
      });
    }

    // 5. Seed Synthetic Demo Users
    const upsertUser = (u) => {
      const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(u.email);
      if (existing) return existing.id;
      const id = generateId();
      db.prepare(`
        INSERT INTO users (id, full_name, email, phone, locality, password_hash, role, account_status)
        VALUES (?, ?, ?, ?, ?, ?, ?, 'active')
      `).run(id, u.full_name, u.email, u.phone, u.locality, hash(u.password), u.role);
      return id;
    };

    const adminId = upsertUser({
      full_name: 'Demo Coordinator (Admin)',
      email: 'admin@demo.carecircle.local',
      phone: '9000000001',
      locality: 'Central Ward',
      password: 'AdminDemo#2026',
      role: 'admin',
    });

    const residentAId = upsertUser({
      full_name: 'Asha Kulkarni (Demo Resident)',
      email: 'asha.resident@demo.carecircle.local',
      phone: '9000000002',
      locality: 'Central Ward',
      password: 'ResidentDemo#2026',
      role: 'resident',
    });

    upsertUser({
      full_name: 'Ramesh Nair (Demo Resident)',
      email: 'ramesh.resident@demo.carecircle.local',
      phone: '9000000003',
      locality: 'East Colony',
      password: 'ResidentDemo#2026',
      role: 'resident',
    });

    const approvedVolId = upsertUser({
      full_name: 'Priya Deshmukh (Demo Volunteer)',
      email: 'priya.volunteer@demo.carecircle.local',
      phone: '9000000004',
      locality: 'Central Ward',
      password: 'VolunteerDemo#2026',
      role: 'volunteer',
    });

    const pendingVolId = upsertUser({
      full_name: 'Rohan Mehta (Demo Pending Volunteer)',
      email: 'rohan.pending@demo.carecircle.local',
      phone: '9000000005',
      locality: 'West Extension',
      password: 'VolunteerDemo#2026',
      role: 'volunteer',
    });

    // 6. Volunteer Profiles
    db.prepare(`
      INSERT OR IGNORE INTO volunteer_profiles (
        id, user_id, locality, skills_categories_json, availability, motivation,
        consent_accepted, application_status, review_note, reviewed_by, reviewed_at
      ) VALUES (?, ?, ?, ?, ?, ?, 1, 'approved', 'Demo pre-approved volunteer.', ?, datetime('now'))
    `).run(
      generateId(),
      approvedVolId,
      'Central Ward',
      JSON.stringify(['find_facility', 'appointment_guidance', 'senior_digital_help']),
      'Weekday mornings (9 AM - 12 PM) and Saturday afternoons',
      'Happy to assist senior citizens in Central Ward with navigating official health portals and finding nearby clinics.',
      adminId
    );

    db.prepare(`
      INSERT OR IGNORE INTO volunteer_profiles (
        id, user_id, locality, skills_categories_json, availability, motivation,
        consent_accepted, application_status
      ) VALUES (?, ?, ?, ?, ?, ?, 1, 'pending')
    `).run(
      generateId(),
      pendingVolId,
      'West Extension',
      JSON.stringify(['find_diagnostic', 'online_health_service']),
      'Weekends 10 AM - 4 PM',
      'Local college student interested in helping neighbourhood families with basic digital literacy.'
    );

    // 7. Sample Assistance Requests & Assignment (if none exist)
    const existingReqs = db.prepare('SELECT COUNT(*) AS count FROM assistance_requests').get().count;
    if (existingReqs === 0) {
      const req1Id = generateId();
      const ref1 = generatePublicReference();
      db.prepare(`
        INSERT INTO assistance_requests (
          id, public_reference, resident_user_id, category, description, locality,
          preferred_contact_method, preferred_time, contact_phone, consent_accepted, status
        ) VALUES (?, ?, ?, 'online_health_service', ?, 'Central Ward', 'phone', 'Tomorrow 10:00 AM - 12:00 PM', '9000000002', 1, 'assigned')
      `).run(
        req1Id,
        ref1,
        residentAId,
        '[DEMO REQUEST] Need step-by-step guidance on how to look up empanelled hospitals on the official PM-JAY website.'
      );

      db.prepare(`
        INSERT INTO assignments (id, request_id, volunteer_user_id, assigned_by_admin_id, assignment_status)
        VALUES (?, ?, ?, ?, 'assigned')
      `).run(generateId(), req1Id, approvedVolId, adminId);

      db.prepare(`
        INSERT INTO request_status_history (id, request_id, changed_by_user_id, old_status, new_status, safe_note)
        VALUES (?, ?, ?, NULL, 'pending_review', 'Request submitted by resident.')
      `).run(generateId(), req1Id, residentAId);

      db.prepare(`
        INSERT INTO request_status_history (id, request_id, changed_by_user_id, old_status, new_status, safe_note)
        VALUES (?, ?, ?, 'pending_review', 'assigned', 'Assigned to approved local volunteer for Central Ward.')
      `).run(generateId(), req1Id, adminId);

      const req2Id = generateId();
      db.prepare(`
        INSERT INTO assistance_requests (
          id, public_reference, resident_user_id, category, description, locality,
          preferred_contact_method, preferred_time, contact_phone, consent_accepted, status
        ) VALUES (?, ?, ?, 'find_diagnostic', ?, 'Central Ward', 'email', 'Any weekday afternoon', '9000000002', 1, 'pending_review')
      `).run(
        req2Id,
        generatePublicReference(),
        residentAId,
        '[DEMO REQUEST] Looking for guidance on nearby diagnostic centres that offer ground-floor access.'
      );

      db.prepare(`
        INSERT INTO request_status_history (id, request_id, changed_by_user_id, old_status, new_status, safe_note)
        VALUES (?, ?, ?, NULL, 'pending_review', 'Request submitted by resident.')
      `).run(generateId(), req2Id, residentAId);
    }

    // 8. Sample Reminders for Resident A
    const existingReminders = db.prepare('SELECT COUNT(*) AS count FROM reminders').get().count;
    if (existingReminders === 0) {
      db.prepare(`
        INSERT INTO reminders (id, user_id, title, reminder_type, reminder_datetime, note, is_completed)
        VALUES (?, ?, ?, 'health_checkup', ?, ?, 0)
      `).run(
        generateId(),
        residentAId,
        '[DEMO] Annual eye check-up appointment',
        '2026-12-15T10:30',
        'Bring previous prescription glasses and ID card.'
      );
    }
  });

  tx();
}

if (require.main === module) {
  try {
    const db = getDb();
    seedDatabase(db);
    console.log('CareCircle synthetic demo seed completed successfully.');
    console.log('Demo accounts created (see README.md for credentials).');
  } finally {
    closeDb();
  }
}

module.exports = { seedDatabase };
