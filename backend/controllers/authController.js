// controllers/authController.js
import bcrypt                    from 'bcrypt';
import jwt                       from 'jsonwebtoken';
import crypto                    from 'crypto';
import { getPool, sql }          from '../db/db.js';
import { sendVerificationEmail } from '../utils/emailService.js';

const BCRYPT_ROUNDS  = 14;
const JWT_SECRET     = process.env.JWT_SECRET;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

// ── Helper: issue JWT ─────────────────────────────────────────
function issueToken(user_id, email, role) {
  return jwt.sign({ user_id, email, role }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}


// ─────────────────────────────────────────────────────────────
//  POST /api/auth/signup
// ─────────────────────────────────────────────────────────────
export async function signup(req, res) {
  const { full_name, email, phone_number, flat_number, password } = req.validatedBody;
  const pool = await getPool();
  const transaction = new sql.Transaction(pool);

  try {
    const dup = await pool.request()
      .input('email', sql.NVarChar(150), email)
      .query('SELECT user_id FROM Users WHERE email = @email');

    if (dup.recordset.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.',
      });
    }

    // Check for duplicate phone number
    const phoneDup = await pool.request()
      .input('phone', sql.NVarChar(20), phone_number)
      .query('SELECT resident_id FROM Residents WHERE phone_number = @phone');

    if (phoneDup.recordset.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'This phone number is already registered.',
      });
    }

    const password_hash = await bcrypt.hash(password, BCRYPT_ROUNDS);
    const verify_token  = crypto.randomBytes(32).toString('hex');
    const token_expiry  = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

    await transaction.begin();
    
    const request = new sql.Request(transaction);
    const userInsert = await request
      .input('full_name',           sql.NVarChar(100), full_name)
      .input('email',               sql.NVarChar(150), email)
      .input('password_hash',       sql.NVarChar(255), password_hash)
      .input('role_id',             sql.Int,           1)
      .input('is_active',           sql.Bit,           0) // Inactive until verified
      .input('verify_token',        sql.NVarChar(255), verify_token)
      .input('token_expiry',        sql.DateTime2,     token_expiry)
      .query(`
        INSERT INTO Users
          (full_name, email, password_hash, role_id, is_active, verify_token, verify_token_expiry)
        OUTPUT INSERTED.user_id
        VALUES
          (@full_name, @email, @password_hash, @role_id, @is_active, @verify_token, @token_expiry)
      `);

    const user_id = userInsert.recordset[0].user_id;

    await request
      .input('user_id',      sql.Int,          user_id)
      .input('flat_number',  sql.NVarChar(50), flat_number)
      .input('phone_number', sql.NVarChar(20), phone_number || null)
      .query('INSERT INTO Residents (user_id, flat_number, phone_number) VALUES (@user_id, @flat_number, @phone_number)');

    await transaction.commit();

    // Send email (background)
    sendVerificationEmail(email, full_name, verify_token);

    return res.status(201).json({
      success: true,
      message: 'Account created! Please check your email to verify your account.',
    });

  } catch (err) {
    if (transaction._isOccupied) await transaction.rollback();
    console.error('[signup] Error:', err);
    return res.status(500).json({ success: false, message: 'Server error. Please try again later.' });
  }
}

