import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ErrorState } from '../../components/ui/ErrorState';
import { LoadingState } from '../../components/ui/LoadingState';
import { extractApiError } from '../../lib/api';
import { useAuth } from '../auth/AuthContext';
import { ArtworkForm } from './ArtworkForm';
import { fetchArtworkByIdRequest, updateArtworkRequest } from './artworkService';

export function EditArtworkPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [artwork, setArtwork] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');
  const [serverFieldErrors, setServerFieldErrors] = useState({});

  const loadArtwork = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const data = await fetchArtworkByIdRequest(id);
      setArtwork(data);
    } catch (err) {
      const parsed = extractApiError(err, 'Unable to load painting details.');
      setLoadError(parsed.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadArtwork();
  }, [loadArtwork]);

  async function handleUpdate(formData) {
    setSubmitting(true);
    setServerError('');
    setServerFieldErrors({});
    try {
      const updated = await updateArtworkRequest(id, formData);
      navigate(`/artworks/${updated._id}`, { replace: true });
    } catch (err) {
      const parsed = extractApiError(err, 'Unable to update painting.');
      setServerError(parsed.message);
      setServerFieldErrors(parsed.fieldErrors);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="editorial-container py-12">
        <LoadingState message="Loading painting details..." />
      </div>
    );
  }

  if (loadError || !artwork) {
    return (
      <div className="editorial-container py-12">
        <ErrorState
          title="Cannot edit painting"
          message={loadError || 'Painting not found.'}
          onRetry={loadArtwork}
        />
      </div>
    );
  }

  if (user && artwork.artist?._id && artwork.artist._id !== user._id) {
    return (
      <div className="editorial-container py-12">
        <ErrorState
          title="Permission denied"
          message="You can only edit paintings that you uploaded."
        />
        <div className="mt-4 text-center">
          <Link
            to={`/artworks/${artwork._id}`}
            className="text-sm text-[var(--accent)] hover:underline"
          >
            Return to painting
          </Link>
        </div>
      </div>
    );
  }

  return (
    <section className="editorial-container py-10 sm:py-12">
      <div className="mb-8">
        <h1 className="text-3xl sm:text-4xl font-editorial mb-2">Edit painting</h1>
        <p className="text-sm text-[var(--muted)]">
          Update metadata or replace the image file for &ldquo;{artwork.title}&rdquo;.
        </p>
      </div>

      <ArtworkForm
        initialValues={artwork}
        isEditing
        submitting={submitting}
        serverError={serverError}
        serverFieldErrors={serverFieldErrors}
        onSubmit={handleUpdate}
        onCancel={() => navigate(`/artworks/${artwork._id}`)}
      />
    </section>
  );
}
