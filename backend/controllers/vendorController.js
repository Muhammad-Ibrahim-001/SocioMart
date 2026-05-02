// controllers/vendorController.js
import { getPool, sql } from '../db/db.js';


// ── Helper: get vendor_id from logged-in user ─────────────────
async function getVendorId(pool, user_id) {
  const result = await pool.request()
    .input('user_id', sql.Int, user_id)
    .query('SELECT vendor_id FROM VendorProfiles WHERE user_id = @user_id');
  return result.recordset[0]?.vendor_id;
}


// ─────────────────────────────────────────────────────────────
//  GET /api/vendor/stats
// ─────────────────────────────────────────────────────────────
export async function getStats(req, res) {
  try {
    const pool      = await getPool();
    const vendor_id = await getVendorId(pool, req.user.user_id);

    if (!vendor_id) return res.status(404).json({ success: false, message: 'Vendor profile not found.' });

    const result = await pool.request()
      .input('vendor_id', sql.Int, vendor_id)
      .query(`
        SELECT
          (SELECT COUNT(*)  FROM Products WHERE vendor_id = @vendor_id)                          AS totalProducts,
          (SELECT COUNT(*)  FROM Orders   WHERE vendor_id = @vendor_id AND status = 'pending')   AS pendingOrders,
          (SELECT COUNT(*)  FROM Orders   WHERE vendor_id = @vendor_id)                          AS totalOrders,
          (SELECT ISNULL(SUM(total_price), 0) FROM Orders
           WHERE vendor_id = @vendor_id
             AND CAST(created_at AS DATE) = CAST(GETDATE() AS DATE))                             AS todayRevenue
      `);

    return res.json({ success: true, stats: result.recordset[0] });

  } catch (err) {
    console.error('[vendor getStats]', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
}


// ─────────────────────────────────────────────────────────────
//  GET /api/vendor/profile
// ─────────────────────────────────────────────────────────────
export async function getProfile(req, res) {
  try {
    const pool = await getPool();

      const result = await pool.request()
      .input('user_id', sql.Int, req.user.user_id)
      .query(`
        SELECT
          vp.vendor_id, vp.shop_name, sc.category_name as shop_category,
          vp.description, vp.approval_status, vp.shop_image,
          u.full_name, u.email
        FROM VendorProfiles vp
        JOIN Users u ON u.user_id = vp.user_id
        JOIN ShopCategories sc ON sc.category_id = vp.category_id
        WHERE vp.user_id = @user_id
      `);

    if (!result.recordset[0]) {
      return res.status(404).json({ success: false, message: 'Vendor profile not found.' });
    }

    return res.json({ success: true, profile: result.recordset[0] });

  } catch (err) {
    console.error('[vendor getProfile]', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
}


// ─────────────────────────────────────────────────────────────
//  PUT /api/vendor/profile
// ─────────────────────────────────────────────────────────────
export async function updateProfile(req, res) {
  const { shop_name, shop_category, description, shop_image } = req.body;

  if (!shop_name || !shop_category) {
    return res.status(400).json({ success: false, message: 'Shop name and category are required.' });
  }

  try {
    const pool = await getPool();

    // Resolve category name to ID
    const catResult = await pool.request()
      .input('cat_name', sql.NVarChar, shop_category)
      .query('SELECT category_id FROM ShopCategories WHERE category_name = @cat_name');
    
    let category_id = catResult.recordset[0]?.category_id;
    
    // Fallback for new categories or typos
    if (!category_id) {
       const otherResult = await pool.request().query("SELECT category_id FROM ShopCategories WHERE category_name = 'Other'");
       category_id = otherResult.recordset[0].category_id;
    }

    await pool.request()
      .input('user_id',       sql.Int,          req.user.user_id)
      .input('shop_name',     sql.NVarChar(100), shop_name)
      .input('category_id',   sql.Int,           category_id)
      .input('description',   sql.NVarChar(500), description || '')
      .input('shop_image',    sql.NVarChar(sql.MAX), shop_image || null)
      .query(`
        UPDATE VendorProfiles
        SET shop_name = @shop_name, category_id = @category_id, description = @description, shop_image = @shop_image
        WHERE user_id = @user_id
      `);

    return res.json({ success: true, message: 'Profile updated successfully.' });

  } catch (err) {
    console.error('[vendor updateProfile]', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
}


// ─────────────────────────────────────────────────────────────
//  GET /api/vendor/products
// ─────────────────────────────────────────────────────────────
export async function getProducts(req, res) {
  try {
    const pool      = await getPool();
    const vendor_id = await getVendorId(pool, req.user.user_id);

    if (!vendor_id) return res.status(404).json({ success: false, message: 'Vendor profile not found.' });

    const result = await pool.request()
      .input('vendor_id', sql.Int, vendor_id)
      .query(`
        SELECT product_id, name, category, price, stock, in_stock, description, product_image, created_at
        FROM Products
        WHERE vendor_id = @vendor_id
        ORDER BY created_at DESC
      `);

    return res.json({ success: true, products: result.recordset });

  } catch (err) {
    console.error('[vendor getProducts]', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
}


// ─────────────────────────────────────────────────────────────
//  POST /api/vendor/products
// ─────────────────────────────────────────────────────────────
export async function addProduct(req, res) {
  const { name, category, price, stock, description, product_image } = req.body;

  if (!name || !category || price == null) {
    return res.status(400).json({ success: false, message: 'Name, category, and price are required.' });
  }

  try {
    const pool      = await getPool();
    const vendor_id = await getVendorId(pool, req.user.user_id);

    if (!vendor_id) return res.status(404).json({ success: false, message: 'Vendor profile not found.' });

    const result = await pool.request()
      .input('vendor_id',   sql.Int,           vendor_id)
      .input('name',        sql.NVarChar(100),  name)
      .input('category',    sql.NVarChar(50),   category)
      .input('price',       sql.Decimal(10, 2), price)
      .input('stock',       sql.Int,            stock || 0)
      .input('in_stock',    sql.Bit,            stock > 0 ? 1 : 0)
      .input('description', sql.NVarChar(500),  description || '')
      .input('product_image', sql.NVarChar(sql.MAX), product_image || null)
      .query(`
        INSERT INTO Products (vendor_id, name, category, price, stock, in_stock, description, product_image)
        OUTPUT INSERTED.product_id
        VALUES (@vendor_id, @name, @category, @price, @stock, @in_stock, @description, @product_image)
      `);

    return res.status(201).json({
      success: true,
      message: 'Product added successfully.',
      product_id: result.recordset[0].product_id,
    });

  } catch (err) {
    console.error('[vendor addProduct]', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
}


// ─────────────────────────────────────────────────────────────
//  PUT /api/vendor/products/:id
// ─────────────────────────────────────────────────────────────
export async function updateProduct(req, res) {
  const product_id = parseInt(req.params.id);
  const { name, category, price, stock, description, product_image } = req.body;

  if (isNaN(product_id)) return res.status(400).json({ success: false, message: 'Invalid product ID.' });

  try {
    const pool      = await getPool();
    const vendor_id = await getVendorId(pool, req.user.user_id);

    await pool.request()
      .input('product_id',  sql.Int,           product_id)
      .input('vendor_id',   sql.Int,           vendor_id)
      .input('name',        sql.NVarChar(100),  name)
      .input('category',    sql.NVarChar(50),   category)
      .input('price',       sql.Decimal(10, 2), price)
      .input('stock',       sql.Int,            stock ?? 0)
      .input('in_stock',    sql.Bit,            stock > 0 ? 1 : 0)
      .input('description', sql.NVarChar(500),  description || '')
      .input('product_image', sql.NVarChar(sql.MAX), product_image || null)
      .query(`
        UPDATE Products
        SET name = @name, category = @category, price = @price,
            stock = @stock, in_stock = @in_stock,
            description = @description, product_image = @product_image, updated_at = GETDATE()
        WHERE product_id = @product_id AND vendor_id = @vendor_id
      `);

    return res.json({ success: true, message: 'Product updated successfully.' });

  } catch (err) {
    console.error('[vendor updateProduct]', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
}


// ─────────────────────────────────────────────────────────────
//  DELETE /api/vendor/products/:id
// ─────────────────────────────────────────────────────────────
export async function deleteProduct(req, res) {
  const product_id = parseInt(req.params.id);

  if (isNaN(product_id)) return res.status(400).json({ success: false, message: 'Invalid product ID.' });

  try {
    const pool      = await getPool();
    const vendor_id = await getVendorId(pool, req.user.user_id);

    await pool.request()
      .input('product_id', sql.Int, product_id)
      .input('vendor_id',  sql.Int, vendor_id)
      .query('DELETE FROM Products WHERE product_id = @product_id AND vendor_id = @vendor_id');

    return res.json({ success: true, message: 'Product deleted.' });

  } catch (err) {
    console.error('[vendor deleteProduct]', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
}


// ─────────────────────────────────────────────────────────────
//  GET /api/vendor/orders
// ─────────────────────────────────────────────────────────────
export async function getOrders(req, res) {
  try {
    const pool      = await getPool();
    const vendor_id = await getVendorId(pool, req.user.user_id);

    if (!vendor_id) return res.status(404).json({ success: false, message: 'Vendor profile not found.' });

    // Get orders
    const ordersResult = await pool.request()
      .input('vendor_id', sql.Int, vendor_id)
      .query(`
        SELECT
          o.order_id, o.status, o.total_price, o.created_at,
          u.full_name AS customer_name, u.email AS customer_email
        FROM Orders o
        JOIN Users u ON u.user_id = o.resident_id
        WHERE o.vendor_id = @vendor_id
        ORDER BY o.created_at DESC
      `);

    // Get order items for each order
    const orders = ordersResult.recordset;

    if (orders.length > 0) {
      const orderIds = orders.map(o => o.order_id).join(',');
      const itemsResult = await pool.request().query(`
        SELECT
          oi.order_id, oi.quantity, oi.unit_price,
          p.name AS product_name
        FROM OrderItems oi
        JOIN Products p ON p.product_id = oi.product_id
        WHERE oi.order_id IN (${orderIds})
      `);

      // Attach items to their orders
      const itemsByOrder = {};
      itemsResult.recordset.forEach(item => {
        if (!itemsByOrder[item.order_id]) itemsByOrder[item.order_id] = [];
        itemsByOrder[item.order_id].push(item);
      });

      orders.forEach(order => {
        order.items = itemsByOrder[order.order_id] || [];
      });
    }

    return res.json({ success: true, orders });

  } catch (err) {
    console.error('[vendor getOrders]', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
}


// ─────────────────────────────────────────────────────────────
//  PATCH /api/vendor/orders/:id/status
// ─────────────────────────────────────────────────────────────
export async function updateOrderStatus(req, res) {
  const order_id = parseInt(req.params.id);
  const { status } = req.body;

  const validStatuses = ['accepted', 'preparing', 'delivered', 'rejected'];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ success: false, message: `Status must be one of: ${validStatuses.join(', ')}` });
  }

  try {
    const pool      = await getPool();
    const vendor_id = await getVendorId(pool, req.user.user_id);

    await pool.request()
      .input('order_id',  sql.Int,          order_id)
      .input('vendor_id', sql.Int,          vendor_id)
      .input('status',    sql.NVarChar(20), status)
      .query(`
        UPDATE Orders
        SET status = @status, updated_at = GETDATE()
        WHERE order_id = @order_id AND vendor_id = @vendor_id
      `);

    return res.json({ success: true, message: `Order marked as ${status}.` });

  } catch (err) {
    console.error('[vendor updateOrderStatus]', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
}