import mongoose from 'mongoose';
import { FIELD_LIMITS } from '../config/constants.js';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Artist name is required'],
      trim: true,
      minlength: [FIELD_LIMITS.NAME_MIN, `Name must be at least ${FIELD_LIMITS.NAME_MIN} characters`],
      maxlength: [FIELD_LIMITS.NAME_MAX, `Name cannot exceed ${FIELD_LIMITS.NAME_MAX} characters`],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      select: false,
    },
    bio: {
      type: String,
      default: '',
      trim: true,
      maxlength: [FIELD_LIMITS.BIO_MAX, `Bio cannot exceed ${FIELD_LIMITS.BIO_MAX} characters`],
    },
    avatar: {
      type: String,
      default: '',
      trim: true,
    },
    avatarPublicId: {
      type: String,
      default: '',
      trim: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.password;
        delete ret.avatarPublicId;
        delete ret.__v;
        return ret;
      },
    },
  }
);

export const User = mongoose.model('User', userSchema);
