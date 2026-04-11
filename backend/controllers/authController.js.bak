// controllers/authController.js
import bcrypt                    from 'bcrypt';
import jwt                       from 'jsonwebtoken';
import crypto                    from 'crypto';
import { getPool, sql }          from '../db/db.js';
import { sendVerificationEmail } from '../utils/emailservice.js';

const BCRYPT_ROUNDS  = 14;
const JWT_SECRET     = process.env.JWT_SECRET;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';
const FRONTEND_URL   = process.env.FRONTEND_URL   || 'http://localhost:5173';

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

    const password_hash       = await bcrypt.hash(password, BCRYPT_ROUNDS);
    const verify_token        = crypto.randomBytes(32).toString('hex');
    const verify_token_expiry = new Date(Date.now() + 24 * 60 * 60 * 1000);

    const userInsert = await pool.request()
      .input('full_name',           sql.NVarChar(100), full_name)
      .input('email',               sql.NVarChar(150), email)
      .input('password_hash',       sql.NVarChar(255), password_hash)
      .input('role_id',             sql.Int,           1)
      .input('is_active',           sql.Bit,           0)
      .input('verify_token',        sql.NVarChar(255), verify_token)
      .input('verify_token_expiry', sql.DateTime2,     verify_token_expiry)
      .query(`
        INSERT INTO Users
          (full_name, email, password_hash, role_id, is_active, verify_token, verify_token_expiry)
        OUTPUT INSERTED.user_id
        VALUES
          (@full_name, @email, @password_hash, @role_id, @is_active, @verify_token, @verify_token_expiry)
      `);

    const user_id = userInsert.recordset[0].user_id;

    await pool.request()
      .input('user_id',     sql.Int,          user_id)
      .input('flat_number', sql.NVarChar(50), flat_number)
      .query('INSERT INTO Residents (user_id, flat_number) VALUES (@user_id, @flat_number)');

    await sendVerificationEmail(email, full_name, verify_token);

    return res.status(201).json({
      success: true,
      message: 'Account created! Please check your email and click the verification link to activate your account.',
    });

  } catch (err) {
    console.error('[signup] Error:', err);
    return res.status(500).json({ success: false, message: 'Server error. Please try again later.' });
  }
}


