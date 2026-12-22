import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { body } from 'express-validator';
import { FIELD_LIMITS } from '../../config/constants.js';
import { requireAuth } from '../../middleware/auth.js';
import { validateRequest } from '../../middleware/errorHandler.js';
import { getCurrentUser, login, register } from './auth.controller.js';

const router = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { message: 'Too many authentication attempts. Please try again later.' },
});

router.post(
  '/register',
  authLimiter,
  [
    body('name')
      .trim()
      .isLength({ min: FIELD_LIMITS.NAME_MIN, max: FIELD_LIMITS.NAME_MAX })
      .withMessage(`Name must be between ${FIELD_LIMITS.NAME_MIN} and ${FIELD_LIMITS.NAME_MAX} characters.`),
    body('email')
      .trim()
      .isEmail()
      .withMessage('Please enter a valid email address.')
      .normalizeEmail({ gmail_remove_dots: false }),
    body('password')
      .isLength({ min: FIELD_LIMITS.PASSWORD_MIN, max: FIELD_LIMITS.PASSWORD_MAX })
      .withMessage(`Password must be at least ${FIELD_LIMITS.PASSWORD_MIN} characters.`),
    body('bio')
      .optional()
      .trim()
      .isLength({ max: FIELD_LIMITS.BIO_MAX })
      .withMessage(`Bio cannot exceed ${FIELD_LIMITS.BIO_MAX} characters.`),
    validateRequest,
  ],
  register
);

router.post(
  '/login',
  authLimiter,
  [
    body('email')
      .trim()
      .isEmail()
      .withMessage('Please enter a valid email address.')
      .normalizeEmail({ gmail_remove_dots: false }),
    body('password')
      .notEmpty()
      .withMessage('Password is required.'),
    validateRequest,
  ],
  login
);

router.get('/me', requireAuth, getCurrentUser);

export default router;
