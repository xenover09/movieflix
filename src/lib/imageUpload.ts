/**
 * In-browser image upload helper: reads a picked picture file, shrinks and
 * compresses it on a canvas, and returns a JPEG data URL that can be stored
 * in localStorage (posters/backdrops). No server upload is involved.
 */

export interface CompressOptions {
  /** Maximum width in pixels; height scales proportionally. */
  maxWidth: number;
  /** JPEG quality 0–1. */
  quality?: number;
  /** Reject if the compressed data URL is larger than this many bytes. */
  maxBytes?: number;
}

const DEFAULT_MAX_BYTES = 700_000; // ~0.7 MB per image keeps localStorage healthy

export function compressImageFile(
  file: File,
  { maxWidth, quality = 0.82, maxBytes = DEFAULT_MAX_BYTES }: CompressOptions,
): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Please choose an image file (JPG, PNG, WebP…).'));
      return;
    }
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      try {
        const scale = Math.min(1, maxWidth / img.naturalWidth);
        const width = Math.max(1, Math.round(img.naturalWidth * scale));
        const height = Math.max(1, Math.round(img.naturalHeight * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Could not process that image in this browser.');
        // JPEG has no transparency: paint a dark background first.
        ctx.fillStyle = '#07130b';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);

        let dataUrl = canvas.toDataURL('image/jpeg', quality);
        // If still too big, step quality down before giving up.
        let q = quality;
        while (dataUrl.length > maxBytes && q > 0.45) {
          q -= 0.12;
          dataUrl = canvas.toDataURL('image/jpeg', q);
        }
        if (dataUrl.length > maxBytes) {
          reject(
            new Error(
              'That picture is too large even after compression. Please choose a smaller image.',
            ),
          );
          return;
        }
        resolve(dataUrl);
      } catch (err) {
        reject(err instanceof Error ? err : new Error('Could not process that image.'));
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('That file could not be read as an image.'));
    };
    img.src = objectUrl;
  });
}

/** Approximate stored size of a data URL, for friendly admin feedback. */
export function dataUrlSizeKb(dataUrl: string): number {
  return Math.round((dataUrl.length * 3) / 4 / 1024);
}
