import { Artwork } from '../../models/Artwork.js';
import { Comment } from '../../models/Comment.js';
import { AppError } from '../../middleware/errorHandler.js';

export async function listCommentsByArtwork(req, res, next) {
  try {
    const artworkExists = await Artwork.exists({ _id: req.params.id });
    if (!artworkExists) {
      throw new AppError('Artwork not found.', 404);
    }

    const comments = await Comment.find({ artwork: req.params.id })
      .sort({ createdAt: -1 })
      .populate('user', 'name avatar');

    return res.status(200).json({ comments });
  } catch (err) {
    return next(err);
  }
}

export async function addComment(req, res, next) {
  try {
    const artworkExists = await Artwork.exists({ _id: req.params.id });
    if (!artworkExists) {
      throw new AppError('Artwork not found.', 404);
    }

    const comment = await Comment.create({
      artwork: req.params.id,
      user: req.user._id,
      text: req.body.text,
    });

    await comment.populate('user', 'name avatar');
    return res.status(201).json({ comment });
  } catch (err) {
    return next(err);
  }
}

export async function deleteComment(req, res, next) {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) {
      throw new AppError('Comment not found.', 404);
    }

    if (comment.user.toString() !== req.user._id.toString()) {
      throw new AppError('You can only delete your own comments.', 403);
    }

    await comment.deleteOne();
    return res.status(200).json({ message: 'Comment deleted.' });
  } catch (err) {
    return next(err);
  }
}
