import multer from 'multer';
import { validationResult } from 'express-validator';
import { UPLOAD_LIMITS } from '../config/constants.js';
import { removeLocalFile } from '../services/mediaStorage.js';

export class AppError extends Error {
  constructor(message, statusCode = 400, fieldErrors = null) {
    super(message);
    this.statusCode = statusCode;
    this.fieldErrors = fieldErrors;
  }
}

export function validateRequest(req, _res, next) {
  const result = validationResult(req);
  if (result.isEmpty()) {
    return next();
  }

  const fieldErrors = {};
  for (const issue of result.array({ onlyFirstError: true })) {
    if (issue.path && !fieldErrors[issue.path]) {
      fieldErrors[issue.path] = issue.msg;
    }
  }

  const firstMessage = result.array()[0]?.msg || 'Please review the submitted fields.';
  return next(new AppError(firstMessage, 400, fieldErrors));
}

export function notFoundHandler(req, _res, next) {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
}

export function errorHandler(err, req, res, _next) {
  if (req.file?.path) {
    removeLocalFile(req.file.path).catch(() => {});
  }

  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      const maxMb = Math.round(UPLOAD_LIMITS.MAX_FILE_SIZE_BYTES / (1024 * 1024));
      return res.status(400).json({
        message: `Image file is too large. Maximum allowed size is ${maxMb} MB.`,
      });
    }
    return res.status(400).json({ message: 'Image upload failed. Please try another file.' });
  }

  if (err.name === 'ValidationError') {
    const fieldErrors = {};
    for (const [key, value] of Object.entries(err.errors || {})) {
      fieldErrors[key] = value.message;
    }
    const firstMessage = Object.values(fieldErrors)[0] || 'Validation failed.';
    return res.status(400).json({ message: firstMessage, fieldErrors });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid resource identifier.' });
  }

  if (err.code === 11000) {
    return res.status(409).json({ message: 'An account with this email already exists.' });
  }

  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    return res.status(401).json({ message: 'Invalid or expired session. Please sign in again.' });
  }

  const statusCode = err.statusCode || 500;
  const message =
    statusCode >= 500 && process.env.NODE_ENV === 'production'
      ? 'An unexpected server error occurred.'
      : err.message || 'An unexpected server error occurred.';

  const payload = { message };
  if (err.fieldErrors) {
    payload.fieldErrors = err.fieldErrors;
  }

  return res.status(statusCode).json(payload);
}
