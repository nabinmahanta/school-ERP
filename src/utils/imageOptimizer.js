export const DEFAULT_MAX_DIMENSION = 512;
export const DEFAULT_MAX_BYTES = 100 * 1024;

function loadImageFromFile(file) {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Unable to read the selected image.'));
    };
    img.src = objectUrl;
  });
}

function dataUrlSizeBytes(dataUrl) {
  const base64 = dataUrl.indexOf(',') >= 0 ? dataUrl.split(',')[1] : '';
  return Math.ceil((base64.length * 3) / 4);
}

let webpSupport = null;
export function supportsWebP() {
  if (webpSupport !== null) return webpSupport;
  try {
    const canvas = document.createElement('canvas');
    canvas.width = 1;
    canvas.height = 1;
    webpSupport = canvas.toDataURL('image/webp').startsWith('data:image/webp');
  } catch {
    webpSupport = false;
  }
  return webpSupport;
}

/**
 * Downscales an uploaded image and encodes it to WebP, iteratively lowering the
 * quality until the result fits within `maxBytes` (default 100 KB). Falls back
 * to JPEG on browsers without WebP encoding support.
 *
 * @returns {Promise<{dataUrl:string, mime:string, isWebP:boolean, width:number,
 *   height:number, quality:number, sizeBytes:number}>}
 */
export async function optimizeImageToWebP(file, options = {}) {
  const {
    maxDimension = DEFAULT_MAX_DIMENSION,
    maxBytes = DEFAULT_MAX_BYTES,
    startQuality = 0.92,
    minQuality = 0.55,
    qualityStep = 0.07,
    background = '#ffffff',
  } = options;

  const img = await loadImageFromFile(file);

  const scale = Math.min(1, maxDimension / Math.max(img.naturalWidth, img.naturalHeight));
  const width = Math.max(1, Math.round(img.naturalWidth * scale));
  const height = Math.max(1, Math.round(img.naturalHeight * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(img, 0, 0, width, height);

  const isWebP = supportsWebP();
  const mime = isWebP ? 'image/webp' : 'image/jpeg';

  let quality = startQuality;
  let dataUrl = canvas.toDataURL(mime, quality);
  while (dataUrlSizeBytes(dataUrl) > maxBytes && quality > minQuality) {
    quality = Math.max(minQuality, quality - qualityStep);
    dataUrl = canvas.toDataURL(mime, quality);
  }

  return {
    dataUrl,
    mime,
    isWebP,
    width,
    height,
    quality: Number(quality.toFixed(2)),
    sizeBytes: dataUrlSizeBytes(dataUrl),
  };
}

export function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(1)} KB`;
}
