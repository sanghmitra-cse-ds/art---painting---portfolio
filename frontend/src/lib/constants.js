export const ARTWORK_CATEGORIES = [
  'Oil',
  'Watercolor',
  'Acrylic',
  'Gouache',
  'Pastel',
  'Ink & Wash',
  'Mixed Media',
  'Charcoal & Sketch',
];

export const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'most_liked', label: 'Most liked' },
];

export const IMAGE_UPLOAD_CONSTRAINTS = {
  MAX_SIZE_BYTES: 5 * 1024 * 1024,
  MAX_SIZE_LABEL: '5 MB',
  ACCEPTED_MIME_TYPES: ['image/jpeg', 'image/png', 'image/webp'],
  ACCEPTED_ATTR: 'image/jpeg,image/png,image/webp',
  ACCEPTED_LABEL: 'JPEG, PNG, or WebP',
};

export const FIELD_LIMITS = {
  NAME_MIN: 2,
  NAME_MAX: 80,
  PASSWORD_MIN: 6,
  BIO_MAX: 400,
  TITLE_MAX: 120,
  DESCRIPTION_MAX: 2000,
  MEDIUM_MAX: 80,
  COMMENT_MAX: 500,
};
