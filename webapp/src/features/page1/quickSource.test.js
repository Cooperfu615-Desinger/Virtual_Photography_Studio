import test from 'node:test';
import assert from 'node:assert/strict';
import { quickSourceId } from './page1OutputPresentation.js';

test('quick source follows reading or pins an explicit output, falling back only when missing', () => {
  const sources = ['gpt', 'grok', 'full-body-character'].map(id => ({id}));
  for (const {id} of sources) {
    assert.equal(quickSourceId('follow', id, sources), id);
    assert.equal(quickSourceId('grok', id, sources), 'grok');
  }
  assert.equal(quickSourceId('full-body-character', 'grok', sources.slice(0,2)), 'gpt');
  assert.equal(quickSourceId('follow', undefined, []), '');
});
