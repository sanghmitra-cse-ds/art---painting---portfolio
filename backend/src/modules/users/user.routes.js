import { Router } from 'express';
import { body, param, query } from 'express-validator';
import { FIELD_LIMITS } from '../../config/constants.js';
import { optionalAuth, requireAuth } from '../../middleware/auth.js';
import { validateRequest } from '../../middleware/errorHandler.js';
import { uploadSingleImage } from '../../middleware/upload.js';
import { getArtistProfile, updateOwnProfile } from './user.controller.js';

const router = Router();

router.put(
  '/me',
  requireAuth,
  uploadSingleImage('avatar', 'avatar'),
  [
    body('name')
      .trim()
      .isLength({ min: FIELD_LIMITS.NAME_MIN, max: FIELD_LIMITS.NAME_MAX })
      .withMessage(`Name must be between ${FIELD_LIMITS.NAME_MIN} and ${FIELD_LIMITS.NAME_MAX} characters.`),
    body('bio')
      .optional()
      .trim()
      .isLength({ max: FIELD_LIMITS.BIO_MAX })
      .withMessage(`Bio cannot exceed ${FIELD_LIMITS.BIO_MAX} characters.`),
    validateRequest,
  ],
  updateOwnProfile
);

router.get(
  '/:id',
  optionalAuth,
  [
    param('id').isMongoId().withMessage('Invalid artist identifier.'),
    query('page').optional().isInt({ min: 1 }).withMessage('Invalid page number.'),
    query('limit').optional().isInt({ min: 1, max: 48 }).withMessage('Invalid page limit.'),
    validateRequest,
  ],
  getArtistProfile
);

export default router;
