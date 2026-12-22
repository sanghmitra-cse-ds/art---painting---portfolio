import crypto from 'node:crypto';
import multer from 'multer';
import { UPLOAD_LIMITS } from '../config/constants.js';
import {
  UPLOADS_DIR,
  isAllowedExtensionForMime,
  removeLocalFile,
  verifyImageSignatureForMime,
} from '../services/mediaStorage.js';
import { AppError } from './errorHandler.js';

const MIME_TO_EXT = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

const storage = multer.diskStorage({
  destination(_req, _file, cb) {
    cb(null, UPLOADS_DIR);
  },
  filename(req, file, cb) {
    const prefix = req.uploadPrefix || 'media';
    const ext = MIME_TO_EXT[file.mimetype] || '.jpg';
    const uniqueName = `${prefix}-${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;
    cb(null, uniqueName);
  },
});

function fileFilter(_req, file, cb) {
  if (!UPLOAD_LIMITS.ALLOWED_MIME_TYPES.has(file.mimetype)) {
    return cb(new AppError('Only JPEG, PNG, and WebP images are supported.', 400));
  }
  if (!isAllowedExtensionForMime(file.originalname, file.mimetype)) {
    return cb(
      new AppError(
        'File extension does not match the declared image type. Supported formats: JPEG, PNG, and WebP.',
        400
      )
    );
  }
  cb(null, true);
}

const multerInstance = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: UPLOAD_LIMITS.MAX_FILE_SIZE_BYTES,
  },
});

export function uploadSingleImage(fieldName, prefix = 'artwork') {
  return (req, res, next) => {
    req.uploadPrefix = prefix;
    multerInstance.single(fieldName)(req, res, async (err) => {
      if (err) {
        return next(err);
      }

      if (req.file) {
        const isValidBytes = await verifyImageSignatureForMime(
          req.file.path,
          req.file.mimetype
        );
        if (!isValidBytes) {
          await removeLocalFile(req.file.path);
          return next(
            new AppError(
              'Uploaded file signature does not match the declared JPEG, PNG, or WebP image format.',
              400
            )
          );
        }
      }

      next();
    });
  };
}
