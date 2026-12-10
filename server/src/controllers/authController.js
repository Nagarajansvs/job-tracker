import User from '../models/User.js';
import AppError from '../utils/AppError.js';
import generateJwt from '../utils/generateJwt.js';
import sendEmail from '../utils/sendEmail.js';
import { hashToken } from '../utils/tokens.js';
import {
  verifyEmailTemplate,
  resetPasswordTemplate,
  welcomeTemplate,
} from '../utils/emailTemplates.js';

// Same reply whether or not the email exists, so these endpoints can't be
// used to find out who has an account.
const GENERIC_RESEND_MESSAGE =
  'If that email belongs to an unverified account, a new verification link has been sent.';
const GENERIC_FORGOT_MESSAGE =
  'If an account with that email exists, a password reset link has been sent.';

// Creates a fresh verification token, saves it, and emails the link.
// Returns true if Brevo accepted the email, false if sending failed.
const sendVerificationEmail = async (user) => {
  const token = user.createVerificationToken();
  await user.save();
  try {
    await sendEmail({ to: user.email, toName: user.name, ...verifyEmailTemplate({ name: user.name, token }) });
    return true;
  } catch (err) {
    console.error('Verification email failed:', err.message);
    return false;
  }
};

// POST /api/auth/register
// Body: { name, email, password }  (already validated by authValidators)
export const register = async (req, res) => {
  const { name, email, password } = req.body;

  const existing = await User.findOne({ email });
  if (existing) {
    throw new AppError('An account with this email already exists', 409);
  }

  // The password is hashed by the pre('save') hook in the User model.
  const user = new User({ name, email, password });
  const emailSent = await sendVerificationEmail(user); // also saves the user

  // No login token here: the user must verify their email first.
  res.status(201).json({
    success: true,
    emailSent,
    message: emailSent
      ? 'Account created. Check your email for a link to verify your address.'
      : 'Account created, but we could not send the verification email. Please use "resend verification email".',
    user,
  });
};

// POST /api/auth/verify-email/:token
export const verifyEmail = async (req, res) => {
  const user = await User.findOne({
    verificationToken: hashToken(req.params.token),
    verificationTokenExpires: { $gt: new Date() }, // not expired
  });
  if (!user) {
    throw new AppError('This verification link is invalid or has expired', 400);
  }

  user.isVerified = true;
  user.verificationToken = undefined; // a link only works once
  user.verificationTokenExpires = undefined;
  await user.save();

  // Welcome email is a nice extra: don't make the user wait for it,
  // and don't fail verification if it can't be sent.
  sendEmail({ to: user.email, toName: user.name, ...welcomeTemplate({ name: user.name }) })
    .catch((err) => console.error('Welcome email failed:', err.message));

  res.json({ success: true, message: 'Email verified. You can now log in.' });
};

// POST /api/auth/resend-verification
// Body: { email }
export const resendVerification = async (req, res) => {
  const user = await User.findOne({ email: req.body.email });
  if (user && !user.isVerified) {
    await sendVerificationEmail(user); // replaces any older link
  }
  res.json({ success: true, message: GENERIC_RESEND_MESSAGE });
};

// POST /api/auth/login
// Body: { email, password }
export const login = async (req, res) => {
  const { email, password } = req.body;

  // password has select:false in the schema, so ask for it explicitly.
  const user = await User.findOne({ email }).select('+password');

  // Same message for "no such user" and "wrong password", so attackers
  // can't use this endpoint to find out which emails are registered.
  if (!user || !(await user.comparePassword(password))) {
    throw new AppError('Invalid email or password', 401);
  }

  // Checked only after the password is correct, so this doesn't leak anything.
  if (!user.isVerified) {
    throw new AppError('Please verify your email before logging in', 403, {
      code: 'EMAIL_NOT_VERIFIED', // the frontend uses this to show a "resend" button
    });
  }

  res.json({
    success: true,
    token: generateJwt(user._id),
    user,
  });
};

// POST /api/auth/forgot-password
// Body: { email }
export const forgotPassword = async (req, res) => {
  const user = await User.findOne({ email: req.body.email });

  if (user) {
    const token = user.createPasswordResetToken();
    await user.save();
    try {
      await sendEmail({ to: user.email, toName: user.name, ...resetPasswordTemplate({ name: user.name, token }) });
    } catch (err) {
      console.error('Password reset email failed:', err.message);
    }
  }

  res.json({ success: true, message: GENERIC_FORGOT_MESSAGE });
};

// POST /api/auth/reset-password/:token
// Body: { password }
export const resetPassword = async (req, res) => {
  const user = await User.findOne({
    resetPasswordToken: hashToken(req.params.token),
    resetPasswordExpires: { $gt: new Date() },
  });
  if (!user) {
    throw new AppError('This reset link is invalid or has expired', 400);
  }

  user.password = req.body.password; // hashed by the pre('save') hook
  user.resetPasswordToken = undefined;
  user.resetPasswordExpires = undefined;
  // Getting the reset email proves they own the address, so treat it as verified.
  user.isVerified = true;
  user.verificationToken = undefined;
  user.verificationTokenExpires = undefined;
  await user.save(); // also sets passwordChangedAt -> old login tokens stop working

  res.json({ success: true, message: 'Password updated. You can now log in with your new password.' });
};

// GET /api/auth/me   (protected – req.user was set by the protect middleware)
export const getMe = (req, res) => {
  res.json({ success: true, user: req.user });
};
