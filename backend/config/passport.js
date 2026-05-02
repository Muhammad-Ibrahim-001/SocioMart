import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { getPool, sql } from '../db/db.js';

passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: process.env.GOOGLE_CALLBACK_URL,
  },
  async (accessToken, refreshToken, profile, done) => {
    try {
      const email = profile.emails[0].value;
      const pool = await getPool();

      // Check if user exists
      const result = await pool.request()
        .input('email', sql.NVarChar(150), email)
        .query(`
          SELECT u.user_id, u.full_name, u.email, u.is_active, u.is_blocked, r.role_name
          FROM Users u
          JOIN Roles r ON r.role_id = u.role_id
          WHERE u.email = @email
        `);

      const user = result.recordset[0];

      if (!user) {
        // User does not exist, and we don't want to sign up via Google
        return done(null, false, { message: 'Account not found. Please sign up with this email first.' });
      }

      if (user.is_blocked) {
        return done(null, false, { message: 'Your account has been blocked. Contact admin.' });
      }

      // If user exists, we return the user object
      return done(null, user);
    } catch (err) {
      console.error('[Passport Google Strategy] Error:', err);
      return done(err, null);
    }
  }
));

// We don't need serialization/deserialization for JWT-based stateless auth,
// but Passport might expect them if we use sessions. 
// Since we are using JWT, we will handle the redirect with a token.
passport.serializeUser((user, done) => done(null, user));
passport.deserializeUser((user, done) => done(null, user));

export default passport;
