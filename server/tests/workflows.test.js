const { describe, it, expect, afterAll } = require('vitest');
const { createTestContext, loginAs } = require('./setup');
const { closeDb } = require('../src/config/database');

describe('End-to-End Community Assistance & Ownership Workflows', () => {
  const { app } = createTestContext();

  afterAll(() => closeDb());

  it('completes Resident -> Admin -> Volunteer -> Resident workflow and enforces data isolation', async () => {
    // 1. Resident A submits a request
    const resA = await loginAs(app, 'asha.resident@demo.carecircle.local', 'ResidentDemo#2026');
    const createRes = await resA.agent
      .post('/api/v1/requests')
      .set('X-CSRF-Token', resA.csrfToken)
      .send({
        category: 'senior_digital_help',
        description: 'Need help bookmarking official health portal links on my tablet.',
        locality: 'Central Ward',
        preferred_contact_method: 'phone',
        contact_phone: '9000000002',
        consent_accepted: true,
      });
    expect(createRes.status).toBe(201);
    const requestId = createRes.body.request.id;
    expect(createRes.body.request.public_reference).toMatch(/^CC-/);

    // 2. Resident B cannot view Resident A's request
    const resB = await loginAs(app, 'ramesh.resident@demo.carecircle.local', 'ResidentDemo#2026');
    const forbiddenDetail = await resB.agent.get(`/api/v1/requests/${requestId}`);
    expect(forbiddenDetail.status).toBe(404);

    // 3. Admin approves and assigns to approved volunteer Priya
    const admin = await loginAs(app, 'admin@demo.carecircle.local', 'AdminDemo#2026');
    const volList = await admin.agent.get('/api/v1/admin/volunteers');
    const approvedVol = volList.body.volunteers.find((v) => v.application_status === 'approved');
    expect(approvedVol).toBeTruthy();

    const assignRes = await admin.agent
      .post(`/api/v1/admin/requests/${requestId}/assign`)
      .set('X-CSRF-Token', admin.csrfToken)
      .send({ volunteer_user_id: approvedVol.user_id });
    expect(assignRes.status).toBe(201);
    const assignmentId = assignRes.body.assignment_id;

    // 4. Approved volunteer sees the assigned task and marks it completed
    const vol = await loginAs(app, 'priya.volunteer@demo.carecircle.local', 'VolunteerDemo#2026');
    const step1 = await vol.agent
      .patch(`/api/v1/volunteers/assignments/${assignmentId}/status`)
      .set('X-CSRF-Token', vol.csrfToken)
      .send({ status: 'in_progress', safe_note: 'Called resident and scheduled guidance.' });
    expect(step1.status).toBe(200);

    const step2 = await vol.agent
      .patch(`/api/v1/volunteers/assignments/${assignmentId}/status`)
      .set('X-CSRF-Token', vol.csrfToken)
      .send({ status: 'completed', safe_note: 'Helped bookmark official portals.' });
    expect(step2.status).toBe(200);

    // 5. Resident A sees updated completed status
    const updatedDetail = await resA.agent.get(`/api/v1/requests/${requestId}`);
    expect(updatedDetail.status).toBe(200);
    expect(updatedDetail.body.request.status).toBe('completed');
    expect(updatedDetail.body.history.length).toBeGreaterThanOrEqual(4);
  });

  it('keeps personal reminders strictly private per user', async () => {
    const resA = await loginAs(app, 'asha.resident@demo.carecircle.local', 'ResidentDemo#2026');
    const created = await resA.agent
      .post('/api/v1/reminders')
      .set('X-CSRF-Token', resA.csrfToken)
      .send({
        title: 'Dental check-up reminder',
        reminder_type: 'appointment',
        reminder_datetime: '2026-12-20T11:00',
        note: 'Carry previous card',
      });
    expect(created.status).toBe(201);
    const remId = created.body.reminder.id;

    const resB = await loginAs(app, 'ramesh.resident@demo.carecircle.local', 'ResidentDemo#2026');
    const delAttempt = await resB.agent
      .delete(`/api/v1/reminders/${remId}`)
      .set('X-CSRF-Token', resB.csrfToken);
    expect(delAttempt.status).toBe(404);
  });
});
