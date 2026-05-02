import { getPool, sql } from '../db/db.js';
import { isShopOpen } from '../utils/shopUtils.js';


// ─────────────────────────────────────────────────────────────
//  GET /api/resident/shops
//  All approved vendors (shops)
// ─────────────────────────────────────────────────────────────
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

    // We use COUNT(*) OVER() to get total count for pagination while fetching current page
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
        u.full_name AS owner_name,
        (SELECT COUNT(*) FROM Products p WHERE p.vendor_id = vp.vendor_id AND p.in_stock = 1) AS product_count,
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
          vp.avg_delivery_time, vp.opening_time, vp.closing_time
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
        WHERE vendor_id = @vendor_id
        ORDER BY category, name
      `);

    const shop = shopResult.recordset[0];
    
    // Add real-time status calculation
    shop.isOpen = isShopOpen(shop.opening_time, shop.closing_time);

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

  // 1. Validation & Parsing
  if (isNaN(vendor_id)) return res.status(400).json({ success: false, message: 'Invalid shop ID.' });
  
  page = parseInt(page);
  limit = parseInt(limit);
  if (isNaN(page) || page < 1) page = 1;
  if (isNaN(limit) || limit < 1) limit = 12;

  try {
    const pool = await getPool();
    const offset = (page - 1) * limit;

    // 2. Fetch Shop Metadata (Fast query, single row)
    const shopResult = await pool.request()
      .input('vendor_id', sql.Int, vendor_id)
      .query(`
        SELECT
          vp.vendor_id, vp.shop_name, sc.category_name as shop_category, 
          vp.description, vp.shop_image, vp.avg_delivery_time,
          vp.opening_time, vp.closing_time,
          sc.primary_color, sc.secondary_color,
          (SELECT AVG(CAST(rating AS DECIMAL(3,2))) FROM ShopReviews WHERE vendor_id = vp.vendor_id) as avg_rating,
          (SELECT COUNT(*) FROM ShopReviews WHERE vendor_id = vp.vendor_id) as total_reviews
        FROM VendorProfiles vp
        JOIN ShopCategories sc ON vp.category_id = sc.category_id
        WHERE vp.vendor_id = @vendor_id AND vp.approval_status = 'approved'
      `);

    const shop = shopResult.recordset[0];
    if (!shop) return res.status(404).json({ success: false, message: 'Shop not found.' });

    // Attach real-time operational status
    shop.isOpen = isShopOpen(shop.opening_time, shop.closing_time);

    // 3. Fetch Paginated & Filtered Products
    // We use COUNT(*) OVER() to avoid a separate COUNT query (Optimization)
    // We use the IX_Products_VendorCategory index we created in Phase 1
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
        WHERE vendor_id = @vendor_id
          AND (@category = 'All' OR category = @category)
          AND (@search = '' OR name LIKE '%' + @search + '%' OR description LIKE '%' + @search + '%')
        ORDER BY category, name
        OFFSET @offset ROWS FETCH NEXT @limit ROWS ONLY
      `);

    const products = productsResult.recordset;
    const totalProducts = products.length > 0 ? products[0].total_count : 0;

    // 4. Return Structured Response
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
          vp.shop_name, sc.category_name AS shop_category
        FROM Orders o
        JOIN VendorProfiles vp ON vp.vendor_id = o.vendor_id
        JOIN ShopCategories sc ON sc.category_id = vp.category_id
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
          vp.shop_name, sc.category_name AS shop_category,
          r.flat_number
        FROM Orders o
        JOIN VendorProfiles vp ON vp.vendor_id = o.vendor_id
        JOIN Residents r ON r.user_id = o.resident_id
        JOIN ShopCategories sc ON sc.category_id = vp.category_id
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

