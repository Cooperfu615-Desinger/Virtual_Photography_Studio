import test from 'node:test';
import assert from 'node:assert/strict';
import { draftSourceLabel, quotaSessionKey, taskSummary, videoBlocker } from '../components/generationUi.js';

test('task summary separates local waiting, Cloud progress and uncertain work', () => {
  const summary = (...statuses) => taskSummary(statuses.map(status => ({ status })));
  assert.equal(summary('waiting'), '待執行 1 筆');
  assert.equal(summary('succeeded', 'canceled', 'failed', 'partial'), '');
  assert.equal(summary('running', 'waiting', 'queued', 'uncertain', 'waiting'),
    '待執行 2 筆、雲端排隊中 1 筆、生成中 1 筆、待確認 1 筆');
});

test('quota session resets every estimate input and account, but manual refresh retains the same session', () => {
  const values = { modelKey: 'seedream55', resolution: 'custom', aspectRatio: '9:16', customWidth: 2048, customHeight: 3072, referenceCount: 0 };
  const key = quotaSessionKey('a', values);
  assert.notEqual(key, quotaSessionKey('b', values));
  for (const [field, value] of Object.entries({ customWidth: 1024, customHeight: 1024, referenceCount: 1, modelKey: 'krea3', resolution: '1k', aspectRatio: '1:1', loraStrength: 0.8 })) {
    assert.notEqual(key, quotaSessionKey('a', { ...values, [field]: value }), field);
  }
  assert.equal(key, quotaSessionKey('a', { ...values, refreshToken: 1 }));
});

test('draft source label compares exact text in the selected writing version, without reclassifying legacy drafts', () => {
  const inputs = { mode: 'source', workspace: 'Prompt 工作台', sourceId: 'a', version: 'alt',
    rawSources: [{ id: 'a', value: 'original', writingTexts: { alt: 'version' } }],
    previewSources: [{ id: 'a', value: 'original+memo', writingTexts: { alt: 'version+memo' } }] };
  assert.match(draftSourceLabel({ ...inputs, text: 'version' }), /未含附加/);
  assert.match(draftSourceLabel({ ...inputs, text: 'version+memo' }), /預覽，含附加/);
  assert.match(draftSourceLabel({ ...inputs, text: 'earlier+memo' }), /核對全文/);
  assert.match(draftSourceLabel({ ...inputs, mode: 'edited', text: 'version+memo' }), /手動編輯/);
});

test('video submission is blocked by pending work, missing inputs, invalid references and in-flight uploads', () => {
  const ready = { ready: true, source: { src: 'local', width: 512, height: 512 }, draft: { modelKey: 'seedance25', motion: 'turn' } };
  assert.equal(videoBlocker(ready), '');
  assert.match(videoBlocker({ ...ready, pending: {} }), /查詢/);
  assert.match(videoBlocker({ ...ready, source: null }), /來源圖片/);
  assert.match(videoBlocker({ ...ready, draft: { motion: '  ' } }), /動作描述/);
  assert.match(videoBlocker(ready, true), /讀取素材/);
  const draft = { ...ready.draft, referenceVideo: { id: 'v1', width: 512, height: 512, duration: 6 } };
  assert.match(videoBlocker({ ...ready, draft }), /重新上傳/);
  const referenceVideo = { id: 'v1', blob: new Blob() };
  assert.match(videoBlocker({ ...ready, draft, referenceVideo }), /409,600/);
  assert.equal(videoBlocker({ ...ready, draft: { ...draft, modelKey: 'minimaxH3' }, referenceVideo }), '');
});
