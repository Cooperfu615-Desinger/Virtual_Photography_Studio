import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { summarizeTask } from './dllWorkspaceStorage.js';

// 完整版讀到的任務是摘要，沒有圖片網址；面板不可替完整版畫快速版的成果區。
test('task summaries carry no image source and the full panel never renders them', () => {
  const summary = summarizeTask({ snapshot: {}, images: [{ src: 'data:image/png;base64,AA', mimeType: 'image/png' }] });
  assert.equal(summary.images[0].src, undefined);
  const panel = readFileSync(new URL('../components/DllPicProPanel.jsx', import.meta.url), 'utf8');
  assert.match(panel, /const resultZone = \(!full \|\| resultRegion\) && \(/);
});
