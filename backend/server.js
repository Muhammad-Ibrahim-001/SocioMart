// server.js
import 'dotenv/config';

import express from 'express';
import cors from 'cors';
import path from 'path';
import session from 'express-session';
import passport from './config/passport.js';
import authRoutes from './routes/authRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import vendorRoutes from './routes/vendorRoutes.js';
import residentRoutes from './routes/residentRoutes.js';
import profileRoutes from './routes/profileRoutes.js';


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
app.use('/api/profile', profileRoutes);

app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

app.get('/api/health', (_req, res) => res.json({ status: 'ok', iteration: 2 }));

const server = app.listen(PORT, () => {
  console.log(`SocioServe Server running on http://localhost:${PORT}`);
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`Error: Port ${PORT} is already in use. Please kill the process using this port or use a different PORT.`);
  } else {
    console.error('Server error:', err);
  }
  process.exit(1);
});
