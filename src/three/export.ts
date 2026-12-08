import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';

export function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.append(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function exportCanvasToPng(
  webglCanvas: HTMLCanvasElement,
  backgroundColor = '#f4f7f2',
): Promise<Blob> {
  const out = document.createElement('canvas');
  out.width = webglCanvas.width;
  out.height = webglCanvas.height;
  const ctx = out.getContext('2d');
  if (!ctx) {
    throw new Error('Không khởi tạo được canvas 2D để xuất PNG.');
  }
  ctx.fillStyle = backgroundColor;
  ctx.fillRect(0, 0, out.width, out.height);
  ctx.drawImage(webglCanvas, 0, 0);

  return new Promise<Blob>((resolve, reject) => {
    out.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('Không xuất được ảnh PNG.'));
    }, 'image/png');
  });
}

export async function exportGroupToGlb(
  group: THREE.Group,
  presentKeys?: ReadonlySet<string>,
): Promise<Blob> {
  const exporter = new GLTFExporter();
  const exportRoot = new THREE.Group();

  group.children.forEach((child) => {
    const key = typeof child.userData.key === 'string' ? child.userData.key : null;
    if (!presentKeys || !key || presentKeys.has(key)) {
      exportRoot.add(child.clone(true));
    }
  });

  return new Promise<Blob>((resolve, reject) => {
    exporter.parse(
      exportRoot,
      (result) => {
        if (result instanceof ArrayBuffer) {
          resolve(new Blob([result], { type: 'model/gltf-binary' }));
        } else {
          const json = JSON.stringify(result);
          resolve(new Blob([json], { type: 'application/json' }));
        }
      },
      (err) => reject(err instanceof Error ? err : new Error(String(err))),
      { binary: true },
    );
  });
}
