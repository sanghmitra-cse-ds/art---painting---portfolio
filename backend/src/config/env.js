const PLACEHOLDER_JWT_SECRET = 'replace_with_a_long_random_secret';
const DEV_DEFAULT_CLIENT_URL = 'http://localhost:5173';

function isLocalHostname(hostname) {
  const normalized = hostname.toLowerCase();
  return (
    normalized === 'localhost' ||
    normalized === '127.0.0.1' ||
    normalized === '[::1]' ||
    normalized === '::1'
  );
}

function parseAndValidateOrigin(entry, { isProd, allowLocalOriginInProd }) {
  if (!entry || entry === '*') {
    throw new Error(
      'CLIENT_URL entries must be explicit origins (wildcard "*" is disallowed).'
    );
  }

  if (entry.endsWith('/')) {
    throw new Error(
      `Invalid CLIENT_URL entry "${entry}": origins must not end with a trailing slash.`
    );
  }

  let parsed;
  try {
    parsed = new URL(entry);
  } catch {
    throw new Error(`Invalid CLIENT_URL entry "${entry}": must be a valid URL.`);
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error(
      `Invalid CLIENT_URL entry "${entry}": protocol must be http or https.`
    );
  }

  if (parsed.pathname !== '/' || parsed.search || parsed.hash) {
    throw new Error(
      `Invalid CLIENT_URL entry "${entry}": specify origin only (no path, query, or hash).`
    );
  }

  if (isProd) {
    const localHost = isLocalHostname(parsed.hostname);
    if (localHost && !allowLocalOriginInProd) {
      throw new Error(
        `Invalid production CLIENT_URL "${entry}": localhost origins require ALLOW_LOCAL_ORIGIN_IN_PRODUCTION=true for local production testing.`
      );
    }
    if (!localHost && parsed.protocol !== 'https:') {
      throw new Error(
        `Invalid production CLIENT_URL "${entry}": non-local origins in production must use HTTPS.`
      );
    }
  }

  return parsed.origin;
}

export function getMediaStorageMode() {
  const raw = process.env.MEDIA_STORAGE?.trim().toLowerCase();
  if (raw) return raw;
  return process.env.NODE_ENV === 'production' ? '' : 'local';
}

export function getAllowedOrigins() {
  const isProd = process.env.NODE_ENV === 'production';
  const allowLocalOriginInProd =
    process.env.ALLOW_LOCAL_ORIGIN_IN_PRODUCTION === 'true';

  const raw = process.env.CLIENT_URL?.trim();
  if (!raw) {
    if (isProd) {
      throw new Error('CLIENT_URL is required when NODE_ENV=production.');
    }
    return [DEV_DEFAULT_CLIENT_URL];
  }

  const entries = raw.split(',').map((item) => item.trim());
  if (entries.some((item) => !item)) {
    throw new Error(
      'CLIENT_URL contains an empty entry. Check for extra commas.'
    );
  }

  return entries.map((entry) =>
    parseAndValidateOrigin(entry, { isProd, allowLocalOriginInProd })
  );
}

export function validateEnvironment() {
  const isProd = process.env.NODE_ENV === 'production';
  const storageMode = getMediaStorageMode();

  if (!storageMode) {
    throw new Error(
      'MEDIA_STORAGE is required in production. Set MEDIA_STORAGE=cloudinary (recommended) or MEDIA_STORAGE=local with ALLOW_LOCAL_MEDIA_IN_PRODUCTION=true for persistent disk mounts.'
    );
  }

  if (storageMode !== 'local' && storageMode !== 'cloudinary') {
    throw new Error(
      `Invalid MEDIA_STORAGE="${storageMode}". Supported values are "local" and "cloudinary".`
    );
  }

  if (
    isProd &&
    storageMode === 'local' &&
    process.env.ALLOW_LOCAL_MEDIA_IN_PRODUCTION !== 'true'
  ) {
    throw new Error(
      'MEDIA_STORAGE=local is blocked in production by default because cloud filesystems are ephemeral. Use MEDIA_STORAGE=cloudinary, or set ALLOW_LOCAL_MEDIA_IN_PRODUCTION=true only if a persistent disk volume is mounted.'
    );
  }

  if (storageMode === 'cloudinary') {
    const requiredCloudKeys = [
      'CLOUDINARY_CLOUD_NAME',
      'CLOUDINARY_API_KEY',
      'CLOUDINARY_API_SECRET',
    ];
    const missing = requiredCloudKeys.filter((key) => !process.env[key]?.trim());
    if (missing.length > 0) {
      throw new Error(
        `Cloudinary storage requires environment variables: ${missing.join(', ')}`
      );
    }
  }

  // Validate CLIENT_URL allowlist in all modes (strictly required in production)
  getAllowedOrigins();

  if (isProd) {
    if (!process.env.MONGODB_URI?.trim()) {
      throw new Error('MONGODB_URI is required in production.');
    }

    const secret = process.env.JWT_SECRET?.trim() || '';
    if (!secret || secret === PLACEHOLDER_JWT_SECRET || secret.length < 16) {
      throw new Error(
        'JWT_SECRET must be set to a strong secret (at least 16 characters) in production.'
      );
    }
  }
}
