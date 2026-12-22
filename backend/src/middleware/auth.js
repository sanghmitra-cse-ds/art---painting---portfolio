import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { AppError } from './errorHandler.js';

function extractBearerToken(req) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return null;
  }
  return header.slice(7).trim();
}

export async function requireAuth(req, _res, next) {
  try {
    const token = extractBearerToken(req);
    if (!token) {
      throw new AppError('Authentication required. Please sign in.', 401);
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      throw new AppError('Server authentication configuration is missing.', 500);
    }

    const payload = jwt.verify(token, secret);
    const user = await User.findById(payload.sub).select('-password');
    if (!user) {
      throw new AppError('Your session is no longer valid. Please sign in again.', 401);
    }

    req.user = user;
    next();
  } catch (err) {
    if (err instanceof AppError) {
      return next(err);
    }
    return next(new AppError('Invalid or expired session. Please sign in again.', 401));
  }
}

export async function optionalAuth(req, _res, next) {
  try {
    const token = extractBearerToken(req);
    if (!token || !process.env.JWT_SECRET) {
      return next();
    }

    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(payload.sub).select('-password');
    if (user) {
      req.user = user;
    }
  } catch {
    // Public routes continue unauthenticated if an expired or malformed token is sent
  }
  next();
}
