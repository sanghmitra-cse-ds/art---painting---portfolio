import mongoose from 'mongoose';
import { ARTWORK_CATEGORIES, FIELD_LIMITS } from '../config/constants.js';

const artworkSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [FIELD_LIMITS.TITLE_MAX, `Title cannot exceed ${FIELD_LIMITS.TITLE_MAX} characters`],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: [FIELD_LIMITS.DESCRIPTION_MAX, `Description cannot exceed ${FIELD_LIMITS.DESCRIPTION_MAX} characters`],
    },
    imageUrl: {
      type: String,
      required: [true, 'Artwork image is required'],
      trim: true,
    },
    imagePublicId: {
      type: String,
      default: '',
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: {
        values: ARTWORK_CATEGORIES,
        message: 'Please select a valid painting category',
      },
    },
    medium: {
      type: String,
      default: '',
      trim: true,
      maxlength: [FIELD_LIMITS.MEDIUM_MAX, `Medium cannot exceed ${FIELD_LIMITS.MEDIUM_MAX} characters`],
    },
    tags: {
      type: [String],
      default: [],
    },
    artist: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    likes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    likesCount: {
      type: Number,
      default: 0,
      index: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.imagePublicId;
        delete ret.__v;
        return ret;
      },
    },
  }
);

artworkSchema.index({ createdAt: -1 });
artworkSchema.index({ category: 1, createdAt: -1 });
artworkSchema.index({ likesCount: -1, createdAt: -1 });

export const Artwork = mongoose.model('Artwork', artworkSchema);
