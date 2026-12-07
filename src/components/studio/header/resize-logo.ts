import { MAX_LOGO_LENGTH } from "@/lib/site/schema";

const MAX_FILE_BYTES = 5 * 1024 * 1024;
/** Tried in order until the encoded image fits the stored size limit. Twice the largest display size, for sharp screens. */
const ATTEMPTS = [
  { maxWidth: 640, maxHeight: 240, quality: 0.9 },
  { maxWidth: 480, maxHeight: 180, quality: 0.85 },
  { maxWidth: 320, maxHeight: 120, quality: 0.8 },
];

/**
 * Resizes an uploaded logo in the browser and returns it as a WebP data URL (PNG where WebP
 * encoding is unsupported). Throws an Error with a user-facing message if the file can't be used.
 */
export async function resizeLogo(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) throw new Error("Choose an image file: PNG, JPEG, WebP or SVG.");
  if (file.size > MAX_FILE_BYTES) throw new Error("That image is larger than 5 MB. Choose a smaller file.");

  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode().catch(() => { throw new Error("That image couldn't be read. Try a PNG or JPEG."); });
    // SVGs without explicit dimensions report 0; give them a sensible canvas.
    const width = image.naturalWidth || 600;
    const height = image.naturalHeight || 240;

    for (const { maxWidth, maxHeight, quality } of ATTEMPTS) {
      const scale = Math.min(1, maxWidth / width, maxHeight / height);
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(width * scale));
      canvas.height = Math.max(1, Math.round(height * scale));
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Your browser couldn't process the image.");
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL("image/webp", quality);
      if (dataUrl.length <= MAX_LOGO_LENGTH) return dataUrl;
    }
    throw new Error("That image is too detailed to use as a logo. Try a simpler or smaller file.");
  } finally {
    URL.revokeObjectURL(url);
  }
}
