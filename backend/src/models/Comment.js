import mongoose from 'mongoose';
import { FIELD_LIMITS } from '../config/constants.js';

const commentSchema = new mongoose.Schema(
  {
    artwork: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Artwork',
      required: true,
      index: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    text: {
      type: String,
      required: [true, 'Comment text is required'],
      trim: true,
      maxlength: [FIELD_LIMITS.COMMENT_MAX, `Comment cannot exceed ${FIELD_LIMITS.COMMENT_MAX} characters`],
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

commentSchema.index({ artwork: 1, createdAt: -1 });

export const Comment = mongoose.model('Comment', commentSchema);
