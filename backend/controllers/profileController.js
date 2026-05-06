import { getPool, sql } from '../db/db.js';
import fs from 'fs';
import path from 'path';

/**
 * GET /api/profile
 * Get current user's profile data regardless of role.
 */
export async function getProfile(req, res) {
  try {
    const pool = await getPool();
    const user_id = req.user.user_id;

    // Base user info
    const userResult = await pool.request()
      .input('uid', sql.Int, user_id)
      .query(`
        SELECT u.user_id, u.full_name, u.email, u.profile_picture, r.role_name
        FROM Users u
        JOIN Roles r ON u.role_id = r.role_id
        WHERE u.user_id = @uid
      `);

    const user = userResult.recordset[0];
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });

    // Role-specific info
    let extra = {};
    if (user.role_name === 'resident') {
      const resResult = await pool.request()
        .input('uid', sql.Int, user_id)
        .query('SELECT phone_number, flat_number, bio FROM Residents WHERE user_id = @uid');
      extra = resResult.recordset[0] || {};
    } else if (user.role_name === 'vendor') {
      const vendResult = await pool.request()
        .input('uid', sql.Int, user_id)
        .query('SELECT vendor_id, shop_name, shop_image, description FROM VendorProfiles WHERE user_id = @uid');
      extra = vendResult.recordset[0] || {};
    }

    return res.json({
      success: true,
      profile: { ...user, ...extra }
    });

  } catch (err) {
    console.error('[getProfile]', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
}

/**
 * PUT /api/profile
 * Update profile data (full_name, phone_number, profile_picture)
 */
export async function updateProfile(req, res) {
  const { full_name, phone_number } = req.body;
  const user_id = req.user.user_id;

  const pool = await getPool();
  const currentReq = new sql.Request(pool);
  const currentResult = await currentReq.input('uid_curr', sql.Int, user_id).query('SELECT profile_picture FROM Users WHERE user_id = @uid_curr');
  const existingPic = currentResult.recordset[0]?.profile_picture;

  const profile_picture = req.file ? `/uploads/profiles/${req.file.filename}` : (req.body.profile_picture || existingPic);
  const transaction = new sql.Transaction(pool);

  try {
    await transaction.begin();
    const request = new sql.Request(transaction);

    // 1. Update Users table (full_name, profile_picture)
    let oldImage = null;
    if (req.file) {
      const current = await request.input('uid_img', sql.Int, user_id)
        .query('SELECT profile_picture FROM Users WHERE user_id = @uid_img');
      oldImage = current.recordset[0]?.profile_picture;
    }

    await request
      .input('uid', sql.Int, user_id)
      .input('name', sql.NVarChar, full_name)
      .input('pic', sql.NVarChar, profile_picture || null)
      .query(`
        UPDATE Users 
        SET full_name = @name, profile_picture = @pic, updated_at = GETDATE() 
        WHERE user_id = @uid
      `);

    // 2. Update Residents table if user is a resident
    // We check role from req.user (populated by protect middleware)
    if (req.user.role === 'resident') {
      await request
        .input('uid_res', sql.Int, user_id)
        .input('phone', sql.NVarChar, phone_number)
        .query('UPDATE Residents SET phone_number = @phone WHERE user_id = @uid_res');
    }

    await transaction.commit();

    // Clean up old image if a new one was uploaded
    if (oldImage && oldImage.startsWith('/uploads/')) {
      const oldPath = path.join(process.cwd(), oldImage);
      if (fs.existsSync(oldPath)) {
        try { fs.unlinkSync(oldPath); } catch (e) { console.error('Failed to delete old image:', e); }
      }
    }

    return res.json({ 
      success: true, 
      message: 'Profile updated successfully.',
      profile_picture: profile_picture 
    });

  } catch (err) {
    if (transaction._isOccupied) await transaction.rollback();
    console.error('[updateProfile]', err);
    return res.status(500).json({ success: false, message: 'Server error during profile update.' });
  }
}
