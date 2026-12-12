import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PROMPT_APPENDICES, appendOutputInstruction } from '../../lib/promptAppendices.js';
import {
  CLEARED_APPENDIX_FIELDS, readPromptAppendixPreferences, writePromptAppendixPreferences,
} from './promptAppendixPreferences.js';
import { createPromptNotesStore, noteAppendixPatch } from './promptNotes.js';

const key = 'vps.page1.promptNotes';
const original = '  古書店：窗邊逆光\n\nKeep the signs in frame. --s 15  ';

function browser() {
  const data = new Map();
  const localStorage = {
    getItem: name => data.get(name) ?? null,
    setItem: (name, value) => data.set(name, value),
  };
  return Object.assign(new EventTarget(), { localStorage });
}

test('three editable notes retain exact text and the last opened note, independently of appendices', () => {
  const host = browser();
  const store = createPromptNotesStore(host);
  const preferences = { templateId: PROMPT_APPENDICES[0].id, customText: 'existing', customEnabled: true, referenceRequested: true };
  writePromptAppendixPreferences(preferences, host.localStorage);
  assert.deepEqual(store.getSnapshot().notes, ['']);
  store.edit(original);
  store.add();
  store.edit('第二筆');
  store.add();
  store.edit('第三筆');
  store.select(1);
  store.add();
  assert.deepEqual(readPromptAppendixPreferences(host.localStorage), preferences);
  writePromptAppendixPreferences({ ...preferences, ...CLEARED_APPENDIX_FIELDS }, host.localStorage);
  const reopened = createPromptNotesStore(host);
  assert.deepEqual(reopened.getSnapshot(), { notes: [original, '第二筆', '第三筆'], activeIndex: 1, saveFailed: false });
  reopened.edit('');
  assert.deepEqual(reopened.getSnapshot().notes, [original, '', '第三筆']);
});

test('other tabs receive text and new notes without switching editors or overwriting siblings', () => {
  const host = browser();
  const first = createPromptNotesStore(host);
  const second = createPromptNotesStore(host);
  const unsubscribe = first.subscribe(() => {});
  const sync = () => host.dispatchEvent(Object.assign(new Event('storage'), { key, storageArea: host.localStorage }));
  first.edit(original);
  second.add();
  second.edit('other tab');
  first.edit('updated here');
  sync();
  assert.equal(first.getSnapshot().activeIndex, 0);
  assert.deepEqual(first.getSnapshot().notes, ['updated here', 'other tab']);
  unsubscribe();
  second.edit('another update');
  sync();
  assert.deepEqual(first.getSnapshot().notes, ['updated here', 'other tab']);
  assert.deepEqual(createPromptNotesStore(host).getSnapshot().notes, ['updated here', 'another update']);
  const unsubscribeAgain = first.subscribe(() => {});
  assert.deepEqual(first.getSnapshot(), { notes: ['updated here', 'another update'], activeIndex: 0, saveFailed: false });
  unsubscribeAgain();
});

test('invalid records are bounded and failed writes keep the draft available for retry', () => {
  const host = browser();
  host.localStorage.setItem(key, '{');
  assert.deepEqual(createPromptNotesStore(host).getSnapshot().notes, ['']);
  host.localStorage.setItem(key, JSON.stringify({ notes: ['first', null, 'last', 'overflow'], activeIndex: 5 }));
  const store = createPromptNotesStore(host);
  assert.deepEqual(store.getSnapshot(), { notes: ['first', '', 'last'], activeIndex: 0, saveFailed: false });
  const { setItem } = host.localStorage;
  host.localStorage.setItem = () => { throw new Error('quota'); };
  store.edit(original);
  store.select(1);
  assert.equal(store.getSnapshot().saveFailed, true);
  assert.equal(store.getSnapshot().notes[0], original);
  host.localStorage.setItem = setItem;
  store.edit('now saved');
  assert.equal(store.getSnapshot().saveFailed, false);
  assert.deepEqual(createPromptNotesStore(host).getSnapshot().notes, [original, 'now saved', 'last']);
});

test('retrying a draft keeps changes to other notes made in another tab', () => {
  const host = browser();
  const first = createPromptNotesStore(host);
  first.add();
  const second = createPromptNotesStore(host);
  first.select(0);
  const { setItem } = host.localStorage;
  host.localStorage.setItem = () => { throw new Error('quota'); };
  first.edit(original);
  host.localStorage.setItem = setItem;
  second.edit('更新第二筆');
  first.select(1);
  assert.deepEqual(first.getSnapshot(), { notes: [original, '更新第二筆'], activeIndex: 1, saveFailed: false });
  assert.deepEqual(createPromptNotesStore(host).getSnapshot(), first.getSnapshot());
});

test('transfer only replaces custom text after consent, including a collapsed appendix', () => {
  const noPrompt = () => assert.fail('unexpected confirmation');
  assert.equal(noteAppendixPatch(' \n ', 'draft', noPrompt), null);
  assert.equal(noteAppendixPatch(original, 'draft', () => false), null);
  const expected = { customText: original, customEnabled: true };
  assert.deepEqual(noteAppendixPatch(original, '', noPrompt), expected);
  assert.deepEqual(noteAppendixPatch(original, original, noPrompt), expected);
  const patch = noteAppendixPatch(original, 'draft', () => true);
  assert.deepEqual(patch, expected);
  const tail = '--v 9 --ar 3:4 --raw --s 25 --c 0 --w 0 --sd';
  const card = { id: 'ai', value: `Bookshop. ${tail}` };
  const template = PROMPT_APPENDICES[0];
  assert.equal(appendOutputInstruction(card, template.id, patch), `Bookshop.\n\n${template.text}\n\n${original} ${tail}`);
});
