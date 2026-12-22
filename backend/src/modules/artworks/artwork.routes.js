import { Router } from 'express';
import { body, param, query } from 'express-validator';
import { ARTWORK_CATEGORIES, FIELD_LIMITS } from '../../config/constants.js';
import { optionalAuth, requireAuth } from '../../middleware/auth.js';
import { validateRequest } from '../../middleware/errorHandler.js';
import { uploadSingleImage } from '../../middleware/upload.js';
import {
  createArtwork,
  deleteArtwork,
  getArtworkById,
  listArtworks,
  toggleArtworkLike,
  updateArtwork,
} from './artwork.controller.js';

const router = Router();

const artworkMetadataRules = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Title is required.')
    .isLength({ max: FIELD_LIMITS.TITLE_MAX })
    .withMessage(`Title cannot exceed ${FIELD_LIMITS.TITLE_MAX} characters.`),
  body('description')
    .trim()
    .notEmpty()
    .withMessage('Description is required.')
    .isLength({ max: FIELD_LIMITS.DESCRIPTION_MAX })
    .withMessage(`Description cannot exceed ${FIELD_LIMITS.DESCRIPTION_MAX} characters.`),
  body('category')
    .trim()
    .isIn(ARTWORK_CATEGORIES)
    .withMessage('Please choose a valid painting category.'),
  body('medium')
    .optional()
    .trim()
    .isLength({ max: FIELD_LIMITS.MEDIUM_MAX })
    .withMessage(`Medium cannot exceed ${FIELD_LIMITS.MEDIUM_MAX} characters.`),
  validateRequest,
];

router.get(
  '/',
  optionalAuth,
  [
    query('search').optional().isString().isLength({ max: 100 }),
    query('category')
      .optional()
      .custom((value) => !value || value === 'All' || ARTWORK_CATEGORIES.includes(value))
      .withMessage('Invalid category filter.'),
    query('sort').optional().isIn(['newest', 'most_liked']).withMessage('Invalid sort option.'),
    query('artist').optional().isMongoId().withMessage('Invalid artist filter.'),
    query('page').optional().isInt({ min: 1 }).withMessage('Invalid page number.'),
    query('limit').optional().isInt({ min: 1, max: 48 }).withMessage('Invalid page limit.'),
    validateRequest,
  ],
  listArtworks
);

router.get(
  '/:id',
  optionalAuth,
  [param('id').isMongoId().withMessage('Invalid artwork identifier.'), validateRequest],
  getArtworkById
);

router.post(
  '/',
  requireAuth,
  uploadSingleImage('image', 'artwork'),
  artworkMetadataRules,
  createArtwork
);

router.put(
  '/:id',
  requireAuth,
  uploadSingleImage('image', 'artwork'),
  [
    param('id').isMongoId().withMessage('Invalid artwork identifier.'),
    ...artworkMetadataRules,
  ],
  updateArtwork
);

router.delete(
  '/:id',
  requireAuth,
  [param('id').isMongoId().withMessage('Invalid artwork identifier.'), validateRequest],
  deleteArtwork
);

router.post(
  '/:id/like',
  requireAuth,
  [param('id').isMongoId().withMessage('Invalid artwork identifier.'), validateRequest],
  toggleArtworkLike
);

export default router;
