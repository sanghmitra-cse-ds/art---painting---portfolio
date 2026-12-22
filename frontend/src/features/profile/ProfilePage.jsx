import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Pencil, Upload } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorState } from '../../components/ui/ErrorState';
import { FormField, inputBaseClass } from '../../components/ui/FormField';
import { LoadingState } from '../../components/ui/LoadingState';
import { extractApiError, formatDate, resolveMediaUrl } from '../../lib/api';
import { FIELD_LIMITS, IMAGE_UPLOAD_CONSTRAINTS } from '../../lib/constants';
import { ArtworkGrid } from '../artworks/ArtworkGrid';
import { useAuth } from '../auth/AuthContext';
import { fetchArtistProfileRequest, updateOwnProfileRequest } from './profileService';

export function ProfilePage() {
  const { id } = useParams();
  const { user, updateUser } = useAuth();

  const [artist, setArtist] = useState(null);
  const [artworks, setArtworks] = useState([]);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [editBio, setEditBio] = useState('');
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [saveSuccess, setSaveSuccess] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const isOwnProfile = Boolean(user && artist && user._id === artist._id);

  const loadProfile = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const data = await fetchArtistProfileRequest(id, { page, limit: 12 });
      setArtist(data.artist);
      setArtworks(data.artworks || []);
      setPagination(
        data.pagination || {
          total: (data.artworks || []).length,
          page: 1,
          totalPages: 1,
        }
      );
      setEditName(data.artist.name || '');
      setEditBio(data.artist.bio || '');
    } catch (err) {
      const parsed = extractApiError(err, 'Unable to load artist profile.');
      setErrorMsg(parsed.message);
    } finally {
      setLoading(false);
    }
  }, [id, page]);

  useEffect(() => {
    setPage(1);
  }, [id]);

  useEffect(() => {
    setEditing(false);
    setSaveSuccess('');
    setSaveError('');
    setAvatarFile(null);
    setAvatarPreview('');
    loadProfile();
  }, [loadProfile]);

  useEffect(() => {
    return () => {
      if (avatarPreview && avatarPreview.startsWith('blob:')) {
        URL.revokeObjectURL(avatarPreview);
      }
    };
  }, [avatarPreview]);

  function handleAvatarChange(e) {
    const file = e.target.files?.[0];
    setSaveError('');
    if (!file) return;

    if (!IMAGE_UPLOAD_CONSTRAINTS.ACCEPTED_MIME_TYPES.includes(file.type)) {
      setSaveError(`Please choose a ${IMAGE_UPLOAD_CONSTRAINTS.ACCEPTED_LABEL} image.`);
      return;
    }
    if (file.size > IMAGE_UPLOAD_CONSTRAINTS.MAX_SIZE_BYTES) {
      setSaveError(`Profile photo must be under ${IMAGE_UPLOAD_CONSTRAINTS.MAX_SIZE_LABEL}.`);
      return;
    }

    if (avatarPreview && avatarPreview.startsWith('blob:')) {
      URL.revokeObjectURL(avatarPreview);
    }
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  }

  async function handleSaveProfile(e) {
    e.preventDefault();
    setSaveError('');
    setSaveSuccess('');

    const nextErrors = {};
    if (editName.trim().length < FIELD_LIMITS.NAME_MIN) {
      nextErrors.name = `Name must be at least ${FIELD_LIMITS.NAME_MIN} characters.`;
    }
    if (editBio.trim().length > FIELD_LIMITS.BIO_MAX) {
      nextErrors.bio = `Bio cannot exceed ${FIELD_LIMITS.BIO_MAX} characters.`;
    }
    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      return;
    }

    setFieldErrors({});
    setSaving(true);
    try {
      const formData = new FormData();
      formData.append('name', editName.trim());
      formData.append('bio', editBio.trim());
      if (avatarFile) {
        formData.append('avatar', avatarFile);
      }

      const updated = await updateOwnProfileRequest(formData);
      setArtist(updated);
      updateUser(updated);
      setArtworks((prev) =>
        prev.map((item) => ({
          ...item,
          artist: {
            ...(item.artist || {}),
            _id: updated._id,
            name: updated.name,
            avatar: updated.avatar,
          },
        }))
      );
      setAvatarFile(null);
      setAvatarPreview('');
      setEditing(false);
      setSaveSuccess('Profile updated.');
    } catch (err) {
      const parsed = extractApiError(err, 'Unable to update profile.');
      setSaveError(parsed.message);
      setFieldErrors(parsed.fieldErrors);
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="editorial-container py-12">
        <LoadingState message="Loading artist portfolio..." />
      </div>
    );
  }

  if (errorMsg || !artist) {
    return (
      <div className="editorial-container py-12">
        <ErrorState
          title="Artist profile unavailable"
          message={errorMsg || 'This artist profile could not be found.'}
          onRetry={loadProfile}
        />
      </div>
    );
  }

  const resolvedAvatar = avatarPreview || resolveMediaUrl(artist.avatar);

  return (
    <div className="editorial-container py-10 sm:py-12">
      {/* Artist Header */}
      <section className="border-b border-[var(--line)] pb-8 mb-10">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6">
          <div className="flex items-start gap-5">
            {resolvedAvatar ? (
              <img
                src={resolvedAvatar}
                alt={artist.name}
                className="h-20 w-20 rounded-full object-cover border border-[var(--line)] shrink-0 bg-[var(--surface)]"
              />
            ) : (
              <div
                aria-hidden="true"
                className="h-20 w-20 rounded-full bg-[var(--surface-muted)] border border-[var(--line)] flex items-center justify-center font-editorial text-2xl text-[var(--ink)] shrink-0"
              >
                {artist.name.charAt(0).toUpperCase()}
              </div>
            )}

            <div>
              <h1 className="text-3xl sm:text-4xl font-editorial">{artist.name}</h1>
              <p className="text-xs text-[var(--muted)] mt-1">
                Joined {formatDate(artist.createdAt)} · {pagination.total}{' '}
                {pagination.total === 1 ? 'painting' : 'paintings'}
              </p>
              {artist.bio ? (
                <p className="text-sm text-[var(--ink)]/90 mt-3 max-w-2xl whitespace-pre-wrap">
                  {artist.bio}
                </p>
              ) : (
                <p className="text-sm text-[var(--muted)] mt-3 italic">
                  No artist biography added yet.
                </p>
              )}
            </div>
          </div>

          {isOwnProfile && (
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setEditing((prev) => !prev);
                  setSaveError('');
                  setSaveSuccess('');
                }}
              >
                <Pencil size={14} />
                {editing ? 'Close editor' : 'Edit profile'}
              </Button>
              <Link
                to="/upload"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-[var(--radius-sm)] bg-[var(--accent)] text-[#FFFEFB] hover:bg-[var(--accent-hover)] transition-quiet"
              >
                <Upload size={14} />
                Upload artwork
              </Link>
            </div>
          )}
        </div>

        {saveSuccess && (
          <div
            role="status"
            className="mt-5 rounded-[var(--radius-sm)] border border-[var(--success)]/30 bg-[var(--success-soft)] px-4 py-2.5 text-sm text-[var(--ink)]"
          >
            {saveSuccess}
          </div>
        )}

        {isOwnProfile && editing && (
          <form
            onSubmit={handleSaveProfile}
            className="mt-6 rounded-[var(--radius-md)] border border-[var(--line)] bg-[var(--surface)] p-5 sm:p-6 max-w-xl flex flex-col gap-4"
            noValidate
          >
            <h2 className="text-xl font-editorial">Edit artist profile</h2>

            {saveError && (
              <div
                role="alert"
                className="rounded-[var(--radius-sm)] border border-[var(--danger)]/30 bg-[var(--danger-soft)] px-4 py-2.5 text-sm text-[var(--ink)]"
              >
                {saveError}
              </div>
            )}

            <FormField
              id="profile-name"
              label="Artist name"
              required
              error={fieldErrors.name}
            >
              <input
                id="profile-name"
                type="text"
                maxLength={FIELD_LIMITS.NAME_MAX}
                className={inputBaseClass}
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
              />
            </FormField>

            <FormField
              id="profile-bio"
              label="Biography"
              hint={`${editBio.length}/${FIELD_LIMITS.BIO_MAX} characters`}
              error={fieldErrors.bio}
            >
              <textarea
                id="profile-bio"
                rows={3}
                maxLength={FIELD_LIMITS.BIO_MAX}
                className={inputBaseClass}
                value={editBio}
                onChange={(e) => setEditBio(e.target.value)}
                placeholder="Tell visitors about your medium, themes, and studio practice..."
              />
            </FormField>

            <FormField
              id="profile-avatar"
              label="Profile photo"
              hint={`${IMAGE_UPLOAD_CONSTRAINTS.ACCEPTED_LABEL}, up to ${IMAGE_UPLOAD_CONSTRAINTS.MAX_SIZE_LABEL}`}
            >
              <input
                id="profile-avatar"
                type="file"
                accept={IMAGE_UPLOAD_CONSTRAINTS.ACCEPTED_ATTR}
                onChange={handleAvatarChange}
                className="block w-full text-sm text-[var(--muted)] file:mr-4 file:py-1.5 file:px-3 file:rounded-[var(--radius-sm)] file:border file:border-[var(--line)] file:bg-[var(--page)] file:text-sm file:text-[var(--ink)] file:cursor-pointer"
              />
            </FormField>

            <div className="flex items-center gap-3 pt-1">
              <Button type="submit" size="sm" disabled={saving}>
                {saving ? 'Saving...' : 'Save changes'}
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setEditing(false);
                  setEditName(artist.name || '');
                  setEditBio(artist.bio || '');
                  setAvatarFile(null);
                  setAvatarPreview('');
                  setFieldErrors({});
                }}
              >
                Cancel
              </Button>
            </div>
          </form>
        )}
      </section>

      {/* Artist Artworks */}
      <section aria-labelledby="portfolio-works-heading">
        <h2 id="portfolio-works-heading" className="text-2xl font-editorial mb-6">
          Portfolio works
        </h2>

        {artworks.length === 0 ? (
          <EmptyState
            title={
              isOwnProfile
                ? 'Your portfolio is waiting for its first painting'
                : 'No paintings published yet'
            }
            description={
              isOwnProfile
                ? 'Upload a painting image with its title, medium, and notes to display it here.'
                : 'This artist has not published any paintings yet.'
            }
            action={
              isOwnProfile ? (
                <Link
                  to="/upload"
                  className="inline-flex items-center justify-center px-4 py-2 text-sm font-medium rounded-[var(--radius-sm)] bg-[var(--accent)] text-[#FFFEFB] hover:bg-[var(--accent-hover)] transition-quiet"
                >
                  Upload your first painting
                </Link>
              ) : null
            }
          />
        ) : (
          <>
            <ArtworkGrid artworks={artworks} />
            {pagination.totalPages > 1 && (
              <nav
                aria-label="Artist portfolio pagination"
                className="mt-10 pt-6 border-t border-[var(--line)] flex items-center justify-between gap-4"
              >
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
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
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </Button>
              </nav>
            )}
          </>
        )}
      </section>
    </div>
  );
}
