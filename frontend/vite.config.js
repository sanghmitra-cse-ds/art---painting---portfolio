import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

function isLocalOrLoopbackHost(hostname) {
  const host = hostname.toLowerCase();
  return (
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host.startsWith('127.') ||
    host === '::1' ||
    host === '[::1]'
  );
}

function validateProductionApiUrl(rawUrl) {
  const value = (rawUrl || '').trim();
  if (!value) {
    throw new Error(
      'Production build failed: VITE_API_URL is required (for example: https://api.example.com/api).'
    );
  }

  let parsed;
  try {
    parsed = new URL(value);
  } catch {
    throw new Error(
      `Production build failed: VITE_API_URL="${value}" is not a valid URL.`
    );
  }

  if (parsed.username || parsed.password) {
    throw new Error(
      'Production build failed: VITE_API_URL must not contain embedded credentials.'
    );
  }

  if (parsed.search || parsed.hash) {
    throw new Error(
      'Production build failed: VITE_API_URL must not contain query strings or hashes.'
    );
  }

  if (isLocalOrLoopbackHost(parsed.hostname)) {
    throw new Error(
      `Production build failed: VITE_API_URL="${value}" cannot point to localhost or loopback addresses.`
    );
  }

  if (parsed.protocol !== 'https:') {
    throw new Error(
      `Production build failed: VITE_API_URL="${value}" must use HTTPS in production.`
    );
  }

  if (value.endsWith('/') || parsed.pathname !== '/api') {
    throw new Error(
      `Production build failed: VITE_API_URL="${value}" must have the exact "/api" path without a trailing slash (for example: https://api.example.com/api).`
    );
  }
}

export default defineConfig(({ command, mode }) => {
  if (command === 'build' && mode === 'production') {
    const env = loadEnv(mode, process.cwd(), '');
    validateProductionApiUrl(env.VITE_API_URL);
  }

  return {
    plugins: [react(), tailwindcss()],
    server: {
      port: 5173,
    },
  };
});
