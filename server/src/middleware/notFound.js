import AppError from '../utils/AppError.js';

// Runs when no route matched the request URL.
const notFound = (req, res, next) => {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
};

export default notFound;
