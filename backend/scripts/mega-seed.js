import 'dotenv/config';
import { getPool, sql } from '../db/db.js';
import bcrypt from 'bcryptjs';

const FIRST_NAMES = ['Ahmad', 'Ali', 'Fatima', 'Zainab', 'Omar', 'Ayesha', 'Bilal', 'Sana', 'Hamza', 'Maryam', 'Usman', 'Hafsa', 'Mustafa', 'Khadija', 'Zaid', 'Sara', 'Ibrahim', 'Noor', 'Yahya', 'Amna'];
const LAST_NAMES = ['Khan', 'Ahmed', 'Malik', 'Sheikh', 'Butt', 'Raza', 'Shah', 'Iqbal', 'Siddiqui', 'Javed'];
const SHOP_NAMES = ['Corner Store', 'Mega Mart', 'Quick Stop', 'Daily Fresh', 'Super Saver', 'Best Buy', 'Family Mart', 'Urban Grocer', 'Green Valley', 'Metro Point'];
const PRODUCT_PREFIXES = ['Organic', 'Fresh', 'Premium', 'Natural', 'Healthy', 'Golden', 'Pure', 'Instant', 'Classic', 'Royal'];
const PRODUCT_NAMES = ['Milk', 'Bread', 'Eggs', 'Rice', 'Wheat Flour', 'Sugar', 'Tea', 'Coffee', 'Cooking Oil', 'Butter', 'Cheese', 'Yogurt', 'Apple', 'Banana', 'Orange', 'Tomato', 'Potato', 'Onion', 'Soap', 'Shampoo'];

async function seed() {
  console.log('🚀 Starting Mega Seed...');
  const pool = await getPool();
  const passwordHash = await bcrypt.hash('password123', 10);
  const suffix = Date.now().toString().slice(-4);

  try {
    // 1. Get Category IDs
    const categoriesResult = await pool.request().query('SELECT category_id, category_name FROM ShopCategories');
    const categories = categoriesResult.recordset;
    if (categories.length === 0) {
      throw new Error('No categories found. Please run category seeding first.');
    }

    // 2. Generate Residents
    console.log('👥 Seeding Residents...');
    for (let i = 1; i <= 50; i++) {
      const firstName = FIRST_NAMES[Math.floor(Math.random() * FIRST_NAMES.length)];
      const lastName = LAST_NAMES[Math.floor(Math.random() * LAST_NAMES.length)];
      const fullName = `${firstName} ${lastName}`;
      const email = `res${i}_${suffix}@sociomart.com`;
      const phone = `03${Math.floor(100000000 + Math.random() * 900000000).toString().slice(0, 9)}`;

      const userResult = await pool.request()
        .input('name', sql.NVarChar, fullName)
        .input('email', sql.NVarChar, email)
        .input('pass', sql.NVarChar, passwordHash)
        .query(`
          INSERT INTO Users (full_name, email, password_hash, role_id, is_active)
          OUTPUT INSERTED.user_id
          VALUES (@name, @email, @pass, 1, 1)
        `);
      
      const userId = userResult.recordset[0].user_id;

      await pool.request()
        .input('u_id', sql.Int, userId)
        .input('flat', sql.NVarChar, `Flat-${100 + i}-${suffix}`)
        .input('phone', sql.NVarChar, phone)
        .query(`INSERT INTO Residents (user_id, flat_number, phone_number) VALUES (@u_id, @flat, @phone)`);
    }

    // 3. Generate Vendors & Shops
    console.log('🏪 Seeding Vendors and Shops...');
    for (let i = 1; i <= 20; i++) {
      const firstName = FIRST_NAMES[Math.floor(Math.random() * FIRST_NAMES.length)];
      const lastName = LAST_NAMES[Math.floor(Math.random() * LAST_NAMES.length)];
      const fullName = `${firstName} ${lastName}`;
      const email = `ven${i}_${suffix}@sociomart.com`;

      const userResult = await pool.request()
        .input('name', sql.NVarChar, fullName)
        .input('email', sql.NVarChar, email)
        .input('pass', sql.NVarChar, passwordHash)
        .query(`
          INSERT INTO Users (full_name, email, password_hash, role_id, is_active)
          OUTPUT INSERTED.user_id
          VALUES (@name, @email, @pass, 2, 1)
        `);
      
      const userId = userResult.recordset[0].user_id;
      const category = categories[Math.floor(Math.random() * categories.length)];
      const shopName = `${fullName}'s ${SHOP_NAMES[Math.floor(Math.random() * SHOP_NAMES.length)]}`;

      const vendorResult = await pool.request()
        .input('u_id', sql.Int, userId)
        .input('s_name', sql.NVarChar, shopName)
        .input('c_id', sql.Int, category.category_id)
        .input('desc', sql.NVarChar, `Welcome to ${shopName}! We provide high quality ${category.category_name}.`)
        .query(`
          INSERT INTO VendorProfiles (user_id, shop_name, category_id, description, approval_status)
          OUTPUT INSERTED.vendor_id
          VALUES (@u_id, @s_name, @c_id, @desc, 'approved')
        `);
      
      const vendorId = vendorResult.recordset[0].vendor_id;

      // 4. Generate Products for each Vendor
      console.log(`  📦 Seeding products for ${shopName}...`);
      for (let j = 1; j <= 10; j++) {
        const productPrefix = PRODUCT_PREFIXES[Math.floor(Math.random() * PRODUCT_PREFIXES.length)];
        const productNameBase = PRODUCT_NAMES[Math.floor(Math.random() * PRODUCT_NAMES.length)];
        const productName = `${productPrefix} ${productNameBase}`;
        const price = (Math.random() * 500 + 10).toFixed(2);
        const stock = Math.floor(Math.random() * 100) + 10;

        await pool.request()
          .input('v_id', sql.Int, vendorId)
          .input('name', sql.NVarChar, productName)
          .input('cat', sql.NVarChar, category.category_name)
          .input('price', sql.Decimal(10, 2), price)
          .input('stock', sql.Int, stock)
          .input('desc', sql.NVarChar, `${productName} - Fresh and high quality.`)
          .query(`
            INSERT INTO Products (vendor_id, name, category, price, stock, in_stock, description)
            VALUES (@v_id, @name, @cat, @price, @stock, 1, @desc)
          `);
      }
    }

    console.log('✅ Mega Seed completed successfully!');
    process.exit(0);

  } catch (err) {
    console.error('❌ Seeding failed:', err);
    process.exit(1);
  }
}

seed();
