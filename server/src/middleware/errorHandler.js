import env from '../config/env.js';

// Central error handler. Any error thrown in a route/controller (or passed to
// next(err)) ends up here, so every error response has the same JSON shape:
//   { success: false, message: '...' }
// Express recognises this as an error handler because it has 4 parameters.
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Something went wrong';

  // Translate common library errors into friendly 4xx responses.
  if (err.type === 'entity.parse.failed') {
    // Request body was not valid JSON
    statusCode = 400;
    message = 'Invalid JSON in request body';
  } else if (err.name === 'CastError') {
    // e.g. /api/jobs/abc where "abc" is not a valid MongoDB id
    statusCode = 400;
    message = `Invalid ${err.path}: ${err.value}`;
  } else if (err.name === 'ValidationError') {
    // Mongoose schema validation failed
    statusCode = 400;
    message = Object.values(err.errors).map((e) => e.message).join(', ');
  } else if (err.name === 'JsonWebTokenError') {
    // Token was tampered with, malformed, or signed with another secret
    statusCode = 401;
    message = 'Invalid token, please log in again';
  } else if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Your session has expired, please log in again';
  } else if (err.code === 11000) {
    // Unique index violated (e.g. email already registered)
    statusCode = 409;
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    message = `That ${field} is already in use`;
  }

  // Unexpected (programming/server) errors: log them, and in production
  // hide the details from the user.
  if (statusCode >= 500) {
    console.error(err);
    if (env.isProduction) message = 'Internal server error';
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(err.isOperational && Array.isArray(err.errors) ? { errors: err.errors } : {}),
    ...(err.isOperational && err.code ? { code: err.code } : {}),
    ...(env.isProduction ? {} : { stack: err.stack }),
  });
};

export default errorHandler;
