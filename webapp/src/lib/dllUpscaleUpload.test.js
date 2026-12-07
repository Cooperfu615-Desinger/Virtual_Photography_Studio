import test from 'node:test';
import assert from 'node:assert/strict';
import { prepareUpscaleUpload } from './dllUpscaleUpload.js';

test('valid uploads are converted locally and the temporary URL is released', async () => {
  const file = { type: 'image/jpeg', size: 100, name: 'portrait.jpg' };
  const revoked = [];
  const urls = { createObjectURL: value => { assert.equal(value, file); return 'blob:upload'; }, revokeObjectURL: url => revoked.push(url) };
  const image = await prepareUpscaleUpload(file, { urls, preparePng: async url => {
    assert.equal(url, 'blob:upload');
    return { src: 'data:image/png;base64,PNG', width: 640, height: 960 };
  } });
  assert.deepEqual(image, { src: 'data:image/png;base64,PNG', width: 640, height: 960, mimeType: 'image/png', name: 'portrait.jpg' });
  assert.deepEqual(revoked, ['blob:upload']);
});

test('unsupported, empty and oversized files are rejected before conversion', async () => {
  let called = false;
  const options = { urls: { createObjectURL: () => { called = true; } } };
  await assert.rejects(prepareUpscaleUpload({ type: 'image/gif', size: 1 }, options), /PNG、JPEG、WebP 或 AVIF/);
  await assert.rejects(prepareUpscaleUpload({ type: 'image/png', size: 0 }, options), /25 MB/);
  await assert.rejects(prepareUpscaleUpload({ type: 'image/png', size: 25 * 1024 * 1024 + 1 }, options), /25 MB/);
  assert.equal(called, false);
});

test('conversion errors remain actionable and release the temporary URL', async () => {
  const revoked = [];
  const urls = { createObjectURL: () => 'blob:bad', revokeObjectURL: url => revoked.push(url) };
  const file = { type: 'image/webp', size: 1 };
  await assert.rejects(prepareUpscaleUpload(file, { urls, preparePng: async () => { throw new Error('來源圖片轉換後超過 8 MB，請改用較小圖片'); } }), /超過 8 MB/);
  await assert.rejects(prepareUpscaleUpload(file, { urls, preparePng: async () => { throw new Error('decoder error'); } }), /無法讀取圖片/);
  assert.deepEqual(revoked, ['blob:bad', 'blob:bad']);
});

test('upload conversion applies the existing source dimensions and PNG size limits before enqueue', async () => {
  const previous = { fetch: globalThis.fetch, createImageBitmap: globalThis.createImageBitmap, document: globalThis.document };
  const urls = { createObjectURL: () => 'blob:photo', revokeObjectURL: () => {} };
  const file = { type: 'image/jpeg', size: 100, name: 'photo.jpg' };
  let width = 640, height = 960, png = 'data:image/png;base64,PNG', closed = 0;
  globalThis.fetch = async () => ({ ok: true, blob: async () => new Blob(['photo'], { type: 'image/jpeg' }) });
  globalThis.createImageBitmap = async () => ({ width, height, close: () => { closed++; } });
  globalThis.document = { createElement: () => ({ getContext: () => ({ drawImage: () => {} }), toDataURL: () => png }) };
  try {
    const image = await prepareUpscaleUpload(file, { urls });
    assert.equal(image.width, 640); assert.equal(image.height, 960);
    width = 255;
    await assert.rejects(prepareUpscaleUpload(file, { urls }), /至少 256×256/);
    width = 640; height = 2560;
    await assert.rejects(prepareUpscaleUpload(file, { urls }), /比例介於 2:5 與 5:2/);
    height = 960; png = 'x'.repeat(Math.ceil(8 * 1024 * 1024 * 4 / 3 + 101));
    await assert.rejects(prepareUpscaleUpload(file, { urls }), /轉換後超過 8 MB/);
    assert.equal(closed, 4);
  } finally {
    for (const [name, value] of Object.entries(previous)) {
      if (value === undefined) delete globalThis[name]; else globalThis[name] = value;
    }
  }
});
