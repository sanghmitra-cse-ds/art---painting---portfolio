import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { extractApiError } from '../../lib/api';
import { ArtworkForm } from './ArtworkForm';
import { createArtworkRequest } from './artworkService';

export function UploadArtworkPage() {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');
  const [serverFieldErrors, setServerFieldErrors] = useState({});

  async function handleCreate(formData) {
    setSubmitting(true);
    setServerError('');
    setServerFieldErrors({});
    try {
      const created = await createArtworkRequest(formData);
      navigate(`/artworks/${created._id}`, { replace: true });
    } catch (err) {
      const parsed = extractApiError(err, 'Unable to publish painting.');
      setServerError(parsed.message);
      setServerFieldErrors(parsed.fieldErrors);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="editorial-container py-10 sm:py-12">
      <div className="mb-8">
        <h1 className="text-3xl sm:text-4xl font-editorial mb-2">Upload painting</h1>
        <p className="text-sm text-[var(--muted)]">
          Add a new painting to your portfolio with its category, medium, and artist notes.
        </p>
      </div>

      <ArtworkForm
        submitting={submitting}
        serverError={serverError}
        serverFieldErrors={serverFieldErrors}
        onSubmit={handleCreate}
        onCancel={() => navigate(-1)}
      />
    </section>
  );
}
