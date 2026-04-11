// controllers/residentController.js
import { getPool, sql } from '../db/db.js';


// ─────────────────────────────────────────────────────────────
//  GET /api/resident/shops
//  All approved vendors (shops)
// ─────────────────────────────────────────────────────────────
export async function getShops(req, res) {
  try {
    const pool = await getPool();

    const result = await pool.request().query(`
      SELECT
        vp.vendor_id,
        vp.shop_name,
        vp.shop_category,
        vp.description,
        u.full_name AS owner_name,
        (SELECT COUNT(*) FROM Products p WHERE p.vendor_id = vp.vendor_id AND p.in_stock = 1) AS product_count
      FROM VendorProfiles vp
      JOIN Users u ON u.user_id = vp.user_id
      WHERE vp.approval_status = 'approved'
        AND u.is_active = 1
        AND u.is_blocked = 0
      ORDER BY vp.shop_name
    `);

    return res.json({ success: true, shops: result.recordset });

  } catch (err) {
    console.error('[getShops]', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
}


// ─────────────────────────────────────────────────────────────
//  GET /api/resident/shops/:vendorId
//  Single shop details + products
// ─────────────────────────────────────────────────────────────
export async function getShopDetails(req, res) {
  const vendor_id = parseInt(req.params.vendorId);

  if (isNaN(vendor_id)) {
    return res.status(400).json({ success: false, message: 'Invalid shop ID.' });
  }

  try {
    const pool = await getPool();

    // Shop info
    const shopResult = await pool.request()
      .input('vendor_id', sql.Int, vendor_id)
      .query(`
        SELECT
          vp.vendor_id, vp.shop_name, vp.shop_category, vp.description,
          u.full_name AS owner_name
        FROM VendorProfiles vp
        JOIN Users u ON u.user_id = vp.user_id
        WHERE vp.vendor_id = @vendor_id
          AND vp.approval_status = 'approved'
      `);

    if (!shopResult.recordset[0]) {
      return res.status(404).json({ success: false, message: 'Shop not found.' });
    }

    // Products
    const productsResult = await pool.request()
      .input('vendor_id', sql.Int, vendor_id)
      .query(`
        SELECT product_id, name, category, price, stock, in_stock, description
        FROM Products
        WHERE vendor_id = @vendor_id
        ORDER BY category, name
      `);

    return res.json({
      success:  true,
      shop:     shopResult.recordset[0],
      products: productsResult.recordset,
    });

  } catch (err) {
    console.error('[getShopDetails]', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
}


// ─────────────────────────────────────────────────────────────
//  POST /api/resident/orders
//  Place an order
// ─────────────────────────────────────────────────────────────
export async function placeOrder(req, res) {
  const { vendor_id, items } = req.body;
  // items: [{ product_id, quantity }]

  if (!vendor_id || !items || items.length === 0) {
    return res.status(400).json({ success: false, message: 'vendor_id and items are required.' });
  }

  try {
    const pool = await getPool();

    // 1. Validate products and calculate total
    let total_price = 0;
    const enrichedItems = [];

    for (const item of items) {
      const result = await pool.request()
        .input('product_id', sql.Int, item.product_id)
        .input('vendor_id',  sql.Int, vendor_id)
        .query(`
          SELECT product_id, name, price, in_stock, stock
          FROM Products
          WHERE product_id = @product_id AND vendor_id = @vendor_id
        `);

      const product = result.recordset[0];

      if (!product) {
        return res.status(400).json({ success: false, message: `Product ${item.product_id} not found.` });
      }
      if (!product.in_stock || product.stock < item.quantity) {
        return res.status(400).json({ success: false, message: `${product.name} is out of stock.` });
      }

      total_price += product.price * item.quantity;
      enrichedItems.push({ ...item, unit_price: product.price });
    }

    // 2. Insert Order
    const orderInsert = await pool.request()
      .input('resident_id', sql.Int,           req.user.user_id)
      .input('vendor_id',   sql.Int,           vendor_id)
      .input('total_price', sql.Decimal(10,2), total_price)
      .query(`
        INSERT INTO Orders (resident_id, vendor_id, total_price, status)
        OUTPUT INSERTED.order_id
        VALUES (@resident_id, @vendor_id, @total_price, 'pending')
      `);

    const order_id = orderInsert.recordset[0].order_id;

    // 3. Insert Order Items + reduce stock
    for (const item of enrichedItems) {
      await pool.request()
        .input('order_id',   sql.Int,           order_id)
        .input('product_id', sql.Int,           item.product_id)
        .input('quantity',   sql.Int,           item.quantity)
        .input('unit_price', sql.Decimal(10,2), item.unit_price)
        .query(`
          INSERT INTO OrderItems (order_id, product_id, quantity, unit_price)
          VALUES (@order_id, @product_id, @quantity, @unit_price)
        `);

      // Reduce stock
      await pool.request()
        .input('product_id', sql.Int, item.product_id)
        .input('quantity',   sql.Int, item.quantity)
        .query(`
          UPDATE Products
          SET stock    = stock - @quantity,
              in_stock = CASE WHEN (stock - @quantity) <= 0 THEN 0 ELSE 1 END,
              updated_at = GETDATE()
          WHERE product_id = @product_id
        `);
    }

    return res.status(201).json({
      success:  true,
      message:  'Order placed successfully!',
      order_id,
    });

  } catch (err) {
    console.error('[placeOrder]', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
}


// ─────────────────────────────────────────────────────────────
//  GET /api/resident/orders
//  All orders for logged-in resident
// ─────────────────────────────────────────────────────────────
export async function getMyOrders(req, res) {
  try {
    const pool = await getPool();

    const ordersResult = await pool.request()
      .input('resident_id', sql.Int, req.user.user_id)
      .query(`
        SELECT
          o.order_id, o.status, o.total_price, o.created_at, o.updated_at,
          vp.shop_name, vp.shop_category
        FROM Orders o
        JOIN VendorProfiles vp ON vp.vendor_id = o.vendor_id
        WHERE o.resident_id = @resident_id
        ORDER BY o.created_at DESC
      `);

    const orders = ordersResult.recordset;

    // Attach items to each order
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
    console.error('[getMyOrders]', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
}


// ─────────────────────────────────────────────────────────────
//  GET /api/resident/orders/:id
//  Single order details for tracking
// ─────────────────────────────────────────────────────────────
export async function getOrderDetails(req, res) {
  const order_id = parseInt(req.params.id);

  if (isNaN(order_id)) {
    return res.status(400).json({ success: false, message: 'Invalid order ID.' });
  }

  try {
    const pool = await getPool();

    const orderResult = await pool.request()
      .input('order_id',    sql.Int, order_id)
      .input('resident_id', sql.Int, req.user.user_id)
      .query(`
        SELECT
          o.order_id, o.status, o.total_price, o.created_at, o.updated_at,
          vp.shop_name, vp.shop_category,
          r.flat_number
        FROM Orders o
        JOIN VendorProfiles vp ON vp.vendor_id = o.vendor_id
        JOIN Residents r ON r.user_id = o.resident_id
        WHERE o.order_id = @order_id AND o.resident_id = @resident_id
      `);

    const order = orderResult.recordset[0];
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found.' });
    }

    // Get items
    const itemsResult = await pool.request()
      .input('order_id', sql.Int, order_id)
      .query(`
        SELECT oi.quantity, oi.unit_price, p.name AS product_name
        FROM OrderItems oi
        JOIN Products p ON p.product_id = oi.product_id
        WHERE oi.order_id = @order_id
      `);

    order.items = itemsResult.recordset;

    return res.json({ success: true, order });

  } catch (err) {
    console.error('[getOrderDetails]', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
}