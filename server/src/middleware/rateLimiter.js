import { rateLimit } from 'express-rate-limit';

// Rate limiters count requests per IP address and block with 429
// ("Too Many Requests") once the limit is hit, until the time window resets.
// This stops password guessing and stops people using our API to spam inboxes.
// (Works correctly on Render because app.js sets 'trust proxy'.)

const limiter = (limit, message, extra = {}) =>
  rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    limit,
    standardHeaders: 'draft-8', // tells the client how long to wait
    legacyHeaders: false,
    message: { success: false, message },
    ...extra,
  });

// Login: 10 failed attempts per 15 minutes. Successful logins don't count.
export const loginLimiter = limiter(
  10,
  'Too many login attempts. Please try again in 15 minutes.',
  { skipSuccessfulRequests: true },
);

// Anything that sends an email: register, resend verification, forgot password.
export const emailLimiter = limiter(
  5,
  'Too many requests. Please try again in 15 minutes.',
);
