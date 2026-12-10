const { getDb } = require('../config/database');
const { generateId } = require('../utils/crypto');

function formatReminder(row) {
  return {
    ...row,
    is_completed: Boolean(row.is_completed),
  };
}

function listReminders(req, res) {
  const db = getDb();
  const rows = db
    .prepare('SELECT * FROM reminders WHERE user_id = ? ORDER BY is_completed ASC, reminder_datetime ASC')
    .all(req.user.id);
  res.json({ reminders: rows.map(formatReminder) });
}

function createReminder(req, res) {
  const db = getDb();
  const { title, reminder_type, reminder_datetime, note } = req.body;
  const id = generateId();

  db.prepare(`
    INSERT INTO reminders (id, user_id, title, reminder_type, reminder_datetime, note, is_completed)
    VALUES (?, ?, ?, ?, ?, ?, 0)
  `).run(id, req.user.id, title, reminder_type, reminder_datetime, note || null);

  const created = db.prepare('SELECT * FROM reminders WHERE id = ?').get(id);
  res.status(201).json({ reminder: formatReminder(created) });
}

function updateReminder(req, res) {
  const db = getDb();
  const existing = db
    .prepare('SELECT * FROM reminders WHERE id = ? AND user_id = ?')
    .get(req.params.id, req.user.id);

  if (!existing) {
    return res.status(404).json({ error: 'Reminder not found.' });
  }

  const nextTitle = req.body.title !== undefined ? req.body.title : existing.title;
  const nextType = req.body.reminder_type !== undefined ? req.body.reminder_type : existing.reminder_type;
  const nextDatetime =
    req.body.reminder_datetime !== undefined ? req.body.reminder_datetime : existing.reminder_datetime;
  const nextNote = req.body.note !== undefined ? req.body.note || null : existing.note;
  const nextCompleted =
    req.body.is_completed !== undefined ? (req.body.is_completed ? 1 : 0) : existing.is_completed;

  db.prepare(`
    UPDATE reminders
    SET title = ?, reminder_type = ?, reminder_datetime = ?, note = ?, is_completed = ?, updated_at = datetime('now')
    WHERE id = ? AND user_id = ?
  `).run(nextTitle, nextType, nextDatetime, nextNote, nextCompleted, existing.id, req.user.id);

  const updated = db.prepare('SELECT * FROM reminders WHERE id = ?').get(existing.id);
  return res.json({ reminder: formatReminder(updated) });
}

function deleteReminder(req, res) {
  const db = getDb();
  const info = db
    .prepare('DELETE FROM reminders WHERE id = ? AND user_id = ?')
    .run(req.params.id, req.user.id);

  if (info.changes === 0) {
    return res.status(404).json({ error: 'Reminder not found.' });
  }
  return res.json({ message: 'Reminder deleted.' });
}

module.exports = {
  listReminders,
  createReminder,
  updateReminder,
  deleteReminder,
};
