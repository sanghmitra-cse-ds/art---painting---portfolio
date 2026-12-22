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

export const FIELD_LIMITS = {
  NAME_MIN: 2,
  NAME_MAX: 80,
  PASSWORD_MIN: 6,
  PASSWORD_MAX: 128,
  BIO_MAX: 400,
  TITLE_MAX: 120,
  DESCRIPTION_MAX: 2000,
  MEDIUM_MAX: 80,
  TAG_MAX: 30,
  TAGS_MAX_COUNT: 10,
  COMMENT_MAX: 500,
};

export const UPLOAD_LIMITS = {
  MAX_FILE_SIZE_BYTES: 5 * 1024 * 1024, // 5 MB
  ALLOWED_MIME_TYPES: new Set(['image/jpeg', 'image/png', 'image/webp']),
};
