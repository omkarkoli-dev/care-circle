const path = require('path');
const crypto = require('crypto');
const dotenv = require('dotenv');

// Load .env from project root (two levels up from server/src/config)
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

const rootDir = path.resolve(__dirname, '../../..');
const isVercel = Boolean(process.env.VERCEL);

function resolveDbPath(rawPath) {
  if (!rawPath) {
    if (isVercel) {
      return '/tmp/carecircle.db';
    }
    return path.resolve(rootDir, 'server/database/carecircle.db');
  }
  if (rawPath === ':memory:') return ':memory:';
  return path.isAbsolute(rawPath) ? rawPath : path.resolve(rootDir, rawPath);
}

const vercelOrigin = process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : null;

const config = {
  nodeEnv: process.env.NODE_ENV || (isVercel ? 'production' : 'development'),
  isVercel,
  port: Number(process.env.PORT) || 4000,
  databasePath: resolveDbPath(process.env.DATABASE_PATH),
  sessionSecret:
    process.env.SESSION_SECRET ||
    (process.env.NODE_ENV === 'test'
      ? 'test-only-session-secret-not-for-production-use'
      : isVercel
        ? crypto.randomBytes(32).toString('hex')
        : 'dev-insecure-fallback-change-in-dot-env-file'),
  appOrigin: process.env.APP_ORIGIN || vercelOrigin || 'http://localhost:5173',
  vercelOrigin,
  sessionCookieSecure:
    process.env.SESSION_COOKIE_SECURE !== undefined
      ? process.env.SESSION_COOKIE_SECURE === 'true'
      : isVercel,
  isProduction: process.env.NODE_ENV === 'production' || isVercel,
  isTest: process.env.NODE_ENV === 'test',
};

if (
  config.isProduction &&
  !isVercel &&
  (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 32)
) {
  throw new Error('SESSION_SECRET must be set to at least 32 characters in production.');
}

module.exports = config;
