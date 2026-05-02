import 'dotenv/config';
import { getPool } from './db/db.js';

async function migrate() {
  try {
    const pool = await getPool();
    console.log('Running ALTER TABLE for shop_image and product_image...');

    await pool.request().query(`
      IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('VendorProfiles') AND name = 'shop_image')
      BEGIN
        ALTER TABLE VendorProfiles ADD shop_image NVARCHAR(MAX) NULL;
        PRINT 'Column shop_image added successfully.';
      END

      IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('Products') AND name = 'product_image')
      BEGIN
        ALTER TABLE Products ADD product_image NVARCHAR(MAX) NULL;
        PRINT 'Column product_image added successfully.';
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
