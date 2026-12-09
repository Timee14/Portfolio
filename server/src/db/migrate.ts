import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { connectPostgres, disconnectPostgres, getPostgresPool } from '../config/postgres.js';
import { logger } from '../config/logger.js';

const MIGRATION_VERSION = '001_create_arcade_tables';

async function runMigrations() {
  const state = await connectPostgres();
  if (state !== 'connected') {
    logger.warn('Skipping SQL migration because DATABASE_URL is unset or unreachable');
    return;
  }

  const pool = getPostgresPool();
  if (!pool) return;

  const currentDir = path.dirname(fileURLToPath(import.meta.url));
  const sqlPath = path.join(currentDir, 'migrations', `${MIGRATION_VERSION}.sql`);
  const sql = fs.readFileSync(sqlPath, 'utf8');

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query(sql);
    await client.query(
      `INSERT INTO schema_migrations (version) VALUES ($1) ON CONFLICT (version) DO NOTHING`,
      [MIGRATION_VERSION],
    );
    await client.query('COMMIT');
    logger.info('Applied PostgreSQL migration', { version: MIGRATION_VERSION });
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
    await disconnectPostgres();
  }
}

runMigrations().catch((error) => {
  logger.error('PostgreSQL migration failed', {
    error: error instanceof Error ? error.message : String(error),
  });
  process.exit(1);
});
