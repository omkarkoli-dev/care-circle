const session = require('express-session');

/**
 * Lightweight, persistent SQLite session store backed by better-sqlite3.
 * Avoids external cloud dependencies and third-party store peer conflicts.
 */
class SqliteSessionStore extends session.Store {
  constructor(db, options = {}) {
    super();
    this.db = db;
    this.ttlMs = options.ttlMs || 1000 * 60 * 60 * 24; // 24 hours
    this.cleanupInterval = setInterval(() => this.cleanup(), 1000 * 60 * 15);
    if (this.cleanupInterval.unref) {
      this.cleanupInterval.unref();
    }
  }

  cleanup() {
    try {
      this.db.prepare('DELETE FROM sessions WHERE expired < ?').run(Date.now());
    } catch (_) {
      // Ignore cleanup errors if DB is closed during shutdown/tests
    }
  }

  get(sid, callback) {
    try {
      const row = this.db
        .prepare('SELECT sess, expired FROM sessions WHERE sid = ?')
        .get(sid);
      if (!row) return callback(null, null);
      if (row.expired < Date.now()) {
        this.destroy(sid, () => callback(null, null));
        return;
      }
      return callback(null, JSON.parse(row.sess));
    } catch (err) {
      return callback(err);
    }
  }

  set(sid, sess, callback) {
    try {
      const maxAge = sess?.cookie?.maxAge;
      const expired = Date.now() + (typeof maxAge === 'number' ? maxAge : this.ttlMs);
      this.db
        .prepare(
          'INSERT INTO sessions (sid, sess, expired) VALUES (?, ?, ?) ON CONFLICT(sid) DO UPDATE SET sess = excluded.sess, expired = excluded.expired'
        )
        .run(sid, JSON.stringify(sess), expired);
      callback && callback(null);
    } catch (err) {
      callback && callback(err);
    }
  }

  destroy(sid, callback) {
    try {
      this.db.prepare('DELETE FROM sessions WHERE sid = ?').run(sid);
      callback && callback(null);
    } catch (err) {
      callback && callback(err);
    }
  }

  touch(sid, sess, callback) {
    this.set(sid, sess, callback);
  }
}

module.exports = SqliteSessionStore;
