import { Router } from 'express';
import { body, param } from 'express-validator';
import { FIELD_LIMITS } from '../../config/constants.js';
import { requireAuth } from '../../middleware/auth.js';
import { validateRequest } from '../../middleware/errorHandler.js';
import { addComment, deleteComment, listCommentsByArtwork } from './comment.controller.js';

export const artworkCommentsRouter = Router({ mergeParams: true });

artworkCommentsRouter.get(
  '/',
  [param('id').isMongoId().withMessage('Invalid artwork identifier.'), validateRequest],
  listCommentsByArtwork
);

artworkCommentsRouter.post(
  '/',
  requireAuth,
  [
    param('id').isMongoId().withMessage('Invalid artwork identifier.'),
    body('text')
      .trim()
      .notEmpty()
      .withMessage('Comment text cannot be empty.')
      .isLength({ max: FIELD_LIMITS.COMMENT_MAX })
      .withMessage(`Comment cannot exceed ${FIELD_LIMITS.COMMENT_MAX} characters.`),
    validateRequest,
  ],
  addComment
);

export const commentRouter = Router();

commentRouter.delete(
  '/:id',
  requireAuth,
  [param('id').isMongoId().withMessage('Invalid comment identifier.'), validateRequest],
  deleteComment
);
