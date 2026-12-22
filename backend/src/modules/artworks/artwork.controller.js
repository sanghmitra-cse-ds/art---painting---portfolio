import { Artwork } from '../../models/Artwork.js';
import { Comment } from '../../models/Comment.js';
import { FIELD_LIMITS } from '../../config/constants.js';
import { AppError } from '../../middleware/errorHandler.js';
import {
  cleanupMediaSafely,
  deleteStoredMedia,
  saveUploadedMedia,
} from '../../services/mediaStorage.js';

function isArtworkMediaReferenced(url, publicId) {
  const conditions = [];
  if (url) conditions.push({ imageUrl: url });
  if (publicId) conditions.push({ imagePublicId: publicId });
  if (conditions.length === 0) return false;
  return Artwork.exists({ $or: conditions });
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function normalizeTags(rawTags) {
  if (!rawTags) return [];
  const items = Array.isArray(rawTags) ? rawTags : String(rawTags).split(',');
  const unique = new Set();

  for (const item of items) {
    const clean = String(item).trim().toLowerCase().slice(0, FIELD_LIMITS.TAG_MAX);
    if (clean) {
      unique.add(clean);
    }
    if (unique.size >= FIELD_LIMITS.TAGS_MAX_COUNT) {
      break;
    }
  }

  return Array.from(unique);
}

export function serializeArtwork(doc, currentUserId = null) {
  const obj = typeof doc.toJSON === 'function' ? doc.toJSON() : { ...doc };
  const likesList = Array.isArray(obj.likes) ? obj.likes : [];
  const likesCount = typeof obj.likesCount === 'number' ? obj.likesCount : likesList.length;
  const likedByMe = Boolean(
    currentUserId && likesList.some((id) => id.toString() === currentUserId.toString())
  );

  // Never expose raw liker ObjectId arrays or internal storage public IDs on public API responses
  delete obj.likes;
  delete obj.imagePublicId;

  return {
    ...obj,
    likesCount,
    likedByMe,
  };
}

export async function listArtworks(req, res, next) {
  try {
    const {
      search = '',
      category = '',
      sort = 'newest',
      artist = '',
      page = 1,
      limit = 12,
    } = req.query;

    const pageNum = Math.max(1, Number.parseInt(page, 10) || 1);
    const limitNum = Math.min(48, Math.max(1, Number.parseInt(limit, 10) || 12));

    const filter = {};
    if (category && category !== 'All') {
      filter.category = category;
    }
    if (artist) {
      filter.artist = artist;
    }
    if (search && search.trim()) {
      const pattern = new RegExp(escapeRegex(search.trim()), 'i');
      filter.$or = [
        { title: pattern },
        { description: pattern },
        { medium: pattern },
        { tags: pattern },
      ];
    }

    const sortOrder =
      sort === 'most_liked' ? { likesCount: -1, createdAt: -1 } : { createdAt: -1 };

    const [total, docs] = await Promise.all([
      Artwork.countDocuments(filter),
      Artwork.find(filter)
        .sort(sortOrder)
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum)
        .populate('artist', 'name avatar'),
    ]);

    const currentUserId = req.user?._id || null;
    const artworks = docs.map((doc) => serializeArtwork(doc, currentUserId));

    return res.status(200).json({
      artworks,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.max(1, Math.ceil(total / limitNum)),
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function getArtworkById(req, res, next) {
  try {
    const artwork = await Artwork.findById(req.params.id).populate(
      'artist',
      'name bio avatar createdAt'
    );

    if (!artwork) {
      throw new AppError('Artwork not found.', 404);
    }

    return res.status(200).json({
      artwork: serializeArtwork(artwork, req.user?._id || null),
    });
  } catch (err) {
    return next(err);
  }
}

export async function createArtwork(req, res, next) {
  let uploadedMedia = null;
  let saved = false;
  try {
    if (!req.file) {
      throw new AppError('Please select a painting image to upload.', 400, {
        image: 'Please select a painting image to upload.',
      });
    }

    uploadedMedia = await saveUploadedMedia(req.file, 'artworks');
    const { title, description, category, medium = '', tags } = req.body;
    const artwork = await Artwork.create({
      title,
      description,
      category,
      medium,
      tags: normalizeTags(tags),
      imageUrl: uploadedMedia.url,
      imagePublicId: uploadedMedia.publicId,
      artist: req.user._id,
    });
    saved = true;

    await artwork.populate('artist', 'name bio avatar');

    return res.status(201).json({
      artwork: serializeArtwork(artwork, req.user._id),
    });
  } catch (err) {
    if (!saved && (uploadedMedia?.url || uploadedMedia?.publicId)) {
      await cleanupMediaSafely(
        uploadedMedia,
        isArtworkMediaReferenced,
        'unsaved artwork image'
      );
    }
    return next(err);
  }
}

export async function updateArtwork(req, res, next) {
  let uploadedMedia = null;
  let saved = false;
  try {
    const artwork = await Artwork.findById(req.params.id);
    if (!artwork) {
      throw new AppError('Artwork not found.', 404);
    }

    if (artwork.artist.toString() !== req.user._id.toString()) {
      throw new AppError('You do not have permission to edit this artwork.', 403);
    }

    const { title, description, category, medium = '', tags } = req.body;
    const previousMedia = {
      url: artwork.imageUrl,
      publicId: artwork.imagePublicId || '',
    };

    artwork.title = title;
    artwork.description = description;
    artwork.category = category;
    artwork.medium = medium;
    artwork.tags = normalizeTags(tags);

    if (req.file) {
      uploadedMedia = await saveUploadedMedia(req.file, 'artworks');
      artwork.imageUrl = uploadedMedia.url;
      artwork.imagePublicId = uploadedMedia.publicId;
    }

    await artwork.save();
    saved = true;

    await artwork.populate('artist', 'name bio avatar');

    if (
      uploadedMedia &&
      (previousMedia.url !== artwork.imageUrl ||
        previousMedia.publicId !== artwork.imagePublicId)
    ) {
      await cleanupMediaSafely(
        previousMedia,
        isArtworkMediaReferenced,
        'replaced artwork image'
      );
    }

    return res.status(200).json({
      artwork: serializeArtwork(artwork, req.user._id),
    });
  } catch (err) {
    if (!saved && (uploadedMedia?.url || uploadedMedia?.publicId)) {
      await cleanupMediaSafely(
        uploadedMedia,
        isArtworkMediaReferenced,
        'unsaved replacement artwork image'
      );
    }
    return next(err);
  }
}

export async function deleteArtwork(req, res, next) {
  try {
    const artwork = await Artwork.findById(req.params.id);
    if (!artwork) {
      throw new AppError('Artwork not found.', 404);
    }

    if (artwork.artist.toString() !== req.user._id.toString()) {
      throw new AppError('You do not have permission to delete this artwork.', 403);
    }

    const mediaToDelete = {
      url: artwork.imageUrl,
      publicId: artwork.imagePublicId || '',
    };
    await Promise.all([
      Comment.deleteMany({ artwork: artwork._id }),
      artwork.deleteOne(),
    ]);

    await cleanupMediaSafely(
      mediaToDelete,
      isArtworkMediaReferenced,
      'deleted artwork image'
    );

    return res.status(200).json({ message: 'Artwork deleted.' });
  } catch (err) {
    return next(err);
  }
}

export async function toggleArtworkLike(req, res, next) {
  try {
    const artwork = await Artwork.findById(req.params.id);
    if (!artwork) {
      throw new AppError('Artwork not found.', 404);
    }

    const userIdStr = req.user._id.toString();
    const alreadyLiked = artwork.likes.some((id) => id.toString() === userIdStr);

    if (alreadyLiked) {
      artwork.likes = artwork.likes.filter((id) => id.toString() !== userIdStr);
    } else {
      const uniqueIds = new Set(artwork.likes.map((id) => id.toString()));
      uniqueIds.add(userIdStr);
      artwork.likes = Array.from(uniqueIds);
    }

    artwork.likesCount = artwork.likes.length;
    await artwork.save();

    return res.status(200).json({
      liked: !alreadyLiked,
      likesCount: artwork.likesCount,
    });
  } catch (err) {
    return next(err);
  }
}
