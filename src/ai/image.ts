export interface ShrunkImage {
  base64: string;
  blob: Blob;
  previewUrl: string;
  width: number;
  height: number;
}

export function computeResizedDimensions(
  width: number,
  height: number,
  maxSide = 1568,
): { width: number; height: number } {
  const longest = Math.max(width, height);
  if (longest <= maxSide || longest === 0) {
    return { width, height };
  }
  const scale = maxSide / longest;
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const comma = result.indexOf(',');
      resolve(comma >= 0 ? result.slice(comma + 1) : result);
    };
    reader.onerror = () => reject(new Error('Không đọc được ảnh.'));
    reader.readAsDataURL(blob);
  });
}

export async function shrinkImageToJpeg(
  file: File,
  maxSide = 1568,
  quality = 0.85,
): Promise<ShrunkImage> {
  const srcUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Không mở được ảnh này.'));
      el.src = srcUrl;
    });

    const target = computeResizedDimensions(img.width, img.height, maxSide);
    const canvas = document.createElement('canvas');
    canvas.width = target.width;
    canvas.height = target.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Trình duyệt không hỗ trợ xử lý ảnh.');
    }
    ctx.drawImage(img, 0, 0, target.width, target.height);

    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error('Không nén được ảnh JPEG.'))),
        'image/jpeg',
        quality,
      );
    });

    const base64 = await blobToBase64(blob);
    const previewUrl = URL.createObjectURL(blob);

    return {
      base64,
      blob,
      previewUrl,
      width: target.width,
      height: target.height,
    };
  } finally {
    URL.revokeObjectURL(srcUrl);
  }
}
