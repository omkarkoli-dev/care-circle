const config = require('./config/env');
const { getDb, runMigrations } = require('./config/database');
const { createApp } = require('./app');

// Ensure schema exists on startup
runMigrations(getDb());

const app = createApp();
app.listen(config.port, () => {
  console.log(`CareCircle API running at http://localhost:${config.port}/api/v1`);
});
