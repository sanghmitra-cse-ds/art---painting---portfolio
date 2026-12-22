import { Artwork } from '../../models/Artwork.js';
import { User } from '../../models/User.js';
import { AppError } from '../../middleware/errorHandler.js';
import { cleanupMediaSafely, saveUploadedMedia } from '../../services/mediaStorage.js';
import { serializeArtwork } from '../artworks/artwork.controller.js';

function isAvatarMediaReferenced(url, publicId) {
  const conditions = [];
  if (url) conditions.push({ avatar: url });
  if (publicId) conditions.push({ avatarPublicId: publicId });
  if (conditions.length === 0) return false;
  return User.exists({ $or: conditions });
}

export async function getArtistProfile(req, res, next) {
  try {
    const artist = await User.findById(req.params.id).select('name bio avatar createdAt');
    if (!artist) {
      throw new AppError('Artist profile not found.', 404);
    }

    const pageNum = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limitNum = Math.min(48, Math.max(1, Number.parseInt(req.query.limit, 10) || 12));

    const filter = { artist: artist._id };
    const [total, docs] = await Promise.all([
      Artwork.countDocuments(filter),
      Artwork.find(filter)
        .sort({ createdAt: -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum)
        .populate('artist', 'name avatar'),
    ]);

    const currentUserId = req.user?._id || null;
    const artworks = docs.map((doc) => serializeArtwork(doc, currentUserId));

    return res.status(200).json({
      artist,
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

export async function updateOwnProfile(req, res, next) {
  let uploadedMedia = null;
  let saved = false;
  try {
    const { name, bio = '' } = req.body;
    const previousAvatar = {
      url: req.user.avatar || '',
      publicId: req.user.avatarPublicId || '',
    };

    req.user.name = name;
    req.user.bio = bio;

    if (req.file) {
      uploadedMedia = await saveUploadedMedia(req.file, 'avatars');
      req.user.avatar = uploadedMedia.url;
      req.user.avatarPublicId = uploadedMedia.publicId;
    }

    await req.user.save();
    saved = true;

    if (
      uploadedMedia &&
      (previousAvatar.url || previousAvatar.publicId) &&
      (previousAvatar.url !== req.user.avatar ||
        previousAvatar.publicId !== req.user.avatarPublicId)
    ) {
      await cleanupMediaSafely(
        previousAvatar,
        isAvatarMediaReferenced,
        'replaced profile avatar'
      );
    }

    return res.status(200).json({ user: req.user.toJSON() });
  } catch (err) {
    if (!saved && (uploadedMedia?.url || uploadedMedia?.publicId)) {
      await cleanupMediaSafely(
        uploadedMedia,
        isAvatarMediaReferenced,
        'unsaved profile avatar'
      );
    }
    return next(err);
  }
}
