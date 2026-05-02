// controllers/adminController.js
import { getPool, sql } from '../db/db.js';


// ─────────────────────────────────────────────────────────────
//  GET /api/admin/stats
//  Dashboard stats cards
// ─────────────────────────────────────────────────────────────
export async function getStats(req, res) {
  try {
    const pool = await getPool();

    const result = await pool.request().query(`
      SELECT
        (SELECT COUNT(*) FROM Users u JOIN Roles r ON r.role_id = u.role_id WHERE r.role_name = 'resident') AS totalResidents,
        (SELECT COUNT(*) FROM Users u JOIN Roles r ON r.role_id = u.role_id WHERE r.role_name = 'vendor' AND u.is_active = 1) AS totalVendors,
        (SELECT COUNT(*) FROM Orders)                                             AS totalOrders,
        (SELECT COUNT(*) FROM VendorProfiles WHERE approval_status = 'pending')  AS pendingApprovals
    `);

    return res.json({ success: true, stats: result.recordset[0] });

  } catch (err) {
    console.error('[getStats]', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
}


// ─────────────────────────────────────────────────────────────
//  GET /api/admin/users
//  All residents with block status
// ─────────────────────────────────────────────────────────────
export async function getUsers(req, res) {
  try {
    const pool = await getPool();

    const result = await pool.request().query(`
      SELECT
        u.user_id,
        u.full_name,
        u.email,
        u.is_active,
        u.is_blocked,
        u.created_at,
        r.flat_number
      FROM Users u
      JOIN Roles ro ON ro.role_id = u.role_id
      LEFT JOIN Residents r ON r.user_id = u.user_id
      WHERE ro.role_name = 'resident'
      ORDER BY u.created_at DESC
    `);

    return res.json({ success: true, users: result.recordset });

  } catch (err) {
    console.error('[getUsers]', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
}


// ─────────────────────────────────────────────────────────────
//  PATCH /api/admin/users/:id/block
//  Toggle block/unblock a user
// ─────────────────────────────────────────────────────────────
export async function toggleBlockUser(req, res) {
  const user_id = parseInt(req.params.id);
  const { block } = req.body;   // true = block, false = unblock

  if (isNaN(user_id)) {
    return res.status(400).json({ success: false, message: 'Invalid user ID.' });
  }

  try {
    const pool = await getPool();

    // Prevent admin from blocking themselves
    if (user_id === req.user.user_id) {
      return res.status(400).json({ success: false, message: 'You cannot block your own account.' });
    }

    await pool.request()
      .input('user_id',    sql.Int, user_id)
      .input('is_blocked', sql.Bit, block ? 1 : 0)
      .query(`
        UPDATE Users
        SET is_blocked = @is_blocked, updated_at = GETDATE()
        WHERE user_id = @user_id
      `);

    return res.json({
      success: true,
      message: block ? 'User blocked successfully.' : 'User unblocked successfully.',
    });

  } catch (err) {
    console.error('[toggleBlockUser]', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
}


// ─────────────────────────────────────────────────────────────
//  GET /api/admin/vendors
//  All vendors with approval status
// ─────────────────────────────────────────────────────────────
export async function getVendors(req, res) {
  try {
    const pool = await getPool();

    const result = await pool.request().query(`
      SELECT
        vp.vendor_id,
        vp.shop_name,
        sc.category_name AS shop_category,
        vp.description,
        vp.approval_status,
        vp.created_at,
        u.user_id,
        u.full_name  AS owner_name,
        u.email,
        u.is_blocked
      FROM VendorProfiles vp
      JOIN Users u ON u.user_id = vp.user_id
      JOIN ShopCategories sc ON sc.category_id = vp.category_id
      ORDER BY vp.created_at DESC
    `);

    return res.json({ success: true, vendors: result.recordset });

  } catch (err) {
    console.error('[getVendors]', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
}


// ─────────────────────────────────────────────────────────────
//  GET /api/admin/vendors/pending
//  Only pending vendor applications
// ─────────────────────────────────────────────────────────────
export async function getPendingVendors(req, res) {
  try {
    const pool = await getPool();

    const result = await pool.request().query(`
      SELECT
        vp.vendor_id,
        vp.shop_name,
        sc.category_name AS shop_category,
        vp.description,
        vp.approval_status,
        vp.created_at,
        u.user_id,
        u.full_name AS owner_name,
        u.email
      FROM VendorProfiles vp
      JOIN Users u ON u.user_id = vp.user_id
      JOIN ShopCategories sc ON sc.category_id = vp.category_id
      WHERE vp.approval_status = 'pending'
      ORDER BY vp.created_at ASC
    `);

    return res.json({ success: true, vendors: result.recordset });

  } catch (err) {
    console.error('[getPendingVendors]', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
}


// ─────────────────────────────────────────────────────────────
//  PATCH /api/admin/vendors/:id/approve
//  Approve or reject a vendor
// ─────────────────────────────────────────────────────────────
export async function updateVendorApproval(req, res) {
  const vendor_id = parseInt(req.params.id);
  const { action } = req.body;   // 'approve' or 'reject'

  if (isNaN(vendor_id)) {
    return res.status(400).json({ success: false, message: 'Invalid vendor ID.' });
  }

  if (!['approve', 'reject'].includes(action)) {
    return res.status(400).json({ success: false, message: 'Action must be approve or reject.' });
  }

  try {
    const pool = await getPool();

    const approval_status = action === 'approve' ? 'approved' : 'rejected';

    // Update vendor profile
    await pool.request()
      .input('vendor_id',       sql.Int,          vendor_id)
      .input('approval_status', sql.NVarChar(20),  approval_status)
      .input('approved_by',     sql.Int,           req.user.user_id)
      .query(`
        UPDATE VendorProfiles
        SET approval_status = @approval_status,
            approved_by     = @approved_by,
            approved_at     = GETDATE()
        WHERE vendor_id = @vendor_id
      `);

    // If approved → activate the vendor's user account
    if (action === 'approve') {
      await pool.request()
        .input('vendor_id', sql.Int, vendor_id)
        .query(`
          UPDATE Users
          SET is_active  = 1,
              updated_at = GETDATE()
          WHERE user_id = (SELECT user_id FROM VendorProfiles WHERE vendor_id = @vendor_id)
        `);
    }

    return res.json({
      success: true,
      message: action === 'approve' ? 'Vendor approved successfully.' : 'Vendor rejected.',
    });

  } catch (err) {
    console.error('[updateVendorApproval]', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
}