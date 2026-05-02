import 'dotenv/config';
import { getPool, sql } from './db/db.js';

async function migrate() {
  try {
    const pool = await getPool();
    console.log('Running ALTER TABLE Users ADD profile_picture...');
    await pool.request().query(`
      IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('Users') AND name = 'profile_picture')
      BEGIN
        ALTER TABLE Users ADD profile_picture NVARCHAR(MAX) NULL;
        PRINT 'Column profile_picture added successfully.';
      END
      ELSE
      BEGIN
        PRINT 'Column profile_picture already exists.';
      END
    `);
    console.log('Migration complete.');
    process.exit(0);
  } catch (err) {
    console.error('Migration failed:', err);
    process.exit(1);
  }
}

migrate();