// ─────────────────────────────────────────────────────────────
//  POST /api/auth/login
// ─────────────────────────────────────────────────────────────
export async function login(req, res) {
  const { email, password } = req.validatedBody;

  try {
    const pool = await getPool();

    const result = await pool.request()
      .input('email', sql.NVarChar(150), email)
      .query(`
        SELECT u.user_id, u.full_name, u.email,
               u.password_hash, u.is_active, u.is_blocked, u.profile_picture,
               r.role_name,
               res.flat_number, res.phone_number
        FROM   Users u
        JOIN   Roles r ON r.role_id = u.role_id
        LEFT JOIN Residents res ON res.user_id = u.user_id
        WHERE  u.email = @email
      `);

    const user = result.recordset[0];

    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    if (user.is_blocked) {
      return res.status(403).json({ success: false, message: 'Your account has been blocked. Contact admin.' });
    }

    if (!user.is_active) {
      return res.status(403).json({ success: false, message: 'Please verify your email address before logging in.' });
    }

    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    if (user.role_name === 'vendor') {
      const vendorCheck = await pool.request()
        .input('user_id', sql.Int, user.user_id)
        .query('SELECT approval_status FROM VendorProfiles WHERE user_id = @user_id');

      const status = vendorCheck.recordset[0]?.approval_status;
      if (status === 'pending')  return res.status(403).json({ success: false, message: 'Your vendor application is still pending approval.' });
      if (status === 'rejected') return res.status(403).json({ success: false, message: 'Your vendor application was rejected.' });
    }

    const token = issueToken(user.user_id, user.email, user.role_name);

    return res.status(200).json({ 
      success: true, 
      message: 'Login successful.', 
      token, 
      user: {
        id: user.user_id,
        full_name: user.full_name,
        email: user.email,
        role: user.role_name,
        profile_picture: user.profile_picture,
        flat_number: user.flat_number,
        phone_number: user.phone_number
      }
    });

  } catch (err) {
    console.error('[login] Error:', err);
    return res.status(500).json({ success: false, message: 'Server error. Please try again later.' });
  }
}


// ─────────────────────────────────────────────────────────────
//  POST /api/auth/vendor-signup
// ─────────────────────────────────────────────────────────────
export async function vendorSignup(req, res) {
  const { full_name, email, password, shop_name, shop_category, description } = req.validatedBody;
  const pool = await getPool();
  const transaction = new sql.Transaction(pool);

  try {
    const dup = await pool.request()
      .input('email', sql.NVarChar(150), email)
      .query('SELECT user_id FROM Users WHERE email = @email');

    if (dup.recordset.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.',
      });
    }

    const password_hash = await bcrypt.hash(password, BCRYPT_ROUNDS);

    await transaction.begin();
    const request = new sql.Request(transaction);

    const verify_token  = crypto.randomBytes(32).toString('hex');
    const token_expiry  = new Date(Date.now() + 24 * 60 * 60 * 1000);

    const userInsert = await request
      .input('full_name',           sql.NVarChar(100), full_name)
      .input('email',               sql.NVarChar(150), email)
      .input('password_hash',       sql.NVarChar(255), password_hash)
      .input('role_id',             sql.Int,           2)
      .input('is_active',           sql.Bit,           0) // Inactive until verified
      .input('verify_token',        sql.NVarChar(255), verify_token)
      .input('token_expiry',        sql.DateTime2,     token_expiry)
      .query(`
        INSERT INTO Users
          (full_name, email, password_hash, role_id, is_active, verify_token, verify_token_expiry)
        OUTPUT INSERTED.user_id
        VALUES
          (@full_name, @email, @password_hash, @role_id, @is_active, @verify_token, @token_expiry)
      `);

    const user_id = userInsert.recordset[0].user_id;

    // Resolve category name to ID
    const catResult = await request
      .input('cat_name', sql.NVarChar, shop_category)
      .query('SELECT category_id FROM ShopCategories WHERE category_name = @cat_name');
    
    let category_id = catResult.recordset[0]?.category_id;
    if (!category_id) {
       const otherResult = await request.query("SELECT category_id FROM ShopCategories WHERE category_name = 'Other'");
       category_id = otherResult.recordset[0].category_id;
    }

    await request
      .input('user_id',       sql.Int,           user_id)
      .input('shop_name',     sql.NVarChar(100), shop_name)
      .input('category_id',   sql.Int,           category_id)
      .input('description',   sql.NVarChar(500), description || '')
      .query(`
        INSERT INTO VendorProfiles (user_id, shop_name, category_id, description, approval_status)
        VALUES (@user_id, @shop_name, @category_id, @description, 'pending')
      `);

    await transaction.commit();

    // Send email (background)
    sendVerificationEmail(email, full_name, verify_token);

    return res.status(201).json({
      success: true,
      message: 'Application submitted! Please verify your email first. An admin will review your application after verification.',
    });

  } catch (err) {
    if (transaction._isOccupied) await transaction.rollback();
    console.error('[vendorSignup] Error:', err);
    return res.status(500).json({ success: false, message: 'Server error. Please try again later.' });
  }
}


