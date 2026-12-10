const path = require('path');
const dotenv = require('dotenv');

// Load .env from project root (two levels up from server/src/config)
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

const rootDir = path.resolve(__dirname, '../../..');

function resolveDbPath(rawPath) {
  if (!rawPath) {
    return path.resolve(rootDir, 'server/database/carecircle.db');
  }
  if (rawPath === ':memory:') return ':memory:';
  return path.isAbsolute(rawPath) ? rawPath : path.resolve(rootDir, rawPath);
}

const config = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 4000,
  databasePath: resolveDbPath(process.env.DATABASE_PATH),
  sessionSecret:
    process.env.SESSION_SECRET ||
    (process.env.NODE_ENV === 'test'
      ? 'test-only-session-secret-not-for-production-use'
      : 'dev-insecure-fallback-change-in-dot-env-file'),
  appOrigin: process.env.APP_ORIGIN || 'http://localhost:5173',
  sessionCookieSecure: process.env.SESSION_COOKIE_SECURE === 'true',
  isProduction: process.env.NODE_ENV === 'production',
  isTest: process.env.NODE_ENV === 'test',
};

if (config.isProduction && (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 32)) {
  throw new Error('SESSION_SECRET must be set to at least 32 characters in production.');
}

module.exports = config;