// ─────────────────────────────────────────────────────────────
//  GET /api/auth/verify?token=xxxx
// ─────────────────────────────────────────────────────────────
export async function verifyEmail(req, res) {
  const { token } = req.query;

  if (!token) return res.status(400).send('Invalid verification link.');

  try {
    const pool = await getPool();

    const result = await pool.request()
      .input('token', sql.NVarChar(255), token)
      .query(`
        SELECT user_id, verify_token_expiry, is_active
        FROM   Users
        WHERE  verify_token = @token
      `);

    const user = result.recordset[0];

    if (!user)          return res.redirect(`${FRONTEND_URL}/login?error=invalid_token`);
    if (user.is_active) return res.redirect(`${FRONTEND_URL}/login?message=already_verified`);

    if (new Date() > new Date(user.verify_token_expiry)) {
      return res.redirect(`${FRONTEND_URL}/login?error=token_expired`);
    }

    await pool.request()
      .input('user_id', sql.Int, user.user_id)
      .query(`
        UPDATE Users
        SET is_active = 1, verify_token = NULL, verify_token_expiry = NULL, updated_at = GETDATE()
        WHERE user_id = @user_id
      `);

    return res.redirect(`${FRONTEND_URL}/login?message=verified`);

  } catch (err) {
    console.error('[verifyEmail] Error:', err);
    return res.status(500).send('Server error during verification.');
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

    if (!user.is_active) {
      return res.status(403).json({
        success: false,
        message: 'Please verify your email address before logging in. Check your inbox.',
      });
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
//  GET /api/auth/google
// ─────────────────────────────────────────────────────────────
export function googleAuth(req, res) {
  const params = new URLSearchParams({
    client_id:     process.env.GOOGLE_CLIENT_ID,
    redirect_uri:  process.env.GOOGLE_CALLBACK_URL,
    response_type: 'code',
    scope:         'openid email profile',
    access_type:   'offline',
    prompt:        'select_account',
  });

  res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params}`);
}


// ─────────────────────────────────────────────────────────────
//  GET /api/auth/google/callback
// ─────────────────────────────────────────────────────────────
export async function googleCallback(req, res) {
  const { code } = req.query;

  if (!code) {
    return res.redirect(`${FRONTEND_URL}/login?error=google_failed`);
  }

  try {
    // 1. Exchange code for tokens
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method:  'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id:     process.env.GOOGLE_CLIENT_ID,
        client_secret: process.env.GOOGLE_CLIENT_SECRET,
        redirect_uri:  process.env.GOOGLE_CALLBACK_URL,
        grant_type:    'authorization_code',
      }),
    });

    const tokenData = await tokenRes.json();

    if (tokenData.error) {
      console.error('[googleCallback] Token exchange error:', tokenData);
      return res.redirect(`${FRONTEND_URL}/login?error=google_failed`);
    }

    // 2. Get user info from Google
    const userInfoRes = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });

    const googleUser = await userInfoRes.json();

    if (!googleUser.email) {
      return res.redirect(`${FRONTEND_URL}/login?error=google_failed`);
    }

    const email     = googleUser.email.toLowerCase();
    const full_name = googleUser.name || googleUser.email;

    const pool = await getPool();

    // 3. Check if user already exists
    const existing = await pool.request()
      .input('email', sql.NVarChar(150), email)
      .query(`
        SELECT u.user_id, u.full_name, u.email, u.is_blocked, r.role_name
        FROM   Users u
        JOIN   Roles r ON r.role_id = u.role_id
        WHERE  u.email = @email
      `);

    let user = existing.recordset[0];

    if (user) {
      if (user.is_blocked) {
        return res.redirect(`${FRONTEND_URL}/login?error=blocked`);
      }

      // If account exists but not yet active, activate it since Google verified the email
      if (!user.is_active) {
        await pool.request()
          .input('user_id', sql.Int, user.user_id)
          .query(`
            UPDATE Users
            SET is_active = 1, verify_token = NULL, verify_token_expiry = NULL, updated_at = GETDATE()
            WHERE user_id = @user_id
          `);
        user.is_active = 1;
      }
    } else {
      // 4. New user — auto-verified since Google confirmed email
      const insertResult = await pool.request()
        .input('full_name',     sql.NVarChar(100), full_name)
        .input('email',         sql.NVarChar(150), email)
        .input('password_hash', sql.NVarChar(255), `google_oauth_${googleUser.id}`)
        .input('role_id',       sql.Int,           1)
        .input('is_active',     sql.Bit,           1)
        .query(`
          INSERT INTO Users (full_name, email, password_hash, role_id, is_active)
          OUTPUT INSERTED.user_id
          VALUES (@full_name, @email, @password_hash, @role_id, @is_active)
        `);

      const user_id = insertResult.recordset[0].user_id;

      await pool.request()
        .input('user_id',     sql.Int,          user_id)
        .input('flat_number', sql.NVarChar(50), 'Not set')
        .query('INSERT INTO Residents (user_id, flat_number) VALUES (@user_id, @flat_number)');

      user = { user_id, full_name, email, role_name: 'resident' };
    }

    // 5. Issue JWT and pass to frontend via HTML page
    const token = issueToken(user.user_id, user.email, user.role_name);

    return res.send(`
      <html>
        <body>
          <script>
            localStorage.setItem('token', '${token}');
            const payload = JSON.parse(atob('${token}'.split('.')[1]));
            localStorage.setItem('user', JSON.stringify({
              user_id:   payload.user_id,
              email:     payload.email,
              role_name: payload.role,
              full_name: '${user.full_name}'
            }));
            window.location.href = '${FRONTEND_URL}/dashboard';
          </script>
        </body>
      </html>
    `);

  } catch (err) {
    console.error('[googleCallback] Error:', err);
    return res.redirect(`${FRONTEND_URL}/login?error=google_failed`);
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

    const password_hash       = await bcrypt.hash(password, BCRYPT_ROUNDS);
    const verify_token        = crypto.randomBytes(32).toString('hex');
    const verify_token_expiry = new Date(Date.now() + 24 * 60 * 60 * 1000);

    const userInsert = await pool.request()
      .input('full_name',           sql.NVarChar(100), full_name)
      .input('email',               sql.NVarChar(150), email)
      .input('password_hash',       sql.NVarChar(255), password_hash)
      .input('role_id',             sql.Int,           2)
      .input('is_active',           sql.Bit,           0)
      .input('verify_token',        sql.NVarChar(255), verify_token)
      .input('verify_token_expiry', sql.DateTime2,     verify_token_expiry)
      .query(`
        INSERT INTO Users
          (full_name, email, password_hash, role_id, is_active, verify_token, verify_token_expiry)
        OUTPUT INSERTED.user_id
        VALUES
          (@full_name, @email, @password_hash, @role_id, @is_active, @verify_token, @verify_token_expiry)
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

    await sendVerificationEmail(email, full_name, verify_token);

    return res.status(201).json({
      success: true,
      message: 'Application submitted! Please verify your email. After verification, an admin will review your application.',
    });

  } catch (err) {
    console.error('[vendorSignup] Error:', err);
    return res.status(500).json({ success: false, message: 'Server error. Please try again later.' });
  }
}