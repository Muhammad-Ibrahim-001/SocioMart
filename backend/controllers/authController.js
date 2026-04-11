// controllers/authController.js
import bcrypt                    from 'bcrypt';
import jwt                       from 'jsonwebtoken';
import { getPool, sql }          from '../db/db.js';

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
  const { full_name, email, flat_number, password } = req.validatedBody;

  try {
    const pool = await getPool();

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

    const userInsert = await pool.request()
      .input('full_name',           sql.NVarChar(100), full_name)
      .input('email',               sql.NVarChar(150), email)
      .input('password_hash',       sql.NVarChar(255), password_hash)
      .input('role_id',             sql.Int,           1)
      .input('is_active',           sql.Bit,           1)
      .query(`
        INSERT INTO Users
          (full_name, email, password_hash, role_id, is_active)
        OUTPUT INSERTED.user_id
        VALUES
          (@full_name, @email, @password_hash, @role_id, @is_active)
      `);

    const user_id = userInsert.recordset[0].user_id;

    await pool.request()
      .input('user_id',     sql.Int,          user_id)
      .input('flat_number', sql.NVarChar(50), flat_number)
      .query('INSERT INTO Residents (user_id, flat_number) VALUES (@user_id, @flat_number)');

    return res.status(201).json({
      success: true,
      message: 'Account created successfully! You can now log in.',
    });

  } catch (err) {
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
               u.password_hash, u.is_active, u.is_blocked,
               r.role_name
        FROM   Users u
        JOIN   Roles r ON r.role_id = u.role_id
        WHERE  u.email = @email
      `);

    const user = result.recordset[0];

    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    if (user.is_blocked) {
      return res.status(403).json({ success: false, message: 'Your account has been blocked. Contact admin.' });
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
    const { password_hash: _removed, ...safeUser } = user;

    return res.status(200).json({ success: true, message: 'Login successful.', token, user: safeUser });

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

  try {
    const pool = await getPool();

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

    const userInsert = await pool.request()
      .input('full_name',           sql.NVarChar(100), full_name)
      .input('email',               sql.NVarChar(150), email)
      .input('password_hash',       sql.NVarChar(255), password_hash)
      .input('role_id',             sql.Int,           2)
      .input('is_active',           sql.Bit,           1)
      .query(`
        INSERT INTO Users
          (full_name, email, password_hash, role_id, is_active)
        OUTPUT INSERTED.user_id
        VALUES
          (@full_name, @email, @password_hash, @role_id, @is_active)
      `);

    const user_id = userInsert.recordset[0].user_id;

    await pool.request()
      .input('user_id',       sql.Int,           user_id)
      .input('shop_name',     sql.NVarChar(100), shop_name)
      .input('shop_category', sql.NVarChar(50),  shop_category)
      .input('description',   sql.NVarChar(500), description || '')
      .query(`
        INSERT INTO VendorProfiles (user_id, shop_name, shop_category, description, approval_status)
        VALUES (@user_id, @shop_name, @shop_category, @description, 'pending')
      `);

    return res.status(201).json({
      success: true,
      message: 'Application submitted! An admin will review your application soon.',
    });

  } catch (err) {
    console.error('[vendorSignup] Error:', err);
    return res.status(500).json({ success: false, message: 'Server error. Please try again later.' });
  }
}