// ─────────────────────────────────────────────────────────────
//  GET /api/resident/profile
// ─────────────────────────────────────────────────────────────
export async function getProfile(req, res) {
  try {
    const pool = await getPool();
    const result = await pool.request()
      .input('user_id', sql.Int, req.user.user_id)
      .query(`
        SELECT u.full_name, u.email, u.profile_picture, r.flat_number
        FROM Users u
        JOIN Residents r ON r.user_id = u.user_id
        WHERE u.user_id = @user_id
      `);

    if (!result.recordset[0]) {
      return res.status(404).json({ success: false, message: 'Profile not found.' });
    }

    return res.json({ success: true, profile: result.recordset[0] });

  } catch (err) {
    console.error('[getProfile]', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
}

// ─────────────────────────────────────────────────────────────
//  PUT /api/resident/profile
// ─────────────────────────────────────────────────────────────
export async function updateProfile(req, res) {
  const { full_name, flat_number, profile_picture } = req.body;

  if (!full_name || !flat_number) {
    return res.status(400).json({ success: false, message: 'full_name and flat_number are required.' });
  }

  try {
    const pool = await getPool();

    // 1. Update Users table
    await pool.request()
      .input('user_id',         sql.Int,      req.user.user_id)
      .input('full_name',       sql.NVarChar, full_name)
      .input('profile_picture', sql.NVarChar, profile_picture || null)
      .query(`
        UPDATE Users
        SET full_name = @full_name, profile_picture = @profile_picture, updated_at = GETDATE()
        WHERE user_id = @user_id
      `);

    // 2. Update Residents table
    await pool.request()
      .input('user_id',     sql.Int,      req.user.user_id)
      .input('flat_number', sql.NVarChar, flat_number)
      .query(`
        UPDATE Residents
        SET flat_number = @flat_number
        WHERE user_id = @user_id
      `);

    return res.json({ success: true, message: 'Profile updated successfully!' });

  } catch (err) {
    console.error('[updateProfile]', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
}

/**
 * GET /api/resident/shops/:vendorId/reviews
 * Returns paginated reviews for a specific shop
 */
export async function getShopReviews(req, res) {
  const { vendorId } = req.params;
  const page  = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 5;
  const offset = (page - 1) * limit;

  try {
    const pool = await getPool();
    
    const reviewsResult = await pool.request()
      .input('vendor_id', sql.Int, vendorId)
      .input('offset',    sql.Int, offset)
      .input('limit',     sql.Int, limit)
      .query(`
        SELECT 
          sr.review_id, sr.rating, sr.comment, sr.created_at,
          u.full_name as author_name,
          COUNT(*) OVER() as total_count
        FROM ShopReviews sr
        JOIN Users u ON sr.resident_id = u.user_id
        WHERE sr.vendor_id = @vendor_id
        ORDER BY sr.created_at DESC
        OFFSET @offset ROWS FETCH NEXT @limit ROWS ONLY
      `);

    const totalReviews = reviewsResult.recordset.length > 0 ? reviewsResult.recordset[0].total_count : 0;

    return res.json({
      success: true,
      reviews: reviewsResult.recordset.map(r => ({
        id: r.review_id,
        rating: r.rating,
        comment: r.comment,
        author: r.author_name,
        date: r.created_at
      })),
      pagination: {
        page,
        limit,
        totalReviews,
        totalPages: Math.ceil(totalReviews / limit)
      }
    });
  } catch (err) {
    console.error('[getShopReviews]', err);
    return res.status(500).json({ success: false, message: 'Failed to fetch reviews.' });
  }
}

export async function postShopReview(req, res) {
  const vendor_id = parseInt(req.params.vendorId);
  const { rating, comment } = req.body;
  const resident_id = req.user.user_id;

  if (isNaN(vendor_id) || !rating) {
    return res.status(400).json({ success: false, message: 'vendorId and rating are required.' });
  }

  const numRating = parseInt(rating);
  if (isNaN(numRating) || numRating < 1 || numRating > 5) {
    return res.status(400).json({ success: false, message: 'Rating must be between 1 and 5.' });
  }

  try {
    const pool = await getPool();

    // 1. Verify 'delivered' order exists for this resident and vendor
    const orderCheck = await pool.request()
      .input('resident_id', sql.Int, resident_id)
      .input('vendor_id',   sql.Int, vendor_id)
      .query(`
        SELECT TOP 1 order_id 
        FROM Orders 
        WHERE resident_id = @resident_id 
          AND vendor_id = @vendor_id 
          AND status = 'delivered'
      `);

    if (orderCheck.recordset.length === 0) {
      return res.status(403).json({ 
        success: false, 
        message: 'You can only review shops after receiving a delivered order from them.' 
      });
    }

    // 2. Check if already reviewed
    const existingReview = await pool.request()
      .input('resident_id', sql.Int, resident_id)
      .input('vendor_id',   sql.Int, vendor_id)
      .query(`SELECT review_id FROM ShopReviews WHERE resident_id = @resident_id AND vendor_id = @vendor_id`);

    if (existingReview.recordset.length > 0) {
      return res.status(400).json({ success: false, message: 'You have already reviewed this shop.' });
    }

    // 3. Insert Review
    await pool.request()
      .input('vendor_id',   sql.Int,       vendor_id)
      .input('resident_id', sql.Int,       resident_id)
      .input('rating',      sql.Int,       numRating)
      .input('comment',     sql.NVarChar,  comment || null)
      .query(`
        INSERT INTO ShopReviews (vendor_id, resident_id, rating, comment, created_at, updated_at)
        VALUES (@vendor_id, @resident_id, @rating, @comment, GETDATE(), GETDATE())
      `);

    return res.status(201).json({ success: true, message: 'Review submitted successfully!' });

  } catch (err) {
    console.error('[postShopReview]', err);
    return res.status(500).json({ success: false, message: 'Server error while submitting review.' });
  }
}