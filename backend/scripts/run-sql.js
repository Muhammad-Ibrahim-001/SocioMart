import 'dotenv/config';
import { getPool } from '../db/db.js';
import fs from 'fs';
import path from 'path';

async function run() {
  const file = process.argv[2];
  if (!file) {
    console.error('Specify a file path');
    process.exit(1);
  }

  const pool = await getPool();
  const sql = fs.readFileSync(file, 'utf8');
  
  // Split by GO if necessary, but mssql-node doesn't support GO natively.
  // We'll split by GO and run each chunk.
  const chunks = sql.split(/\bGO\b/i);

  for (const chunk of chunks) {
    if (chunk.trim()) {
      await pool.request().query(chunk);
    }
  }

  console.log('SQL Migration Finished');
  process.exit(0);
}

run();
