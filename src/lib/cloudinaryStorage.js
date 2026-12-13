import { optimizeImageToWebP } from '../utils/imageOptimizer.js';
import { uploadImageToR2, uploadDataUrlToR2, isR2Configured } from './r2Storage.js';

const CLOUDINARY_CLOUD_NAME = (import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || '').trim();
const CLOUDINARY_UPLOAD_PRESET = (import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || '').trim();
const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/jpg']);
const MAX_RAW_FILE_BYTES = 10 * 1024 * 1024;
const MAX_PASSPORT_BYTES = 100 * 1024; // Strict 100 KB limit

export function isCloudinaryConfigured() {
  return Boolean(CLOUDINARY_CLOUD_NAME && CLOUDINARY_UPLOAD_PRESET);
}

/**
 * Transforms any Cloudinary image URL to automatically crop around the face
 * at the exact target width & height (aspect ratio) and optimize size/format.
 * Non-Cloudinary URLs (e.g. local data URLs or external links) are returned unchanged.
 */
export function getCloudinaryPhotoUrl(url, { width = 360, height = 480 } = {}) {
  if (!url || typeof url !== 'string') return url;
  if (!url.includes('res.cloudinary.com') || !url.includes('/image/upload/')) {
    return url;
  }

  const marker = '/image/upload/';
  const idx = url.indexOf(marker);
  const prefix = url.slice(0, idx + marker.length);
  let rest = url.slice(idx + marker.length);

  // Strip any existing transformation segment before version (v12345/) or public_id
  const versionMatch = rest.match(/(^|\/)(v\d+\/.*)$/);
  if (versionMatch) {
    rest = versionMatch[2];
  } else if (/^[^/]*[_,][^/]*\//.test(rest)) {
    rest = rest.replace(/^[^/]+\//, '');
  }

  const w = Math.max(80, Math.round(Number(width) || 360));
  const h = Math.max(80, Math.round(Number(height) || 480));
  const transform = `c_fill,g_face,w_${w},h_${h},q_auto:good,f_auto`;
  return `${prefix}${transform}/${rest}`;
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

export async function uploadDataUrlToCloudinary(dataUrl, folder = 'edusphere/students') {
  if (!isCloudinaryConfigured()) {
    return uploadDataUrlToR2(dataUrl, folder);
  }

  const blob = dataUrlToBlob(dataUrl);
  const ext = blob.type === 'image/png' ? 'png' : blob.type === 'image/jpeg' ? 'jpg' : 'webp';
  const safeFolder = String(folder || 'edusphere/students').replace(/^\/+|\/+$/g, '');

  const formData = new FormData();
  formData.append('file', blob, `passport-${Date.now()}.${ext}`);
  formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);
  formData.append('folder', safeFolder);

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${encodeURIComponent(CLOUDINARY_CLOUD_NAME)}/image/upload`,
    { method: 'POST', body: formData }
  );

  if (!res.ok) {
    throw new Error(`Cloudinary upload failed (${res.status})`);
  }

  const result = await res.json();
  if (!result?.secure_url) {
    throw new Error('No secure_url returned from Cloudinary.');
  }

  // Branding assets keep original aspect ratio; student/teacher photos use face-detected 3:4 passport crop
  const storedUrl = safeFolder.includes('branding')
    ? result.secure_url
    : getCloudinaryPhotoUrl(result.secure_url, { width: 360, height: 480 });
  return { url: storedUrl, rawUrl: result.secure_url, storage: 'cloudinary' };
}

export async function uploadBrandingAsset(file, { folder = 'edusphere/branding', maxDimension = 900 } = {}) {
  if (!file || !ALLOWED_IMAGE_TYPES.has(file.type.toLowerCase())) {
    throw new Error('Only JPG, PNG, or WebP images are allowed.');
  }
  if (file.size > MAX_RAW_FILE_BYTES) {
    throw new Error('Image file must be under 10 MB.');
  }

  const { dataUrl, sizeBytes, isWebP } = await optimizeImageToWebP(file, {
    maxDimension,
    maxBytes: 150 * 1024,
    minQuality: 0.45,
  });

  if (!isCloudinaryConfigured()) {
    if (isR2Configured()) {
      return uploadImageToR2(file, { folder, maxDimension, maxBytes: 150 * 1024 });
    }
    return { url: dataUrl, sizeBytes, isWebP, storage: 'local', pendingUpload: false };
  }

  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return { url: dataUrl, sizeBytes, isWebP, storage: 'offline_pending', pendingUpload: true };
  }

  try {
    const { url, storage } = await uploadDataUrlToCloudinary(dataUrl, folder);
    return { url, sizeBytes, isWebP, storage, pendingUpload: false };
  } catch {
    return { url: dataUrl, sizeBytes, isWebP, storage: 'offline_pending', pendingUpload: true };
  }
}

/**
 * Compresses photo to <= 100 KB, uploads to Cloudinary (with R2/offline fallback),
 * and returns a face-centered passport-sized URL.
 */
export async function uploadPassportPhoto(file, { folder = 'edusphere/students', maxDimension = 512 } = {}) {
  if (!file || !ALLOWED_IMAGE_TYPES.has(file.type.toLowerCase())) {
    throw new Error('Only JPG, PNG, or WebP images are allowed.');
  }
  if (file.size > MAX_RAW_FILE_BYTES) {
    throw new Error('Image file must be under 10 MB.');
  }

  const { dataUrl, sizeBytes, isWebP } = await optimizeImageToWebP(file, {
    maxDimension,
    maxBytes: MAX_PASSPORT_BYTES,
    minQuality: 0.35,
  });

  if (!isCloudinaryConfigured()) {
    if (isR2Configured()) {
      return uploadImageToR2(file, { folder, maxDimension, maxBytes: MAX_PASSPORT_BYTES });
    }
    return { url: dataUrl, sizeBytes, isWebP, storage: 'local', pendingUpload: false };
  }

  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return { url: dataUrl, sizeBytes, isWebP, storage: 'offline_pending', pendingUpload: true };
  }

  try {
    const { url, storage } = await uploadDataUrlToCloudinary(dataUrl, folder);
    return { url, sizeBytes, isWebP, storage, pendingUpload: false };
  } catch {
    return { url: dataUrl, sizeBytes, isWebP, storage: 'offline_pending', pendingUpload: true };
  }
}
