import { optimizeImageToWebP } from '../utils/imageOptimizer.js';
import { getSupabaseSession } from './supabase.js';

const R2_UPLOAD_ENDPOINT = (import.meta.env.VITE_R2_UPLOAD_ENDPOINT || '').replace(/\/+$/, '');
const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/jpg']);
const MAX_RAW_FILE_BYTES = 10 * 1024 * 1024; // 10 MB raw limit before client-side WebP compression

export function isR2Configured() {
  return Boolean(R2_UPLOAD_ENDPOINT && /^https:\/\/.+/i.test(R2_UPLOAD_ENDPOINT));
}

function dataUrlToBlob(dataUrl) {
  const [header, base64] = dataUrl.split(',');
  const mimeMatch = header.match(/data:([^;]+);base64/);
  const mime = mimeMatch ? mimeMatch[1] : 'image/webp';
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mime });
}

/**
 * Uploads an already-optimized dataUrl directly to Cloudflare R2.
 * Used both for immediate uploads and for replaying offline-queued photos.
 */
export async function uploadDataUrlToR2(dataUrl, folder = 'students') {
  if (!isR2Configured()) {
    return { url: dataUrl, storage: 'local' };
  }

  const blob = dataUrlToBlob(dataUrl);
  const ext = blob.type === 'image/png' ? 'png' : blob.type === 'image/jpeg' ? 'jpg' : 'webp';
  const safeFolder = String(folder || 'students').replace(/[^a-z0-9_-]/gi, '') || 'students';
  const formData = new FormData();
  formData.append('file', blob, `${safeFolder}-${Date.now()}.${ext}`);
  formData.append('folder', safeFolder);

  const session = getSupabaseSession();
  const headers = {};
  if (session?.access_token) {
    headers.Authorization = `Bearer ${session.access_token}`;
  }

  const res = await fetch(R2_UPLOAD_ENDPOINT, {
    method: 'POST',
    headers,
    body: formData,
  });

  if (!res.ok) {
    throw new Error(`R2 upload failed (${res.status})`);
  }

  const result = await res.json();
  if (!result?.url || !/^https:\/\/.+/i.test(result.url)) {
    throw new Error('Invalid URL returned from R2 upload endpoint.');
  }

  return { url: result.url, storage: 'r2' };
}

/**
 * Validates, optimizes to WebP, and uploads an image to Cloudflare R2
 * via a secure presigned/worker endpoint (never exposing R2 secret keys).
 * When offline (or on network failure), preserves the optimized WebP locally
 * and marks `pendingUpload: true` so it auto-syncs to R2 when back online.
 */
export async function uploadImageToR2(file, { folder = 'students', maxDimension = 512, maxBytes = 100 * 1024 } = {}) {
  if (!file || !ALLOWED_IMAGE_TYPES.has(file.type.toLowerCase())) {
    throw new Error('Only JPG, PNG, or WebP images are allowed.');
  }
  if (file.size > MAX_RAW_FILE_BYTES) {
    throw new Error('Image file must be under 10 MB.');
  }

  const { dataUrl, sizeBytes, isWebP } = await optimizeImageToWebP(file, {
    maxDimension,
    maxBytes,
  });

  if (!isR2Configured()) {
    return { url: dataUrl, sizeBytes, isWebP, storage: 'local', pendingUpload: false };
  }

  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return { url: dataUrl, sizeBytes, isWebP, storage: 'offline_pending', pendingUpload: true };
  }

  try {
    const { url, storage } = await uploadDataUrlToR2(dataUrl, folder);
    return { url, sizeBytes, isWebP, storage, pendingUpload: false };
  } catch {
    // Graceful offline fallback: keep optimized WebP locally and queue for sync
    return { url: dataUrl, sizeBytes, isWebP, storage: 'offline_pending', pendingUpload: true };
  }
}
