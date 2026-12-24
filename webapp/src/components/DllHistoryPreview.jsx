import { useEffect, useState } from 'react';
import { dllWorkspaceStorage as storage } from '../lib/dllWorkspaceStorage.js';

// Each missing thumbnail needs its full original, so only a few run together.
const waiting = [];
let running = 0;
function runWaiting() {
  while (running < 3 && waiting.length) {
    running++;
    waiting.shift()().catch(() => {}).finally(() => { running--; runWaiting(); });
  }
}

async function preview(owner, id, index, size) {
  const key = size === 320 ? [owner, id, index] : [owner, id, index, size];
  const cached = await storage.readPreview(key);
  if (cached) return cached;
  const original = (await storage.readTask(owner, id)).images[index];
  const image = new Image();
  image.src = original.src;
  await image.decode();
  const ratio = Math.min(1, size / Math.max(image.naturalWidth, image.naturalHeight));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(image.naturalWidth * ratio));
  canvas.height = Math.max(1, Math.round(image.naturalHeight * ratio));
  canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/webp', 0.78));
  if (!blob) throw new Error('無法建立縮圖');
  await storage.savePreview(key, blob).catch(() => {});
  return blob;
}

export default function DllHistoryPreview({ image, size = 320 }) {
  const { task: { owner, id }, index } = image;
  const key = `${owner}:${id}:${index}:${size}`;
  const [thumbnail, setThumbnail] = useState(null);
  useEffect(() => {
    if (image.src) return;
    let active = true;
    waiting.push(async () => {
      if (!active) return;
      const blob = await preview(owner, id, index, size);
      if (active) setThumbnail({ key, url: URL.createObjectURL(blob) });
    });
    runWaiting();
    return () => { active = false; };
  }, [owner, id, index, size, key, image.src]);
  useEffect(() => () => { if (thumbnail) URL.revokeObjectURL(thumbnail.url); }, [thumbnail]);
  const src = image.src || (thumbnail?.key === key && thumbnail.url);
  return src ? <img src={src} alt={image.label} loading="lazy" /> : <span>{image.label} · 檢視原圖</span>;
}
