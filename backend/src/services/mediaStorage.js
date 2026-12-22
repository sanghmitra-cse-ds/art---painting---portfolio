import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { v2 as cloudinary } from 'cloudinary';
import { getMediaStorageMode } from '../config/env.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const UPLOADS_DIR = path.resolve(__dirname, '../../uploads');
const PUBLIC_PREFIX = '/uploads/';

const ALLOWED_EXTENSIONS_BY_MIME = {
  'image/jpeg': new Set(['.jpg', '.jpeg']),
  'image/png': new Set(['.png']),
  'image/webp': new Set(['.webp']),
};

function configureCloudinary() {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });
}

export async function ensureUploadsDir() {
  await fs.mkdir(UPLOADS_DIR, { recursive: true });
}

export function getPublicMediaUrl(filename) {
  return `${PUBLIC_PREFIX}${filename}`;
}

export function resolveSafeUploadPath(publicUrl) {
  if (!publicUrl || !publicUrl.startsWith(PUBLIC_PREFIX)) {
    return null;
  }

  const relativeName = publicUrl.slice(PUBLIC_PREFIX.length);
  if (!relativeName || relativeName.includes('/') || relativeName.includes('\\')) {
    return null;
  }

  const resolved = path.resolve(UPLOADS_DIR, relativeName);
  if (!resolved.startsWith(UPLOADS_DIR + path.sep)) {
    return null;
  }
  return resolved;
}

export function isAllowedExtensionForMime(originalName, declaredMime) {
  const allowedExts = ALLOWED_EXTENSIONS_BY_MIME[declaredMime];
  if (!allowedExts) return false;

  const ext = path.extname(originalName || '').toLowerCase();
  if (!ext) return true;
  return allowedExts.has(ext);
}

/**
 * Verify that the file header bytes strictly match the declared image MIME type.
 */
export async function verifyImageSignatureForMime(filePath, declaredMime) {
  let handle;
  try {
    handle = await fs.open(filePath, 'r');
    const buffer = Buffer.alloc(12);
    const { bytesRead } = await handle.read(buffer, 0, 12, 0);

    if (declaredMime === 'image/jpeg') {
      return (
        bytesRead >= 3 &&
        buffer[0] === 0xff &&
        buffer[1] === 0xd8 &&
        buffer[2] === 0xff
      );
    }

    if (declaredMime === 'image/png') {
      return (
        bytesRead >= 8 &&
        buffer[0] === 0x89 &&
        buffer[1] === 0x50 &&
        buffer[2] === 0x4e &&
        buffer[3] === 0x47 &&
        buffer[4] === 0x0d &&
        buffer[5] === 0x0a &&
        buffer[6] === 0x1a &&
        buffer[7] === 0x0a
      );
    }

    if (declaredMime === 'image/webp') {
      return (
        bytesRead >= 12 &&
        buffer.toString('ascii', 0, 4) === 'RIFF' &&
        buffer.toString('ascii', 8, 12) === 'WEBP'
      );
    }

    return false;
  } catch {
    return false;
  } finally {
    if (handle) {
      await handle.close();
    }
  }
}

export async function removeLocalFile(filePath) {
  if (!filePath) return;
  try {
    await fs.unlink(filePath);
  } catch (err) {
    if (err.code !== 'ENOENT') {
      throw err;
    }
  }
}

export async function saveUploadedMedia(file, folder = 'artworks') {
  if (!file) {
    return { url: '', publicId: '' };
  }

  const mode = getMediaStorageMode();
  if (mode === 'cloudinary') {
    configureCloudinary();
    try {
      const result = await cloudinary.uploader.upload(file.path, {
        folder: `art-painting-portfolio/${folder}`,
        resource_type: 'image',
      });
      if (!result?.secure_url || !result?.public_id) {
        throw new Error('Media provider returned an incomplete upload response.');
      }
      return {
        url: result.secure_url,
        publicId: result.public_id,
      };
    } catch (err) {
      // Throw sanitized error so provider keys or raw headers are never surfaced
      const safeMessage =
        err?.message === 'Media provider returned an incomplete upload response.'
          ? err.message
          : 'Unable to store uploaded image in media storage.';
      throw new Error(safeMessage);
    } finally {
      await removeLocalFile(file.path).catch(() => {});
    }
  }

  return {
    url: getPublicMediaUrl(file.filename),
    publicId: '',
  };
}

export async function deleteStoredMedia({ url, publicId = '' }, isReferencedFn) {
  if (!url && !publicId) return;

  const checkReferenced = async () => {
    if (typeof isReferencedFn !== 'function') return false;
    return Boolean(await isReferencedFn(url, publicId));
  };

  const safePath = resolveSafeUploadPath(url);
  if (safePath) {
    if (await checkReferenced()) return;
    await removeLocalFile(safePath);
    return;
  }

  if (publicId && getMediaStorageMode() === 'cloudinary') {
    if (await checkReferenced()) return;
    configureCloudinary();
    const result = await cloudinary.uploader.destroy(publicId, {
      resource_type: 'image',
    });
    if (result?.result && result.result !== 'ok' && result.result !== 'not found') {
      throw new Error(`Unexpected media deletion status: ${result.result}`);
    }
  }
}

/**
 * Best-effort cleanup used after a DB write/delete has already committed,
 * ensuring old-media cleanup failures never fail the request or expose secrets.
 */
export async function cleanupMediaSafely(media, isReferencedFn, contextLabel = 'media') {
  if (!media?.url && !media?.publicId) return;
  try {
    await deleteStoredMedia(media, isReferencedFn);
  } catch (err) {
    console.warn(
      `Warning: failed to clean up orphaned ${contextLabel} (${media.publicId || media.url}):`,
      err?.message || 'Unknown cleanup error'
    );
  }
}
