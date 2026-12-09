import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PROMPT_APPENDICES } from '../../lib/promptAppendices.js';
import {
  CLEARED_APPENDIX_FIELDS, readPromptAppendixPreferences, writePromptAppendixPreferences,
} from './promptAppendixPreferences.js';

const defaults = { templateId: '', customEnabled: false, customText: '', referenceRequested: false };

function memoryStorage() {
  const entries = new Map();
  return {
    getItem: key => entries.get(key) ?? null,
    setItem: (key, value) => entries.set(key, value),
  };
}

test('appendix preferences reopen with the selected template, independent switches and verbatim note', () => {
  const storage = memoryStorage();
  assert.deepEqual(readPromptAppendixPreferences(storage), defaults);
  const customText = '  留住窗光。\n\nKeep the books in frame.  ';
  for (const { id: templateId } of PROMPT_APPENDICES) {
    for (const customEnabled of [false, true]) {
      const preferences = { templateId, customEnabled, customText, referenceRequested: true };
      writePromptAppendixPreferences(preferences, storage);
      assert.deepEqual(readPromptAppendixPreferences(storage), preferences);
    }
  }
  writePromptAppendixPreferences({ ...readPromptAppendixPreferences(storage), ...CLEARED_APPENDIX_FIELDS }, storage);
  assert.deepEqual(readPromptAppendixPreferences(storage), { ...defaults, referenceRequested: true });
});

test('an absent, malformed or older preference record recovers each supported field independently', () => {
  for (const raw of [null, '{', 'null', '42', '[]', '{"customEnabled":"true","customText":5}']) {
    assert.deepEqual(readPromptAppendixPreferences({ getItem: () => raw }), defaults);
  }
  const raw = JSON.stringify({ templateId: 'retired-template', customText: 'old note', referenceRequested: true });
  assert.deepEqual(readPromptAppendixPreferences({ getItem: () => raw }), {
    ...defaults, customText: 'old note', referenceRequested: true,
  });
});
