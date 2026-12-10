import crypto from 'node:crypto';

// One-time tokens for email links (verify email, reset password).
//
// The RAW token goes in the email link. Only its SHA-256 HASH is stored in
// the database, so someone who reads the database still can't use the links.
// When the link is clicked, we hash the token from the URL and look up the hash.

export const hashToken = (rawToken) =>
  crypto.createHash('sha256').update(rawToken).digest('hex');

export const createToken = () => {
  const raw = crypto.randomBytes(32).toString('hex'); // 64 random hex characters
  return { raw, hashed: hashToken(raw) };
};
