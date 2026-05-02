// server.js
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import session from 'express-session';
import passport from './config/passport.js';
import authRoutes from './routes/authRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import vendorRoutes from './routes/vendorRoutes.js';
import residentRoutes from './routes/residentRoutes.js';

const app = express();
const PORT = process.env.PORT || 5000;

// Passport & Session (Required for Google OAuth callback)
app.use(session({
  secret: process.env.JWT_SECRET || 'socio-secret',
  resave: false,
  saveUninitialized: false
}));
app.use(passport.initialize());
app.use(passport.session());

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/vendor', vendorRoutes);
app.use('/api/resident', residentRoutes);

app.get('/api/health', (_req, res) => res.json({ status: 'ok', iteration: 2 }));

app.listen(PORT, () => console.log(`SocioServe Iteration-2 running on http://localhost:${PORT}`));
