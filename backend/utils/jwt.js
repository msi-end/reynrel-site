import jwt from 'jsonwebtoken';
import crypto from 'crypto';

let JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET || JWT_SECRET.length < 16 || JWT_SECRET.startsWith('change-this')) {
  if (process.env.NODE_ENV === 'production') throw new Error('JWT_SECRET must be set to a random value (at least 16 characters) in production. Run `npm run setup` or see backend/.env.example.');
  JWT_SECRET = crypto.randomBytes(32).toString('hex');
  console.warn('JWT_SECRET is not set: using a temporary secret. Sign-ins will not survive a restart.');
}
const EXPIRES_IN = '30d';
const STAFF_EXPIRES_IN = '12h';

export function signToken(payload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: payload.role === 'admin' ? STAFF_EXPIRES_IN : EXPIRES_IN });
}

export function verifyToken(token) {
  return jwt.verify(token, JWT_SECRET);
}