// ─────────────────────────────────────────────────────────────
//  GET /api/auth/verify-email
// ─────────────────────────────────────────────────────────────
export async function verifyEmail(req, res) {
  const { token } = req.query;

  if (!token) {
    return res.status(400).json({ success: false, message: 'Token is required.' });
  }

  try {
    const pool = await getPool();

    const result = await pool.request()
      .input('token', sql.NVarChar(255), token)
      .query(`
        SELECT user_id, email, verify_token, verify_token_expiry, is_active
        FROM   Users
        WHERE  verify_token = @token
      `);

    const user = result.recordset[0];

    if (!user) {
      console.log(`❌ [verifyEmail] Token NOT FOUND in DB: "${token}"`);
      // Let's see if any user exists with that token at all (case sensitivity check)
      const allTokens = await pool.request().query('SELECT email, verify_token FROM Users WHERE verify_token IS NOT NULL');
      console.log('[verifyEmail] Currently active tokens in DB:', allTokens.recordset);
      
      return res.status(400).json({ 
        success: false, 
        message: 'This link is invalid or has already been used.' 
      });
    }

    console.log(`✅ [verifyEmail] Token found for user: ${user.email}`);

    if (new Date() > new Date(user.verify_token_expiry)) {
      return res.status(400).json({ success: false, message: 'Verification link has expired.' });
    }

    await pool.request()
      .input('user_id', sql.Int, user.user_id)
      .query(`
        UPDATE Users
        SET    is_active = 1,
               verify_token = NULL,
               verify_token_expiry = NULL
        WHERE  user_id = @user_id
      `);

    return res.status(200).json({
      success: true,
      message: 'Email verified successfully! You can now log in.',
    });

  } catch (err) {
    console.error('[verifyEmail] Error:', err);
    return res.status(500).json({ success: false, message: 'Server error. Please try again later.' });
  }
}

// ─────────────────────────────────────────────────────────────
//  GET /api/auth/google/callback (after Passport middleware)
// ─────────────────────────────────────────────────────────────
export async function googleCallback(req, res) {
  try {
    const user = req.user; // Passport populates this
    if (!user) {
      return res.redirect(`${process.env.CLIENT_URL}/login?error=google_failed`);
    }

    // Auto-verify: If user is inactive, activate them now since Google OAuth proves ownership
    if (!user.is_active) {
      const pool = await getPool();
      await pool.request()
        .input('user_id', sql.Int, user.user_id)
        .query('UPDATE Users SET is_active = 1 WHERE user_id = @user_id');
      
      console.log(`[Google OAuth] Auto-verified user: ${user.email}`);
      user.is_active = true; 
    }

    // Issue JWT
    const token = issueToken(user.user_id, user.email, user.role_name);
    
    // Redirect to frontend with token and user info
    const userData = encodeURIComponent(JSON.stringify({
      id: user.user_id,
      full_name: user.full_name,
      email: user.email,
      role: user.role_name,
      profile_picture: user.profile_picture,
      phone_number: user.phone_number,
      flat_number: user.flat_number
    }));

    return res.redirect(`${process.env.CLIENT_URL}/login?token=${token}&user=${userData}`);

  } catch (err) {
    console.error('[googleCallback] Error:', err);
    return res.redirect(`${process.env.CLIENT_URL}/login?error=google_failed`);
  }
}