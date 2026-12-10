import { validationResult } from 'express-validator';
import AppError from '../utils/AppError.js';

// Runs after a list of express-validator rules. If any rule failed,
// stop here with a 400 listing every problem; otherwise continue.
const validate = (req, res, next) => {
  const result = validationResult(req);
  if (result.isEmpty()) return next();

  const errors = result.array().map((e) => ({ field: e.path, message: e.msg }));
  next(new AppError(errors.map((e) => e.message).join(', '), 400, { errors }));
};

export default validate;
