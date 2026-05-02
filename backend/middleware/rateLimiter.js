// middleware/rateLimiter.js
import { rateLimit } from 'express-rate-limit';

export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 10, // Limit each IP to 10 signup/login requests per windowMs
  message: {
    success: false,
    message: 'Too many requests from this IP, please try again after 15 minutes.',
  },
  standardHeaders: 'draft-7', // Use combined RateLimit header
  legacyHeaders: false, // Disable X-RateLimit-* headers
});
