import { body, param } from 'express-validator';

// Rules checked before the controller runs. They also clean the input
// (trim spaces, lowercase the email) so the controller gets tidy data.

const emailRule = body('email')
  .trim()
  .notEmpty().withMessage('Email is required')
  .bail()
  .isEmail().withMessage('Email is invalid')
  .toLowerCase();

// Used for both registering and choosing a new password.
const newPasswordRule = body('password')
  .isString().withMessage('Password is required')
  .bail()
  // bcrypt only uses the first 72 bytes of a password, so cap it there.
  .isLength({ min: 8, max: 72 }).withMessage('Password must be 8–72 characters')
  .matches(/[A-Za-z]/).withMessage('Password must contain a letter')
  .matches(/\d/).withMessage('Password must contain a number');

// Email-link tokens are 64 hex characters (see utils/tokens.js).
const tokenParamRule = param('token')
  .isHexadecimal().withMessage('Invalid or expired link')
  .bail()
  .isLength({ min: 64, max: 64 }).withMessage('Invalid or expired link');

export const registerRules = [
  body('name')
    .trim()
    .notEmpty().withMessage('Name is required')
    .isLength({ max: 50 }).withMessage('Name must be at most 50 characters'),
  emailRule,
  newPasswordRule,
];

export const loginRules = [
  emailRule,
  body('password')
    .isString().withMessage('Password is required')
    .bail()
    .notEmpty().withMessage('Password is required'),
];

export const emailOnlyRules = [emailRule]; // resend verification, forgot password

export const tokenRules = [tokenParamRule]; // verify email

export const resetPasswordRules = [tokenParamRule, newPasswordRule];
