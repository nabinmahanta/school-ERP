import {
  isCloudinaryConfigured,
  uploadPassportPhoto,
  uploadBrandingAsset,
  uploadDataUrlToCloudinary,
  getCloudinaryPhotoUrl,
} from '../lib/cloudinaryStorage.js';
import { isR2Configured, uploadDataUrlToR2 } from '../lib/r2Storage.js';

/**
 * Storage abstraction layer:
 * All UI components (forms, Admit Card, ID Card, Birthday Card, Teachers)
 * call only these helpers. Switching storage providers (Cloudinary -> R2 / S3)
 * only requires updating this single file.
 */

export function isCloudStorageConfigured() {
  return isCloudinaryConfigured() || isR2Configured();
}

export async function uploadStudentPhoto(file) {
  return uploadPassportPhoto(file, {
    folder: 'edusphere/students',
    maxDimension: 512,
  });
}

export async function uploadTeacherPhoto(file) {
  return uploadPassportPhoto(file, {
    folder: 'edusphere/teachers',
    maxDimension: 512,
  });
}

export async function uploadSchoolBranding(file, maxDimension = 900) {
  return uploadBrandingAsset(file, {
    folder: 'edusphere/branding',
    maxDimension,
  });
}

export async function uploadQueuedPhotoDataUrl(dataUrl, folder = 'edusphere/students') {
  if (isCloudinaryConfigured()) {
    return uploadDataUrlToCloudinary(dataUrl, folder);
  }
  return uploadDataUrlToR2(dataUrl, folder);
}

/**
 * Returns the photo URL formatted for a target card ratio.
 * If the URL is on Cloudinary, applies automatic face-centered cropping (`g_face`).
 * If the URL is from R2, Supabase, or local storage, returns it as-is.
 */
export function getStudentPhotoUrl(photoUrl, { width = 300, height = 360 } = {}) {
  if (!photoUrl) return '';
  if (photoUrl.includes('res.cloudinary.com')) {
    return getCloudinaryPhotoUrl(photoUrl, { width, height });
  }
  return photoUrl;
}

/**
 * Dynamically loads @imgly/background-removal only when the user clicks
 * "Off-White BG", removes the background in the browser (model cached after first run),
 * composites onto an off-white (#f8f7f3) passport background, and uploads <= 100 KB.
 */
export async function applyOffWhiteBackgroundAndUpload(sourceUrlOrBlob, folder = 'edusphere/students') {
  if (!sourceUrlOrBlob) {
    throw new Error('Please upload or select a photo first.');
  }

  let inputBlob = sourceUrlOrBlob;
  if (typeof sourceUrlOrBlob === 'string') {
    const res = await fetch(sourceUrlOrBlob);
    if (!res.ok) {
      throw new Error('Could not load the current photo for background removal.');
    }
    inputBlob = await res.blob();
  }

  const { removeBackground } = await import('@imgly/background-removal');
  const transparentBlob = await removeBackground(inputBlob);

  // Composite onto soft off-white passport studio background (#f8f7f3)
  const bitmap = await createImageBitmap(transparentBlob);
  const canvas = document.createElement('canvas');
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#f8f7f3';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0);
  if (typeof bitmap.close === 'function') bitmap.close();

  const offWhiteBlob = await new Promise((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('Failed to render off-white background image.'))),
      'image/jpeg',
      0.92
    );
  });

  const processedFile = new File([offWhiteBlob], `passport-offwhite-${Date.now()}.jpg`, {
    type: 'image/jpeg',
  });

  return uploadPassportPhoto(processedFile, {
    folder,
    maxDimension: 512,
  });
}
