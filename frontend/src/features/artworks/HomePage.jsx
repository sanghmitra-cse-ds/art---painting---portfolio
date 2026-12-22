import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorState } from '../../components/ui/ErrorState';
import { LoadingState } from '../../components/ui/LoadingState';
import { extractApiError, resolveMediaUrl } from '../../lib/api';
import { ARTWORK_CATEGORIES } from '../../lib/constants';
import { useAuth } from '../auth/AuthContext';
import { ArtworkGrid } from './ArtworkGrid';
import { fetchArtworksRequest } from './artworkService';

export function HomePage() {
  const { isAuthenticated } = useAuth();
  const [artworks, setArtworks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const loadRecent = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const data = await fetchArtworksRequest({ limit: 6, sort: 'newest' });
      setArtworks(data.artworks || []);
    } catch (err) {
      const parsed = extractApiError(err, 'Unable to load recent paintings.');
      setErrorMsg(parsed.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRecent();
  }, [loadRecent]);

  const featured = artworks[0] || null;

  return (
    <div>
      {/* Split Editorial Hero */}
      <section className="border-b border-[var(--line)] bg-[var(--surface)]">
        <div className="editorial-container py-12 sm:py-16 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-6">
            <p className="text-xs uppercase tracking-[0.14em] text-[var(--muted)] mb-4">
              Curated Artist Collection
            </p>
            <h1 className="font-editorial text-4xl sm:text-5xl leading-[1.12] text-[var(--ink)] mb-5">
              A place for paintings to be seen.
            </h1>
            <p className="text-base sm:text-lg text-[var(--muted)] leading-relaxed max-w-xl mb-8">
              Browse paintings by artists, explore different mediums, and share work of your own.
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <Link
                to="/gallery"
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium rounded-[var(--radius-sm)] bg-[var(--accent)] text-[#FFFEFB] hover:bg-[var(--accent-hover)] transition-quiet"
              >
                Explore the gallery
                <ArrowRight size={16} />
              </Link>
              <Link
                to={isAuthenticated ? '/upload' : '/register'}
                className="inline-flex items-center px-5 py-3 text-sm font-medium rounded-[var(--radius-sm)] border border-[var(--line)] bg-[var(--page)] text-[var(--ink)] hover:border-[var(--ink)] transition-quiet"
              >
                {isAuthenticated ? 'Share a painting' : 'Create artist account'}
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            {featured ? (
              <figure className="rounded-[var(--radius-sm)] border border-[var(--line)] bg-[var(--page)] p-4 sm:p-5">
                <Link
                  to={`/artworks/${featured._id}`}
                  className="block aspect-[4/3] w-full flex items-center justify-center bg-[var(--surface)] overflow-hidden"
                >
                  <img
                    src={resolveMediaUrl(featured.imageUrl)}
                    alt={featured.title}
                    className="max-h-full max-w-full object-contain"
                  />
                </Link>
                <figcaption className="mt-3.5 flex items-baseline justify-between gap-4 text-sm">
                  <Link
                    to={`/artworks/${featured._id}`}
                    className="font-editorial text-base text-[var(--ink)] hover:text-[var(--accent)] truncate"
                  >
                    {featured.title}
                  </Link>
                  <span className="text-xs text-[var(--muted)] shrink-0">
                    {featured.artist?.name || 'Artist'} · {featured.category}
                  </span>
                </figcaption>
              </figure>
            ) : (
              <div className="rounded-[var(--radius-sm)] border border-[var(--line)] bg-[var(--page)] p-8 sm:p-12 aspect-[4/3] flex flex-col items-center justify-center text-center">
                <p className="text-xs uppercase tracking-[0.14em] text-[var(--muted)] mb-2">
                  Opening Wall
                </p>
                <p className="font-editorial text-2xl text-[var(--ink)] mb-3">
                  Ready for the first painting
                </p>
                <p className="text-sm text-[var(--muted)] max-w-sm">
                  Newly uploaded paintings appear here as artists publish to the gallery.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Recent Works */}
      <section className="editorial-container py-14" aria-labelledby="recent-works-heading">
        <div className="flex flex-wrap items-baseline justify-between gap-4 mb-8">
          <h2 id="recent-works-heading" className="text-2xl sm:text-3xl font-editorial">
            Recent works
          </h2>
          <Link
            to="/gallery"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--accent)] hover:underline"
          >
            View all paintings
            <ArrowRight size={14} />
          </Link>
        </div>

        {loading && <LoadingState message="Loading recent paintings..." />}

        {!loading && errorMsg && (
          <ErrorState
            title="Could not load paintings"
            message={errorMsg}
            onRetry={loadRecent}
          />
        )}

        {!loading && !errorMsg && artworks.length === 0 && (
          <EmptyState
            title="No paintings have been published yet"
            description="Sign in or create an artist account to upload the first painting to the collection."
            action={
              <Link
                to={isAuthenticated ? '/upload' : '/register'}
                className="inline-flex items-center px-4 py-2 text-sm font-medium rounded-[var(--radius-sm)] bg-[var(--accent)] text-[#FFFEFB] hover:bg-[var(--accent-hover)] transition-quiet"
              >
                {isAuthenticated ? 'Upload first painting' : 'Create artist account'}
              </Link>
            }
          />
        )}

        {!loading && !errorMsg && artworks.length > 0 && (
          <ArtworkGrid artworks={artworks} />
        )}
      </section>

      {/* Compact Category Navigation */}
      <section
        id="categories"
        aria-labelledby="browse-categories-heading"
        className="border-t border-[var(--line)] bg-[var(--surface)]"
      >
        <div className="editorial-container py-12">
          <h2
            id="browse-categories-heading"
            className="text-2xl font-editorial mb-2"
          >
            Browse by medium &amp; style
          </h2>
          <p className="text-sm text-[var(--muted)] mb-6">
            Filter the gallery directly by painting category.
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {ARTWORK_CATEGORIES.map((category) => (
              <Link
                key={category}
                to={`/gallery?category=${encodeURIComponent(category)}`}
                className="px-4 py-3 rounded-[var(--radius-sm)] border border-[var(--line)] bg-[var(--page)] text-sm font-medium text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-quiet flex items-center justify-between"
              >
                <span>{category}</span>
                <ArrowRight size={14} className="text-[var(--muted)]" />
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
