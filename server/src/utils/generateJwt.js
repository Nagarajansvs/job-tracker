import jwt from 'jsonwebtoken';
import env from '../config/env.js';

// Creates a signed login token that contains the user's id.
// Anyone can read a JWT's contents, so never put secrets in it –
// the signature only proves the server created it and it wasn't changed.
const generateJwt = (userId) =>
  jwt.sign({ id: userId }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });

export default generateJwt;
