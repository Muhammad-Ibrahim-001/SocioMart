import 'dotenv/config';
import { getPool, sql } from '../db/db.js';
import fs from 'fs';
import path from 'path';

async function runMigration() {
  const pool = await getPool();
  const migrationFile = process.argv[2] || 'migration_v4_resident_profile.sql';
  const migrationPath = path.join(process.cwd(), 'db', 'migrations', migrationFile);
  
  if (!fs.existsSync(migrationPath)) {
    console.error(`Migration file not found: ${migrationPath}`);
    process.exit(1);
  }

  const sqlContent = fs.readFileSync(migrationPath, 'utf8');

  console.log(`Running migration: ${migrationFile}...`);
  try {
    await pool.request().query(sqlContent);
    console.log('Migration completed successfully!');
  } catch (err) {
    console.error('Migration failed:', err);
  } finally {
    process.exit();
  }
}

runMigration();
