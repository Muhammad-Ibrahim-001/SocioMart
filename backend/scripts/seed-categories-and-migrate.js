// backend/db/seed-categories-and-migrate.js
import 'dotenv/config';
import { getPool, sql } from './db.js';

async function migrate() {
  console.log('🚀 Starting Database Migration...');
  const pool = await getPool();

  try {
    // 1. Create ShopCategories table if not exists
    console.log('Creating ShopCategories table...');
    await pool.request().query(`
      IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'ShopCategories')
      BEGIN
        CREATE TABLE ShopCategories (
          category_id   INT           PRIMARY KEY IDENTITY(1,1),
          category_name NVARCHAR(50)  NOT NULL UNIQUE
        );
      END
    `);

    // 2. Seed default categories
    console.log('Seeding default categories...');
    const categories = ['Groceries', 'Bakery', 'Pharmacy', 'Dairy', 'General Store', 'Stationery', 'Fruits & Vegetables', 'Other'];
    for (const cat of categories) {
      await pool.request()
        .input('name', sql.NVarChar, cat)
        .query(`
          IF NOT EXISTS (SELECT * FROM ShopCategories WHERE category_name = @name)
          BEGIN
            INSERT INTO ShopCategories (category_name) VALUES (@name);
          END
        `);
    }

    // 3. Add category_id column to VendorProfiles if not exists
    console.log('Adding category_id column to VendorProfiles...');
    await pool.request().query(`
      IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('VendorProfiles') AND name = 'category_id')
      BEGIN
        ALTER TABLE VendorProfiles ADD category_id INT NULL;
      END
    `);

    // 4. Migrate existing data (mapping strings to IDs)
    console.log('Migrating existing category strings to IDs...');
    const shops = await pool.request().query(`SELECT vendor_id, shop_category FROM VendorProfiles WHERE category_id IS NULL`);
    
    for (const shop of shops.recordset) {
      // Find matching category or default to 'Other'
      let catName = shop.shop_category || 'Other';
      if (!categories.includes(catName)) catName = 'Other';

      const catResult = await pool.request()
        .input('name', sql.NVarChar, catName)
        .query(`SELECT category_id FROM ShopCategories WHERE category_name = @name`);
      
      const categoryId = catResult.recordset[0].category_id;

      await pool.request()
        .input('v_id', sql.Int, shop.vendor_id)
        .input('c_id', sql.Int, categoryId)
        .query(`UPDATE VendorProfiles SET category_id = @c_id WHERE vendor_id = @v_id`);
    }

    // 5. Finalize schema (make category_id NOT NULL and drop shop_category)
    console.log('Finalizing VendorProfiles schema...');
    // We only drop if it still exists
    await pool.request().query(`
      IF EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('VendorProfiles') AND name = 'shop_category')
      BEGIN
        -- Make category_id NOT NULL first
        ALTER TABLE VendorProfiles ALTER COLUMN category_id INT NOT NULL;
        
        -- Add Foreign Key
        IF NOT EXISTS (SELECT * FROM sys.foreign_keys WHERE name = 'FK_VendorProfiles_Categories')
        BEGIN
            ALTER TABLE VendorProfiles ADD CONSTRAINT FK_VendorProfiles_Categories 
            FOREIGN KEY (category_id) REFERENCES ShopCategories(category_id);
        END

        -- Drop old column
        ALTER TABLE VendorProfiles DROP COLUMN shop_category;
      END
    `);

    // 6. Add Indexes
    console.log('Adding performance indexes...');
    await pool.request().query(`
      IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_Vendors_Approval')
        CREATE INDEX IX_Vendors_Approval ON VendorProfiles(approval_status);
      IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_Vendors_Search')
        CREATE INDEX IX_Vendors_Search   ON VendorProfiles(shop_name);
      IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_Products_Vendor')
        CREATE INDEX IX_Products_Vendor  ON Products(vendor_id, in_stock);
    `);

    console.log('✅ Migration completed successfully!');
    process.exit(0);

  } catch (err) {
    console.error('❌ Migration failed:', err);
    process.exit(1);
  }
}

migrate();
