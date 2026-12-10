import jwt from 'jsonwebtoken';
import env from '../config/env.js';
import User from '../models/User.js';
import AppError from '../utils/AppError.js';

// Protects a route: only requests with a valid login token get through.
// The frontend sends the token in a header:  Authorization: Bearer <token>
export const protect = async (req, res, next) => {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    throw new AppError('Not logged in: missing token', 401);
  }

  // Throws JsonWebTokenError / TokenExpiredError if the token is bad;
  // the central errorHandler turns those into 401 responses.
  const payload = jwt.verify(token, env.jwtSecret);

  // The token is valid, but make sure the user still exists.
  const user = await User.findById(payload.id).select('+passwordChangedAt');
  if (!user) {
    throw new AppError('The user for this token no longer exists', 401);
  }

  // A token issued before a password reset is no longer accepted.
  if (user.passwordChangedAfter(payload.iat)) {
    throw new AppError('Password was changed recently, please log in again', 401);
  }

  req.user = user; // controllers after this can use req.user
  next();
};
