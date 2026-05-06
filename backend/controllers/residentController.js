import { getPool, sql } from '../db/db.js';
import { isShopOpen } from '../utils/shopUtils.js';


// ─────────────────────────────────────────────────────────────
//  GET /api/resident/shops
//  All approved vendors (shops) with search, filter, and pagination
// ─────────────────────────────────────────────────────────────
export async function getShops(req, res) {
  let { search = '', category = 'All', page = 1, limit = 12 } = req.query;

  // Validation
  page = parseInt(page);
  limit = parseInt(limit);
  if (isNaN(page) || page < 1) page = 1;
  if (isNaN(limit) || limit < 1) limit = 12;

  try {
    const pool = await getPool();
    const offset = (page - 1) * limit;

    const query = `
      SELECT
        vp.vendor_id,
        vp.shop_name,
        vp.description,
        vp.shop_image,
        sc.category_name as shop_category,
        sc.primary_color,
        sc.secondary_color,
        vp.avg_delivery_time,
        vp.opening_time,
        vp.closing_time,
        vp.is_accepting_orders,
        u.full_name AS owner_name,
        (SELECT COUNT(*) FROM Products p WHERE p.vendor_id = vp.vendor_id AND p.in_stock = 1 AND (p.is_deleted = 0 OR p.is_deleted IS NULL)) AS product_count,
        COUNT(*) OVER() AS total_count
      FROM VendorProfiles vp
      JOIN Users u ON u.user_id = vp.user_id
      JOIN ShopCategories sc ON sc.category_id = vp.category_id
      WHERE vp.approval_status = 'approved'
        AND u.is_active = 1
        AND u.is_blocked = 0
        AND (@category = 'All' OR sc.category_name = @category)
        AND (@search = '' OR vp.shop_name LIKE '%' + @search + '%' OR vp.description LIKE '%' + @search + '%')
      ORDER BY vp.shop_name
      OFFSET @offset ROWS FETCH NEXT @limit ROWS ONLY
    `;

    const result = await pool.request()
      .input('category', sql.NVarChar, category)
      .input('search',   sql.NVarChar, search)
      .input('offset',   sql.Int,      offset)
      .input('limit',    sql.Int,      limit)
      .query(query);

    const shops = result.recordset;
    const total = shops.length > 0 ? shops[0].total_count : 0;

    return res.json({ 
      success: true, 
      shops,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit)
      }
    });

  } catch (err) {
    console.error('[getShops]', err);
    return res.status(500).json({ success: false, message: 'Server error while fetching shops.' });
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
          vp.vendor_id, vp.shop_name, sc.category_name AS shop_category, vp.description, vp.shop_image,
          u.full_name AS owner_name,
          sc.primary_color, sc.secondary_color,
          vp.avg_delivery_time, vp.opening_time, vp.closing_time, vp.is_accepting_orders,
          vp.delivery_fee
        FROM VendorProfiles vp
        JOIN Users u ON u.user_id = vp.user_id
        JOIN ShopCategories sc ON sc.category_id = vp.category_id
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
        SELECT product_id, name, category, price, stock, in_stock, description, product_image
        FROM Products
        WHERE vendor_id = @vendor_id AND (is_deleted = 0 OR is_deleted IS NULL)
        ORDER BY category, name
      `);

    const shop = shopResult.recordset[0];
    
    // Add real-time status calculation (taking vacation mode into account)
    shop.isOpen = isShopOpen(shop.opening_time, shop.closing_time) && (shop.is_accepting_orders !== false);

    return res.json({
      success:  true,
      shop,
      products: productsResult.recordset,
    });

  } catch (err) {
    console.error('[getShopDetails]', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
}


// ─────────────────────────────────────────────────────────────
//  GET /api/resident/shops/:vendorId/v2
//  Optimized: Pagination, Filtering, Search, Real-time Status
// ─────────────────────────────────────────────────────────────
export async function getShopDetailsV2(req, res) {
  const vendor_id = parseInt(req.params.vendorId);
  let { page = 1, limit = 12, category = 'All', search = '' } = req.query;

  if (isNaN(vendor_id)) return res.status(400).json({ success: false, message: 'Invalid shop ID.' });
  
  page = parseInt(page);
  limit = parseInt(limit);
  if (isNaN(page) || page < 1) page = 1;
  if (isNaN(limit) || limit < 1) limit = 12;

  try {
    const pool = await getPool();
    const offset = (page - 1) * limit;

    const shopResult = await pool.request()
      .input('vendor_id', sql.Int, vendor_id)
      .query(`
        SELECT
          vp.vendor_id, vp.shop_name, sc.category_name as shop_category, 
          vp.description, vp.shop_image, vp.avg_delivery_time,
          vp.opening_time, vp.closing_time, vp.is_accepting_orders,
          sc.primary_color, sc.secondary_color, vp.delivery_fee,
          (SELECT AVG(CAST(rating AS DECIMAL(3,2))) FROM ShopReviews WHERE vendor_id = vp.vendor_id) as avg_rating,
          (SELECT COUNT(*) FROM ShopReviews WHERE vendor_id = vp.vendor_id) as total_reviews
        FROM VendorProfiles vp
        JOIN ShopCategories sc ON vp.category_id = sc.category_id
        WHERE vp.vendor_id = @vendor_id AND vp.approval_status = 'approved'
      `);

    const shop = shopResult.recordset[0];
    if (!shop) return res.status(404).json({ success: false, message: 'Shop not found.' });

    shop.isOpen = isShopOpen(shop.opening_time, shop.closing_time) && (shop.is_accepting_orders !== false);

    const productsResult = await pool.request()
      .input('vendor_id', sql.Int,      vendor_id)
      .input('category',  sql.NVarChar, category)
      .input('search',    sql.NVarChar, search)
      .input('offset',    sql.Int,      offset)
      .input('limit',     sql.Int,      limit)
      .query(`
        SELECT 
          product_id, name, category, price, stock, in_stock, description, product_image,
          COUNT(*) OVER() AS total_count
        FROM Products
        WHERE vendor_id = @vendor_id AND (is_deleted = 0 OR is_deleted IS NULL)
          AND (@category = 'All' OR category = @category)
          AND (@search = '' OR name LIKE '%' + @search + '%' OR description LIKE '%' + @search + '%')
        ORDER BY category, name
        OFFSET @offset ROWS FETCH NEXT @limit ROWS ONLY
      `);

    const products = productsResult.recordset;
    const totalProducts = products.length > 0 ? products[0].total_count : 0;

    return res.json({
      success: true,
      shop,
      products,
      pagination: {
        page,
        limit,
        totalProducts,
        totalPages: Math.ceil(totalProducts / limit)
      },
      filters: {
        activeCategory: category,
        searchQuery: search
      }
    });

  } catch (err) {
    console.error('[getShopDetailsV2]', err);
    return res.status(500).json({ success: false, message: 'Server error while fetching shop details.' });
  }
}


// ─────────────────────────────────────────────────────────────
//  POST /api/resident/orders
//  Place an order
// ─────────────────────────────────────────────────────────────
export async function placeOrder(req, res) {
  const { vendor_id, items } = req.body;

  if (!vendor_id || !items || items.length === 0) {
    return res.status(400).json({ success: false, message: 'vendor_id and items are required.' });
  }

  const pool = await getPool();
  const transaction = new sql.Transaction(pool);

  try {
    await transaction.begin();
    const request = new sql.Request(transaction);

    const shopResult = await request
      .input('v_id', sql.Int, vendor_id)
      .query(`
        SELECT vp.opening_time, vp.closing_time, vp.is_accepting_orders, 
               vp.delivery_fee, vp.commission_rate,
               u.is_active, u.is_blocked
        FROM VendorProfiles vp
        JOIN Users u ON u.user_id = vp.user_id
        WHERE vp.vendor_id = @v_id
      `);
    
    const shop = shopResult.recordset[0];
    if (!shop) throw new Error('SHOP_NOT_FOUND');
    if (shop.is_blocked) throw new Error('VENDOR_BLOCKED');
    if (!shop.is_active) throw new Error('VENDOR_INACTIVE');
    if (shop.is_accepting_orders === false) throw new Error('SHOP_PAUSED');
    if (!isShopOpen(shop.opening_time, shop.closing_time)) throw new Error('SHOP_CLOSED');

    const commission_rate = shop.commission_rate || 5.0;

    let total_price = 0;
    const orderItems = [];

    for (const item of items) {
      if (!item.product_id || !item.quantity || item.quantity <= 0) throw new Error('INVALID_ITEM');

      const stockUpdate = await request
        .input(`p_id_${item.product_id}`, sql.Int, item.product_id)
        .input(`v_id_check_${item.product_id}`, sql.Int, vendor_id)
        .input(`qty_${item.product_id}`, sql.Int, item.quantity)
        .query(`
          UPDATE Products
          SET stock = stock - @qty_${item.product_id},
              in_stock = CASE WHEN (stock - @qty_${item.product_id}) <= 0 THEN 0 ELSE 1 END,
              updated_at = GETDATE()
          OUTPUT INSERTED.name, INSERTED.price
          WHERE product_id = @p_id_${item.product_id}
            AND vendor_id = @v_id_check_${item.product_id}
            AND stock >= @qty_${item.product_id}
            AND (is_deleted = 0 OR is_deleted IS NULL)
        `);

      if (stockUpdate.rowsAffected[0] === 0) {
        const check = await request.query(`SELECT name FROM Products WHERE product_id = @p_id_${item.product_id}`);
        const p = check.recordset[0];
        if (!p) throw new Error(`PRODUCT_NOT_FOUND:${item.product_id}`);
        throw new Error(`INSUFFICIENT_STOCK:${p.name}`);
      }

      const product = stockUpdate.recordset[0];
      total_price += (product.price * item.quantity);
      orderItems.push({ product_id: item.product_id, quantity: item.quantity, unit_price: product.price });
    }

    const commission_amount = (total_price * commission_rate) / 100;

    const orderInsert = await request
      .input('res_id',     sql.Int,           req.user.user_id)
      .input('vend_id',    sql.Int,           vendor_id)
      .input('total_p',    sql.Decimal(10,2), total_price + Number(shop.delivery_fee))
      .input('d_fee',      sql.Decimal(10,2), shop.delivery_fee)
      .input('comm_rate',  sql.Decimal(5,2),  commission_rate)
      .input('comm_amt',   sql.Decimal(10,2), commission_amount)
      .query(`
        INSERT INTO Orders (resident_id, vendor_id, total_price, delivery_fee, status, commission_rate, commission_amount, created_at, updated_at)
        OUTPUT INSERTED.order_id
        VALUES (@res_id, @vend_id, @total_p, @d_fee, 'pending', @comm_rate, @comm_amt, GETDATE(), GETDATE())
      `);

    const order_id = orderInsert.recordset[0].order_id;

    for (const oi of orderItems) {
      await request
        .input(`oi_order_${oi.product_id}`, sql.Int,           order_id)
        .input(`oi_prod_${oi.product_id}`,  sql.Int,           oi.product_id)
        .input(`oi_qty_${oi.product_id}`,   sql.Int,           oi.quantity)
        .input(`oi_price_${oi.product_id}`, sql.Decimal(10,2), oi.unit_price)
        .query(`
          INSERT INTO OrderItems (order_id, product_id, quantity, unit_price)
          VALUES (@oi_order_${oi.product_id}, @oi_prod_${oi.product_id}, @oi_qty_${oi.product_id}, @oi_price_${oi.product_id})
        `);
    }

    await transaction.commit();
    return res.status(201).json({ success: true, message: 'Order placed successfully!', order_id });

  } catch (err) {
    if (transaction._isOccupied) await transaction.rollback();
    let statusCode = 400;
    let message = 'Failed to place order.';

    if (err.message === 'SHOP_CLOSED') message = 'This shop is currently closed.';
    else if (err.message === 'SHOP_PAUSED') message = 'This shop is currently taking a break.';
    else if (err.message === 'SHOP_NOT_FOUND') message = 'Shop not found.';
    else if (err.message === 'VENDOR_BLOCKED') message = 'This vendor is currently blocked.';
    else if (err.message === 'VENDOR_INACTIVE') message = 'This vendor is currently inactive.';
    else if (err.message.startsWith('INSUFFICIENT_STOCK')) message = `${err.message.split(':')[1]} is insufficient.`;
    else { statusCode = 500; message = 'Internal server error.'; }

    return res.status(statusCode).json({ success: false, message });
  }
}


export async function getMyOrders(req, res) {
  let { page = 1, limit = 10 } = req.query;
  page = parseInt(page); limit = parseInt(limit);
  const offset = (page - 1) * limit;

  try {
    const pool = await getPool();
    const ordersResult = await pool.request()
      .input('rid', sql.Int, req.user.user_id)
      .input('offset', sql.Int, offset)
      .input('limit', sql.Int, limit)
      .query(`
        SELECT o.order_id, o.status, o.total_price, o.created_at, vp.shop_name, COUNT(*) OVER() as total_count
        FROM Orders o
        JOIN VendorProfiles vp ON o.vendor_id = vp.vendor_id
        WHERE o.resident_id = @rid
        ORDER BY o.created_at DESC
        OFFSET @offset ROWS FETCH NEXT @limit ROWS ONLY
      `);

    const orders = ordersResult.recordset;
    if (orders.length > 0) {
      const orderIds = orders.map(o => o.order_id).join(',');
      const items = await pool.request().query(`
        SELECT oi.order_id, oi.quantity, p.name as product_name
        FROM OrderItems oi JOIN Products p ON p.product_id = oi.product_id
        WHERE oi.order_id IN (${orderIds})
      `);
      const itemsMap = {};
      items.recordset.forEach(i => { if(!itemsMap[i.order_id]) itemsMap[i.order_id] = []; itemsMap[i.order_id].push(i); });
      orders.forEach(o => o.items = itemsMap[o.order_id] || []);
    }

    return res.json({ success: true, orders, pagination: { page, limit, total: orders[0]?.total_count || 0 } });
  } catch (err) { return res.status(500).json({ success: false }); }
}


export async function getOrderDetails(req, res) {
  const order_id = parseInt(req.params.id);
  try {
    const pool = await getPool();
    const orderResult = await pool.request()
      .input('oid', sql.Int, order_id)
      .input('rid', sql.Int, req.user.user_id)
      .query(`
        SELECT o.*, vp.shop_name, r.flat_number
        FROM Orders o
        JOIN VendorProfiles vp ON o.vendor_id = vp.vendor_id
        JOIN Residents r ON r.user_id = o.resident_id
        WHERE o.order_id = @oid AND o.resident_id = @rid
      `);
    const order = orderResult.recordset[0];
    if (!order) return res.status(404).json({ success: false });
    const items = await pool.request().input('oid', sql.Int, order_id).query(`
      SELECT oi.*, p.name as product_name FROM OrderItems oi JOIN Products p ON p.product_id = oi.product_id WHERE oi.order_id = @oid
    `);
    order.items = items.recordset;
    return res.json({ success: true, order });
  } catch (err) { return res.status(500).json({ success: false }); }
}


export async function cancelOrder(req, res) {
  const order_id = parseInt(req.params.id);
  const pool = await getPool();
  const transaction = new sql.Transaction(pool);
  try {
    await transaction.begin();
    const request = new sql.Request(transaction);
    const order = (await request.input('oid', sql.Int, order_id).input('rid', sql.Int, req.user.user_id).query(`SELECT status FROM Orders WHERE order_id = @oid AND resident_id = @rid`)).recordset[0];
    if (!order || order.status !== 'pending') throw new Error('INVALID');

    await request.query(`UPDATE Orders SET status = 'cancelled', updated_at = GETDATE() WHERE order_id = ${order_id}`);
    const items = (await request.query(`SELECT product_id, quantity FROM OrderItems WHERE order_id = ${order_id}`)).recordset;
    for (const i of items) { await request.query(`UPDATE Products SET stock = stock + ${i.quantity}, in_stock = 1 WHERE product_id = ${i.product_id}`); }
    await transaction.commit();
    return res.json({ success: true, message: 'Cancelled' });
  } catch (err) { if (transaction._isOccupied) await transaction.rollback(); return res.status(400).json({ success: false }); }
}


export async function getProfile(req, res) {
  try {
    const pool = await getPool();
    const result = await pool.request().input('uid', sql.Int, req.user.user_id).query(`
      SELECT u.full_name, u.email, r.phone_number, r.flat_number FROM Users u JOIN Residents r ON u.user_id = r.user_id WHERE u.user_id = @uid
    `);
    return res.json({ success: true, profile: result.recordset[0] });
  } catch (err) { return res.status(500).json({ success: false }); }
}


export async function updateProfile(req, res) {
  const { full_name, phone_number } = req.body;
  const pool = await getPool();
  const transaction = new sql.Transaction(pool);
  try {
    await transaction.begin();
    const request = new sql.Request(transaction);
    await request.input('uid', sql.Int, req.user.user_id).input('name', sql.NVarChar, full_name).query(`UPDATE Users SET full_name = @name WHERE user_id = @uid`);
    await request.input('uid', sql.Int, req.user.user_id).input('phone', sql.NVarChar, phone_number).query(`UPDATE Residents SET phone_number = @phone WHERE user_id = @uid`);
    await transaction.commit();
    return res.json({ success: true });
  } catch (err) { if (transaction._isOccupied) await transaction.rollback(); return res.status(500).json({ success: false }); }
}


export async function getShopReviews(req, res) {
  const { vendorId } = req.params;
  try {
    const pool = await getPool();
    const result = await pool.request().input('vid', sql.Int, vendorId).query(`
      SELECT sr.*, u.full_name as author_name FROM ShopReviews sr JOIN Users u ON sr.resident_id = u.user_id WHERE sr.vendor_id = @vid ORDER BY sr.created_at DESC
    `);
    return res.json({ success: true, reviews: result.recordset });
  } catch (err) { return res.status(500).json({ success: false }); }
}


export async function postShopReview(req, res) {
  const { rating, comment } = req.body;
  const vendor_id = parseInt(req.params.vendorId);
  try {
    const pool = await getPool();
    const order = (await pool.request().input('rid', sql.Int, req.user.user_id).input('vid', sql.Int, vendor_id).query(`
      SELECT TOP 1 order_id FROM Orders WHERE resident_id = @rid AND vendor_id = @vid AND status IN ('delivered', 'completed')
    `)).recordset[0];
    if (!order) return res.status(403).json({ success: false, message: 'No delivered order' });
    
    await pool.request().input('vid', sql.Int, vendor_id).input('rid', sql.Int, req.user.user_id).input('rate', sql.Int, rating).input('msg', sql.NVarChar, comment).query(`
      INSERT INTO ShopReviews (vendor_id, resident_id, rating, comment, created_at) VALUES (@vid, @rid, @rate, @msg, GETDATE())
    `);
    return res.json({ success: true });
  } catch (err) { return res.status(500).json({ success: false }); }
}

// ─────────────────────────────────────────────────────────────
//  POST /api/resident/orders/:id/confirm
// ─────────────────────────────────────────────────────────────
export async function confirmOrder(req, res) {
  const order_id = parseInt(req.params.id);
  const resident_id = req.user.user_id;

  try {
    const pool = await getPool();
    const result = await pool.request()
      .input('oid', sql.Int, order_id)
      .input('rid', sql.Int, resident_id)
      .query(`
        UPDATE Orders 
        SET status = 'completed', updated_at = GETDATE()
        WHERE order_id = @oid AND resident_id = @rid 
          AND status IN ('out_for_delivery', 'delivered')
      `);

    if (result.rowsAffected[0] === 0) {
      return res.status(400).json({ success: false, message: 'Order cannot be confirmed. It must be delivered first.' });
    }

    return res.json({ success: true, message: 'Order confirmed! Thank you for shopping.' });
  } catch (err) {
    console.error('[confirmOrder]', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
}