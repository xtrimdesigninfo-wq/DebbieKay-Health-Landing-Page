const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_IMAGE_BYTES = 2 * 1024 * 1024; // 2MB
const MAX_VIDEO_BYTES = 50 * 1024 * 1024; // 50MB

export function validateImageFile(file: File): string | null {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return 'Please choose a JPG, PNG, or WebP image.';
  }
  if (file.size > 15 * 1024 * 1024) {
    return 'Source image is too large (over 15MB). Please pick a smaller image.';
  }
  return null;
}

export function validateVideoFile(file: File): string | null {
  if (file.type !== 'video/mp4') {
    return 'Only MP4 video files are supported.';
  }
  if (file.size > MAX_VIDEO_BYTES) {
    return 'Video must be 50MB or smaller.';
  }
  return null;
}

/**
 * Compresses and resizes an image client-side (max 1600px width, WebP preferred)
 * so uploaded files are fast for mobile visitors and stay <= 2MB.
 */
export async function compressImageClientSide(
  file: File,
  maxWidth = 1600,
  targetMaxBytes = MAX_IMAGE_BYTES
): Promise<File> {
  const imageBitmap = await createImageBitmap(file);
  const scale = imageBitmap.width > maxWidth ? maxWidth / imageBitmap.width : 1;
  const width = Math.max(1, Math.round(imageBitmap.width * scale));
  const height = Math.max(1, Math.round(imageBitmap.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    imageBitmap.close();
    throw new Error('Could not initialize image compressor.');
  }

  ctx.drawImage(imageBitmap, 0, 0, width, height);
  imageBitmap.close();

  const outputType = file.type === 'image/png' ? 'image/webp' : file.type === 'image/webp' ? 'image/webp' : 'image/jpeg';
  const ext = outputType === 'image/webp' ? 'webp' : 'jpg';

  let quality = 0.85;
  let blob: Blob | null = null;

  while (quality >= 0.45) {
    blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), outputType, quality)
    );
    if (blob && blob.size <= targetMaxBytes) {
      break;
    }
    quality -= 0.1;
  }

  if (!blob || blob.size > targetMaxBytes) {
    throw new Error('Image could not be compressed under 2MB. Please use a smaller image.');
  }

  const baseName = file.name.replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9_-]/g, '-');
  return new File([blob], `${baseName}.${ext}`, { type: outputType });
}
