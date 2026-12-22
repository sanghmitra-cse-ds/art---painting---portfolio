import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Heart, Pencil, Trash2 } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { ErrorState } from '../../components/ui/ErrorState';
import { LoadingState } from '../../components/ui/LoadingState';
import { extractApiError, formatDate, resolveMediaUrl } from '../../lib/api';
import { useAuth } from '../auth/AuthContext';
import { CommentSection } from '../comments/CommentSection';
import { fetchCommentsRequest } from '../comments/commentService';
import {
  deleteArtworkRequest,
  fetchArtworkByIdRequest,
  toggleLikeRequest,
} from './artworkService';

export function ArtworkDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  const [artwork, setArtwork] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const [likeBusy, setLikeBusy] = useState(false);
  const [likeHint, setLikeHint] = useState('');

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [actionError, setActionError] = useState('');

  const loadDetail = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const [artworkData, commentsData] = await Promise.all([
        fetchArtworkByIdRequest(id),
        fetchCommentsRequest(id),
      ]);
      setArtwork(artworkData);
      setComments(commentsData);
    } catch (err) {
      const parsed = extractApiError(err, 'Unable to load this painting.');
      setErrorMsg(parsed.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadDetail();
  }, [loadDetail]);

  async function handleLikeToggle() {
    setLikeHint('');
    if (!isAuthenticated) {
      setLikeHint('Please sign in to like paintings.');
      return;
    }

    setLikeBusy(true);
    try {
      const result = await toggleLikeRequest(artwork._id);
      setArtwork((prev) => ({
        ...prev,
        likedByMe: result.liked,
        likesCount: result.likesCount,
      }));
    } catch (err) {
      const parsed = extractApiError(err, 'Unable to update like.');
      setLikeHint(parsed.message);
    } finally {
      setLikeBusy(false);
    }
  }

  async function handleDeleteConfirm() {
    setActionError('');
    setDeleting(true);
    try {
      await deleteArtworkRequest(artwork._id);
      navigate('/gallery', { replace: true });
    } catch (err) {
      const parsed = extractApiError(err, 'Unable to delete painting.');
      setActionError(parsed.message);
      setDeleteDialogOpen(false);
    } finally {
      setDeleting(false);
    }
  }

  if (loading) {
    return (
      <div className="editorial-container py-12">
        <LoadingState message="Loading painting..." />
      </div>
    );
  }

  if (errorMsg || !artwork) {
    return (
      <div className="editorial-container py-12">
        <Link
          to="/gallery"
          className="inline-flex items-center gap-1.5 text-sm text-[var(--muted)] hover:text-[var(--ink)] mb-6"
        >
          <ArrowLeft size={15} />
          Back to gallery
        </Link>
        <ErrorState
          title="Painting not found"
          message={errorMsg || 'This painting may have been removed.'}
          onRetry={loadDetail}
        />
      </div>
    );
  }

  const artist = artwork.artist || {};
  const isOwner = Boolean(user && artist._id && user._id === artist._id);
  const avatarUrl = resolveMediaUrl(artist.avatar);

  return (
    <article className="editorial-container py-8 sm:py-12">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <Link
          to="/gallery"
          className="inline-flex items-center gap-1.5 text-sm text-[var(--muted)] hover:text-[var(--ink)] transition-quiet"
        >
          <ArrowLeft size={15} />
          Back to gallery
        </Link>

        {isOwner && (
          <div className="flex items-center gap-2.5">
            <Link
              to={`/artworks/${artwork._id}/edit`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-[var(--radius-sm)] border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--ink)] transition-quiet"
            >
              <Pencil size={14} />
              Edit
            </Link>
            <Button
              variant="danger"
              size="sm"
              onClick={() => setDeleteDialogOpen(true)}
            >
              <Trash2 size={14} />
              Delete
            </Button>
          </div>
        )}
      </div>

      {actionError && (
        <div
          role="alert"
          className="mb-6 rounded-[var(--radius-sm)] border border-[var(--danger)]/30 bg-[var(--danger-soft)] px-4 py-3 text-sm text-[var(--ink)]"
        >
          {actionError}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Large uncropped artwork frame */}
        <div className="lg:col-span-7 rounded-[var(--radius-sm)] border border-[var(--line)] bg-[var(--surface)] p-4 sm:p-6">
          <div className="w-full flex items-center justify-center bg-[var(--page)] min-h-[260px] max-h-[75vh] overflow-hidden">
            <img
              src={resolveMediaUrl(artwork.imageUrl)}
              alt={artwork.title}
              className="max-h-[72vh] w-auto max-w-full object-contain"
            />
          </div>
        </div>

        {/* Artwork details */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          <div>
            <p className="text-xs uppercase tracking-[0.12em] text-[var(--muted)] mb-2">
              {artwork.category}
              {artwork.medium ? ` · ${artwork.medium}` : ''}
            </p>
            <h1 className="font-editorial text-3xl sm:text-4xl leading-tight text-[var(--ink)]">
              {artwork.title}
            </h1>
            <p className="text-xs text-[var(--muted)] mt-2">
              Published {formatDate(artwork.createdAt)}
            </p>
          </div>

          {/* Artist attribution */}
          {artist._id && (
            <Link
              to={`/artists/${artist._id}`}
              className="flex items-center gap-3 p-3.5 rounded-[var(--radius-sm)] border border-[var(--line)] bg-[var(--surface)] hover:border-[var(--ink)]/50 transition-quiet"
            >
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={artist.name}
                  className="h-10 w-10 rounded-full object-cover border border-[var(--line)] shrink-0"
                />
              ) : (
                <div
                  aria-hidden="true"
                  className="h-10 w-10 rounded-full bg-[var(--surface-muted)] border border-[var(--line)] flex items-center justify-center font-editorial text-base text-[var(--ink)] shrink-0"
                >
                  {artist.name.charAt(0).toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <p className="text-sm font-medium text-[var(--ink)] truncate">
                  {artist.name}
                </p>
                <p className="text-xs text-[var(--muted)]">View artist portfolio</p>
              </div>
            </Link>
          )}

          {/* Description */}
          <div className="border-t border-[var(--line)] pt-5">
            <h2 className="text-xs uppercase tracking-[0.1em] text-[var(--muted)] mb-2">
              About this painting
            </h2>
            <p className="text-sm sm:text-base text-[var(--ink)]/90 leading-relaxed whitespace-pre-wrap break-words">
              {artwork.description}
            </p>
          </div>

          {/* Tags */}
          {Array.isArray(artwork.tags) && artwork.tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {artwork.tags.map((tag) => (
                <Link
                  key={tag}
                  to={`/gallery?search=${encodeURIComponent(tag)}`}
                  className="px-2.5 py-1 text-xs rounded-[var(--radius-sm)] border border-[var(--line)] bg-[var(--surface)] text-[var(--muted)] hover:text-[var(--ink)] hover:border-[var(--ink)] transition-quiet"
                >
                  #{tag}
                </Link>
              ))}
            </div>
          )}

          {/* Like action */}
          <div className="border-t border-[var(--line)] pt-5 flex flex-col gap-2">
            <div className="flex items-center gap-3">
              <Button
                variant={artwork.likedByMe ? 'primary' : 'secondary'}
                size="sm"
                onClick={handleLikeToggle}
                disabled={likeBusy}
                aria-pressed={Boolean(artwork.likedByMe)}
              >
                <Heart
                  size={15}
                  className={artwork.likedByMe ? 'fill-current' : ''}
                />
                <span>{artwork.likedByMe ? 'Liked' : 'Like painting'}</span>
                <span className="ml-1 opacity-80">({artwork.likesCount ?? 0})</span>
              </Button>
            </div>
            {likeHint && (
              <p className="text-xs text-[var(--muted)]">
                {likeHint}{' '}
                {!isAuthenticated && (
                  <Link to="/login" className="text-[var(--accent)] underline">
                    Sign in
                  </Link>
                )}
              </p>
            )}
          </div>
        </div>
      </div>

      <CommentSection
        artworkId={artwork._id}
        comments={comments}
        onCommentsChange={setComments}
      />

      <ConfirmDialog
        open={deleteDialogOpen}
        title="Delete this painting?"
        message="This removes the painting, its image file, and all associated comments permanently."
        confirmLabel="Delete painting"
        busy={deleting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteDialogOpen(false)}
      />
    </article>
  );
}
