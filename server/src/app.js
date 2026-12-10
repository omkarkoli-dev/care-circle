const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const session = require('express-session');
const config = require('./config/env');
const { getDb } = require('./config/database');
const SqliteSessionStore = require('./config/sessionStore');
const { ensureCsrfToken, verifyCsrf } = require('./middleware/csrf');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');
const apiRoutes = require('./routes');

function createApp() {
  const app = express();
  const db = getDb();

  if (config.isProduction || config.isVercel) {
    app.set('trust proxy', 1);
  }

  // Security headers
  app.use(helmet());

  // Strict single-origin CORS (supports localhost dev and Vercel preview/production URLs)
  const allowedOrigins = [config.appOrigin, config.vercelOrigin].filter(Boolean);
  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
          return callback(null, true);
        }
        return callback(new Error('Not allowed by CORS'));
      },
      credentials: true,
    })
  );

  // Strict body size limit
  app.use(express.json({ limit: '100kb' }));

  // Persistent server-side sessions in SQLite
  app.use(
    session({
      name: 'carecircle.sid',
      secret: config.sessionSecret,
      store: new SqliteSessionStore(db),
      resave: false,
      saveUninitialized: false,
      cookie: {
        httpOnly: true,
        sameSite: 'lax',
        secure: config.sessionCookieSecure,
        maxAge: 1000 * 60 * 60 * 12, // 12 hours
      },
    })
  );

  app.use(ensureCsrfToken);
  app.use('/api/v1', verifyCsrf, apiRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

module.exports = { createApp };
