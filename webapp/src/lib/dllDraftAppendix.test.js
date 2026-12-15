import { test } from 'node:test';
import assert from 'node:assert/strict';
import { appendMidjourneyParameterTail } from './engine/midjourneyParameterTail.js';
import { composeDraftAppendix } from './dllDraftAppendix.js';
import { projectDllPrompt } from './dllPromptReview.js';
import { PROMPT_APPENDICES, appendOutputInstruction } from './promptAppendices.js';

test('DLL preserves the template, projection, reference and MJ tail while replacing only a transferred note', () => {
  const original = appendMidjourneyParameterTail('Portrait', { aspectRatio: '9:16' });
  const card = { id: 'ai', value: original };
  const templateId = PROMPT_APPENDICES[0].id;
  const options = { referencePerson: true, customEnabled: true, customText: 'old\n文字' };
  const source = { id: 'ai', value: appendOutputInstruction(card, templateId, options),
    origin: { templateId, referencePerson: true, customLength: options.customText.length } };
  const projected = projectDllPrompt(source, '');
  assert.equal(composeDraftAppendix(projected.text, source.origin).text, source.value);
  const replaced = composeDraftAppendix(projected.text, source.origin, 'new');
  assert.equal(replaced.text, appendOutputInstruction(card, templateId, { ...options, customText: 'new' }));
  const plain = projectDllPrompt(source, '', { omitTemplate: true, descriptionOnly: true });
  assert.equal(composeDraftAppendix(plain.text, source.origin, '').text, 'Portrait');
  assert.equal(composeDraftAppendix(plain.text, source.origin, 'new').text, 'Portrait\n\nnew');
  assert.equal(source.value, projected.text);
});

test('manual text is opaque, blank prompts stay blank and old drafts are unchanged', () => {
  const base = 'Photo\n\nmanual';
  assert.equal(composeDraftAppendix(base).text, base);
  assert.equal(composeDraftAppendix(base, { customLength: 4 }, '中文\nB').text, base + '\n\n中文\nB');
  assert.equal(composeDraftAppendix('', null, 'note').text, '');
  assert.equal(composeDraftAppendix(base, null, '  ').text, base);
});

test('short pasted MJ flags and trailing whitespace survive, including when a note contains flags', () => {
  const flags = ' --ar 9:16 --stylize 100  ';
  const note = 'Do not alter --ar 4:5';
  const draft = composeDraftAppendix('Outdoor portrait' + flags, null, note);
  assert.equal(draft.text, 'Outdoor portrait\n\n' + note + flags);
  const transferred = 'Portrait\n\n' + note;
  assert.equal(composeDraftAppendix(transferred, { customLength: note.length }, 'new').text, 'Portrait\n\nnew');
});
