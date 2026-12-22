import { useEffect, useState } from 'react';
import { Button } from '../../components/ui/Button';
import { FormField, inputBaseClass } from '../../components/ui/FormField';
import { resolveMediaUrl } from '../../lib/api';
import {
  ARTWORK_CATEGORIES,
  FIELD_LIMITS,
  IMAGE_UPLOAD_CONSTRAINTS,
} from '../../lib/constants';

export function ArtworkForm({
  initialValues = null,
  isEditing = false,
  submitting = false,
  serverError = '',
  serverFieldErrors = {},
  onSubmit,
  onCancel,
}) {
  const [title, setTitle] = useState(initialValues?.title || '');
  const [description, setDescription] = useState(initialValues?.description || '');
  const [category, setCategory] = useState(
    initialValues?.category || ARTWORK_CATEGORIES[0]
  );
  const [medium, setMedium] = useState(initialValues?.medium || '');
  const [tagsText, setTagsText] = useState(
    Array.isArray(initialValues?.tags) ? initialValues.tags.join(', ') : ''
  );
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(
    initialValues?.imageUrl ? resolveMediaUrl(initialValues.imageUrl) : ''
  );
  const [clientErrors, setClientErrors] = useState({});

  useEffect(() => {
    return () => {
      if (previewUrl && previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const errors = { ...serverFieldErrors, ...clientErrors };

  function handleFileChange(e) {
    const file = e.target.files?.[0];
    setClientErrors((prev) => {
      const copy = { ...prev };
      delete copy.image;
      return copy;
    });

    if (!file) return;

    if (!IMAGE_UPLOAD_CONSTRAINTS.ACCEPTED_MIME_TYPES.includes(file.type)) {
      setClientErrors((prev) => ({
        ...prev,
        image: `Unsupported file type. Please choose a ${IMAGE_UPLOAD_CONSTRAINTS.ACCEPTED_LABEL} file.`,
      }));
      return;
    }

    if (file.size > IMAGE_UPLOAD_CONSTRAINTS.MAX_SIZE_BYTES) {
      setClientErrors((prev) => ({
        ...prev,
        image: `Image exceeds the ${IMAGE_UPLOAD_CONSTRAINTS.MAX_SIZE_LABEL} limit.`,
      }));
      return;
    }

    if (previewUrl && previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }

    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  }

  function handleFormSubmit(e) {
    e.preventDefault();
    const nextErrors = {};

    if (!isEditing && !imageFile) {
      nextErrors.image = 'Please select a painting image to upload.';
    }
    if (!title.trim()) {
      nextErrors.title = 'Title is required.';
    } else if (title.trim().length > FIELD_LIMITS.TITLE_MAX) {
      nextErrors.title = `Title cannot exceed ${FIELD_LIMITS.TITLE_MAX} characters.`;
    }
    if (!description.trim()) {
      nextErrors.description = 'Description is required.';
    } else if (description.trim().length > FIELD_LIMITS.DESCRIPTION_MAX) {
      nextErrors.description = `Description cannot exceed ${FIELD_LIMITS.DESCRIPTION_MAX} characters.`;
    }
    if (!ARTWORK_CATEGORIES.includes(category)) {
      nextErrors.category = 'Please choose a valid category.';
    }
    if (medium.trim().length > FIELD_LIMITS.MEDIUM_MAX) {
      nextErrors.medium = `Medium cannot exceed ${FIELD_LIMITS.MEDIUM_MAX} characters.`;
    }

    if (Object.keys(nextErrors).length > 0) {
      setClientErrors(nextErrors);
      return;
    }

    setClientErrors({});
    const formData = new FormData();
    formData.append('title', title.trim());
    formData.append('description', description.trim());
    formData.append('category', category);
    formData.append('medium', medium.trim());
    formData.append('tags', tagsText);
    if (imageFile) {
      formData.append('image', imageFile);
    }

    onSubmit(formData);
  }

  return (
    <form
      onSubmit={handleFormSubmit}
      className="grid grid-cols-1 lg:grid-cols-12 gap-8"
      noValidate
    >
      {/* Left column: image upload & preview */}
      <div className="lg:col-span-5 flex flex-col gap-3">
        <FormField
          id="artwork-image"
          label={isEditing ? 'Painting image (optional replacement)' : 'Painting image'}
          required={!isEditing}
          hint={`Supported formats: ${IMAGE_UPLOAD_CONSTRAINTS.ACCEPTED_LABEL}. Max size: ${IMAGE_UPLOAD_CONSTRAINTS.MAX_SIZE_LABEL}.`}
          error={errors.image}
        >
          <input
            id="artwork-image"
            type="file"
            accept={IMAGE_UPLOAD_CONSTRAINTS.ACCEPTED_ATTR}
            onChange={handleFileChange}
            className="block w-full text-sm text-[var(--muted)] file:mr-4 file:py-2 file:px-3.5 file:rounded-[var(--radius-sm)] file:border file:border-[var(--line)] file:bg-[var(--surface)] file:text-sm file:font-medium file:text-[var(--ink)] hover:file:border-[var(--ink)] file:cursor-pointer"
          />
        </FormField>

        <div className="mt-1 aspect-[4/3] w-full rounded-[var(--radius-md)] border border-[var(--line)] bg-[var(--surface)] p-4 flex items-center justify-center overflow-hidden">
          {previewUrl ? (
            <img
              src={previewUrl}
              alt="Selected painting preview"
              className="max-h-full max-w-full object-contain"
            />
          ) : (
            <p className="text-sm text-[var(--muted)] text-center px-6">
              Select a painting image to preview it here in its natural proportions.
            </p>
          )}
        </div>
      </div>

      {/* Right column: metadata fields */}
      <div className="lg:col-span-7 flex flex-col gap-5 rounded-[var(--radius-md)] border border-[var(--line)] bg-[var(--surface)] p-6 sm:p-8">
        {serverError && (
          <div
            role="alert"
            className="rounded-[var(--radius-sm)] border border-[var(--danger)]/30 bg-[var(--danger-soft)] px-4 py-3 text-sm text-[var(--ink)]"
          >
            {serverError}
          </div>
        )}

        <FormField id="artwork-title" label="Title" required error={errors.title}>
          <input
            id="artwork-title"
            type="text"
            maxLength={FIELD_LIMITS.TITLE_MAX}
            className={inputBaseClass}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Morning Light Over Harbor"
          />
        </FormField>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField
            id="artwork-category"
            label="Category"
            required
            error={errors.category}
          >
            <select
              id="artwork-category"
              className={inputBaseClass}
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {ARTWORK_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </FormField>

          <FormField
            id="artwork-medium"
            label="Medium & surface"
            hint="Optional (e.g. Oil on linen)"
            error={errors.medium}
          >
            <input
              id="artwork-medium"
              type="text"
              maxLength={FIELD_LIMITS.MEDIUM_MAX}
              className={inputBaseClass}
              value={medium}
              onChange={(e) => setMedium(e.target.value)}
              placeholder="Oil on stretched canvas"
            />
          </FormField>
        </div>

        <FormField
          id="artwork-tags"
          label="Tags"
          hint="Optional, comma-separated (e.g. landscape, harbor, morning)"
          error={errors.tags}
        >
          <input
            id="artwork-tags"
            type="text"
            className={inputBaseClass}
            value={tagsText}
            onChange={(e) => setTagsText(e.target.value)}
            placeholder="landscape, study, plein air"
          />
        </FormField>

        <FormField
          id="artwork-description"
          label="Artist notes & description"
          required
          hint={`${description.length}/${FIELD_LIMITS.DESCRIPTION_MAX} characters`}
          error={errors.description}
        >
          <textarea
            id="artwork-description"
            rows={5}
            maxLength={FIELD_LIMITS.DESCRIPTION_MAX}
            className={inputBaseClass}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe the subject, palette, dimensions, or story behind the work..."
          />
        </FormField>

        <div className="flex flex-wrap items-center justify-end gap-3 pt-2 border-t border-[var(--line)]">
          {onCancel && (
            <Button variant="secondary" onClick={onCancel} disabled={submitting}>
              Cancel
            </Button>
          )}
          <Button type="submit" disabled={submitting}>
            {submitting
              ? isEditing
                ? 'Saving changes...'
                : 'Publishing painting...'
              : isEditing
                ? 'Save changes'
                : 'Publish painting'}
          </Button>
        </div>
      </div>
    </form>
  );
}
