import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { createToken } from '../utils/tokens.js';

const SALT_ROUNDS = 12; // how much work bcrypt does per hash (higher = slower to crack)
const VERIFY_TOKEN_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours
const RESET_TOKEN_TTL_MS = 30 * 60 * 1000; // 30 minutes

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: [50, 'Name must be at most 50 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true, // MongoDB creates an index that rejects duplicates
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Email is invalid'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [8, 'Password must be at least 8 characters'],
      select: false, // never returned by queries unless asked for with .select('+password')
    },
    isVerified: {
      type: Boolean,
      default: false, // becomes true when the user clicks the email link
    },
    // Hashes of the one-time tokens sent in emails (see utils/tokens.js).
    verificationToken: { type: String, select: false },
    verificationTokenExpires: { type: Date, select: false },
    resetPasswordToken: { type: String, select: false },
    resetPasswordExpires: { type: Date, select: false },
    // When the password last changed. Login tokens issued before this
    // are rejected, so a password reset logs out every other device.
    passwordChangedAt: { type: Date, select: false },
  },
  {
    timestamps: true, // adds createdAt and updatedAt automatically
    toJSON: {
      // Controls what res.json(user) sends: hide internal/secret fields.
      transform: (doc, ret) => {
        delete ret.password;
        delete ret.verificationToken;
        delete ret.verificationTokenExpires;
        delete ret.resetPasswordToken;
        delete ret.resetPasswordExpires;
        delete ret.passwordChangedAt;
        delete ret.__v;
        return ret;
      },
    },
  },
);

// Before saving, replace the plain-text password with a bcrypt hash.
// Only runs when the password was set or changed (not on every save).
userSchema.pre('save', async function hashPassword() {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, SALT_ROUNDS);
  // On a password *change* (not the first save), remember when it happened.
  // 1 second earlier, so the JWT issued right after isn't seen as "older".
  if (!this.isNew) this.passwordChangedAt = new Date(Date.now() - 1000);
});

// Creates a verification token: stores its hash + expiry on the user and
// returns the raw token to put in the email link. Call user.save() after.
userSchema.methods.createVerificationToken = function createVerificationToken() {
  const { raw, hashed } = createToken();
  this.verificationToken = hashed;
  this.verificationTokenExpires = new Date(Date.now() + VERIFY_TOKEN_TTL_MS);
  return raw;
};

// Same idea for password reset links (shorter expiry).
userSchema.methods.createPasswordResetToken = function createPasswordResetToken() {
  const { raw, hashed } = createToken();
  this.resetPasswordToken = hashed;
  this.resetPasswordExpires = new Date(Date.now() + RESET_TOKEN_TTL_MS);
  return raw;
};

// True if the password changed after the given JWT was issued.
// jwtIssuedAt is in seconds (that's how JWTs store time).
userSchema.methods.passwordChangedAfter = function passwordChangedAfter(jwtIssuedAt) {
  if (!this.passwordChangedAt) return false;
  return this.passwordChangedAt.getTime() > jwtIssuedAt * 1000;
};

// user.comparePassword('typed password') -> true / false
userSchema.methods.comparePassword = function comparePassword(plainPassword) {
  return bcrypt.compare(plainPassword, this.password);
};

const User = mongoose.model('User', userSchema);

export default User;
