export interface CompressedImageResult {
  dataUrl: string;
  base64: string;
  mimeType: 'image/jpeg';
  sizeBytes: number;
  sizeKb: number;
  width: number;
  height: number;
}

const MAX_WIDTH = 1024;
const INITIAL_QUALITY = 0.7;
const MAX_BYTES = 250 * 1024;

function dataUrlByteSize(dataUrl: string): number {
  const base64 = dataUrl.split(',')[1] || '';
  const padding = (base64.match(/=+$/) || [''])[0].length;
  return Math.floor((base64.length * 3) / 4) - padding;
}

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Could not read the selected image file.'));
    };
    img.src = objectUrl;
  });
}

export async function compressFoodLabelImage(file: File): Promise<CompressedImageResult> {
  const img = await loadImage(file);

  let targetWidth = img.naturalWidth || img.width;
  let targetHeight = img.naturalHeight || img.height;

  if (targetWidth > MAX_WIDTH) {
    const ratio = MAX_WIDTH / targetWidth;
    targetWidth = MAX_WIDTH;
    targetHeight = Math.max(1, Math.round(targetHeight * ratio));
  }

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Browser canvas compression is unavailable.');
  }

  const renderAtScale = (w: number, h: number, quality: number): string => {
    canvas.width = w;
    canvas.height = h;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);
    return canvas.toDataURL('image/jpeg', quality);
  };

  let quality = INITIAL_QUALITY;
  let dataUrl = renderAtScale(targetWidth, targetHeight, quality);
  let sizeBytes = dataUrlByteSize(dataUrl);

  while (sizeBytes > MAX_BYTES && quality > 0.35) {
    quality = Number((quality - 0.1).toFixed(2));
    dataUrl = renderAtScale(targetWidth, targetHeight, quality);
    sizeBytes = dataUrlByteSize(dataUrl);
  }

  if (sizeBytes > MAX_BYTES) {
    targetWidth = Math.round(targetWidth * 0.78);
    targetHeight = Math.max(1, Math.round(targetHeight * 0.78));
    dataUrl = renderAtScale(targetWidth, targetHeight, 0.55);
    sizeBytes = dataUrlByteSize(dataUrl);
  }

  const base64 = dataUrl.split(',')[1] || '';

  return {
    dataUrl,
    base64,
    mimeType: 'image/jpeg',
    sizeBytes,
    sizeKb: Math.max(1, Math.round(sizeBytes / 1024)),
    width: targetWidth,
    height: targetHeight,
  };
}
