import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorState } from '../../components/ui/ErrorState';
import { LoadingState } from '../../components/ui/LoadingState';
import { extractApiError } from '../../lib/api';
import { useAuth } from '../auth/AuthContext';
import { ArtworkFilters } from './ArtworkFilters';
import { ArtworkGrid } from './ArtworkGrid';
import { fetchArtworksRequest } from './artworkService';

export function GalleryPage() {
  const { isAuthenticated } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const search = searchParams.get('search') || '';
  const category = searchParams.get('category') || '';
  const sort = searchParams.get('sort') || 'newest';
  const page = Math.max(1, Number.parseInt(searchParams.get('page') || '1', 10) || 1);

  const [searchInput, setSearchInput] = useState(search);
  const [artworks, setArtworks] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    setSearchInput(search);
  }, [search]);

  const updateParams = useCallback(
    (updates) => {
      const next = new URLSearchParams(searchParams);
      for (const [key, value] of Object.entries(updates)) {
        if (value === '' || value === null || value === undefined) {
          next.delete(key);
        } else {
          next.set(key, String(value));
        }
      }
      setSearchParams(next);
    },
    [searchParams, setSearchParams]
  );

  // Debounce live search typing smoothly
  useEffect(() => {
    const trimmed = searchInput.trim();
    if (trimmed === search) return undefined;
    const timer = setTimeout(() => {
      updateParams({ search: trimmed, page: 1 });
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput, search, updateParams]);

  const loadArtworks = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const data = await fetchArtworksRequest({
        search: search || undefined,
        category: category || undefined,
        sort,
        page,
        limit: 12,
      });
      setArtworks(data.artworks || []);
      setPagination(data.pagination || { total: 0, page: 1, totalPages: 1 });
    } catch (err) {
      const parsed = extractApiError(err, 'Unable to load the gallery.');
      setErrorMsg(parsed.message);
    } finally {
      setLoading(false);
    }
  }, [search, category, sort, page]);

  useEffect(() => {
    loadArtworks();
  }, [loadArtworks]);

  const hasActiveFilters = Boolean(search || category);

  function clearAllFilters() {
    setSearchInput('');
    setSearchParams({});
  }

  return (
    <section className="editorial-container py-10 sm:py-12">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl sm:text-4xl font-editorial">Painting Gallery</h1>
          <p className="text-sm text-[var(--muted)] mt-1">
            {loading
              ? 'Loading collection...'
              : `${pagination.total} ${pagination.total === 1 ? 'painting' : 'paintings'}${
                  category ? ` in ${category}` : ''
                }`}
          </p>
        </div>

        {isAuthenticated && (
          <Link
            to="/upload"
            className="inline-flex items-center px-4 py-2 text-sm font-medium rounded-[var(--radius-sm)] bg-[var(--accent)] text-[#FFFEFB] hover:bg-[var(--accent-hover)] transition-quiet"
          >
            Upload painting
          </Link>
        )}
      </div>

      <ArtworkFilters
        searchInput={searchInput}
        onSearchInputChange={setSearchInput}
        onSearchSubmit={() => updateParams({ search: searchInput.trim(), page: 1 })}
        onClearSearch={() => {
          setSearchInput('');
          updateParams({ search: '', page: 1 });
        }}
        selectedCategory={category}
        onCategoryChange={(nextCategory) =>
          updateParams({ category: nextCategory, page: 1 })
        }
        sort={sort}
        onSortChange={(nextSort) => updateParams({ sort: nextSort, page: 1 })}
      />

      {loading && <LoadingState message="Loading paintings..." />}

      {!loading && errorMsg && (
        <ErrorState
          title="Unable to load gallery"
          message={errorMsg}
          onRetry={loadArtworks}
        />
      )}

      {!loading && !errorMsg && artworks.length === 0 && (
        <EmptyState
          title={
            hasActiveFilters
              ? 'No paintings match your current filters'
              : 'The gallery is awaiting its first painting'
          }
          description={
            hasActiveFilters
              ? 'Try another search keyword or clear the active category filter.'
              : 'Sign in or create an account to upload the first painting.'
          }
          action={
            hasActiveFilters ? (
              <Button variant="secondary" size="sm" onClick={clearAllFilters}>
                Clear filters
              </Button>
            ) : (
              <Link
                to={isAuthenticated ? '/upload' : '/register'}
                className="inline-flex items-center px-4 py-2 text-sm font-medium rounded-[var(--radius-sm)] bg-[var(--accent)] text-[#FFFEFB] hover:bg-[var(--accent-hover)] transition-quiet"
              >
                {isAuthenticated ? 'Upload a painting' : 'Create artist account'}
              </Link>
            )
          }
        />
      )}

      {!loading && !errorMsg && artworks.length > 0 && (
        <>
          <ArtworkGrid artworks={artworks} />

          {pagination.totalPages > 1 && (
            <nav
              aria-label="Gallery pagination"
              className="mt-12 pt-6 border-t border-[var(--line)] flex items-center justify-between gap-4"
            >
              <Button
                variant="secondary"
                size="sm"
                disabled={page <= 1}
                onClick={() => updateParams({ page: page - 1 })}
              >
                Previous
              </Button>
              <span className="text-sm text-[var(--muted)]">
                Page {pagination.page} of {pagination.totalPages}
              </span>
              <Button
                variant="secondary"
                size="sm"
                disabled={page >= pagination.totalPages}
                onClick={() => updateParams({ page: page + 1 })}
              >
                Next
              </Button>
            </nav>
          )}
        </>
      )}
    </section>
  );
}
