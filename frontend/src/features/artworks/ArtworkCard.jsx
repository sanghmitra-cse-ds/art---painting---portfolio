import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { resolveMediaUrl } from '../../lib/api';

export function ArtworkCard({ artwork }) {
  const artist = artwork.artist || {};
  const imageUrl = resolveMediaUrl(artwork.imageUrl);
  const likesCount = artwork.likesCount ?? 0;

  return (
    <article className="group flex flex-col">
      <Link
        to={`/artworks/${artwork._id}`}
        className="block rounded-[var(--radius-sm)] border border-[var(--line)] bg-[var(--surface)] p-3 transition-quiet group-hover:border-[var(--ink)]/50"
      >
        <div className="aspect-[4/3] w-full flex items-center justify-center bg-[var(--page)] overflow-hidden">
          <img
            src={imageUrl}
            alt={artwork.title}
            loading="lazy"
            className="max-h-full max-w-full object-contain"
          />
        </div>
      </Link>

      <div className="pt-3 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="font-editorial text-lg leading-snug text-[var(--ink)] truncate">
            <Link
              to={`/artworks/${artwork._id}`}
              className="hover:text-[var(--accent)] transition-quiet"
            >
              {artwork.title}
            </Link>
          </h3>

          <p className="text-sm text-[var(--muted)] mt-0.5 truncate">
            {artist._id ? (
              <Link
                to={`/artists/${artist._id}`}
                className="hover:text-[var(--ink)] transition-quiet"
              >
                {artist.name}
              </Link>
            ) : (
              <span>Unknown artist</span>
            )}
            {' · '}
            <span>{artwork.category}</span>
            {artwork.medium ? ` · ${artwork.medium}` : ''}
          </p>
        </div>

        <span
          className="inline-flex items-center gap-1 text-xs text-[var(--muted)] pt-1 shrink-0"
          aria-label={`${likesCount} ${likesCount === 1 ? 'like' : 'likes'}`}
        >
          <Heart
            size={14}
            className={
              artwork.likedByMe
                ? 'fill-[var(--accent)] text-[var(--accent)]'
                : 'text-[var(--muted)]'
            }
          />
          <span>{likesCount}</span>
        </span>
      </div>
    </article>
  );
}
