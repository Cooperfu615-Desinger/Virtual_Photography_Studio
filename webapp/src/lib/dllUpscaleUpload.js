import { prepareVideoPng } from './comfyVideoClient.js';

const SUPPORTED_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp', 'image/avif']);
const MAX_FILE_BYTES = 25 * 1024 * 1024;

// Reuse the same PNG and dimension contract as the existing Cloud source upload.
// The temporary object URL is only used locally and is never stored in the task.
export async function prepareUpscaleUpload(file, { preparePng = prepareVideoPng, urls = URL } = {}) {
  if (!file || !SUPPORTED_TYPES.has(file.type)) throw new Error('請選擇 PNG、JPEG、WebP 或 AVIF 圖片');
  if (!file.size || file.size > MAX_FILE_BYTES) throw new Error('圖片檔案需大於 0 且不超過 25 MB');
  const url = urls.createObjectURL(file);
  try {
    const png = await preparePng(url);
    return { ...png, mimeType: 'image/png', name: file.name || '上傳圖片' };
  } catch (error) {
    if (error.message?.startsWith('來源圖片')) throw error;
    throw new Error('無法讀取圖片，請確認檔案格式與內容');
  } finally {
    urls.revokeObjectURL(url);
  }
}
