import assert from 'node:assert/strict';
import test from 'node:test';
import { createSeededRandom, generatePrompts, getLockControls, normalizeLocks } from '../engine.js';
import { getReferencePersonPreview } from '../referencePersonPreview.js';
import { attachMidjourneySettingsToPrompt, createPromptGenerationLocks } from '../../features/page1/midjourneyParameterState.js';
import { buildAllNoneLocks } from '../../features/page1/page1Selectors.js';
import {
  buildMarkdownExport, deserializeFavoritePrompt, parseExportedMarkdownPrompt,
  parseLocksFromStandardPrompt, serializeFavoritePrompt,
} from '../../features/saved-cards/cardCodec.js';
import { appendMidjourneyParameterTail, buildMidjourneyParameterTail, parseMidjourneyParameterTail } from './midjourneyParameterTail.js';
import { resolveMidjourneyOptions } from './midjourneyAdvanced.js';
import * as contract from './midjourneyParameterContract.js';

const controls = getLockControls();
const advanced = {
  mjVersionId: 'v9', mjAspectRatio: '7:5', mjStylize: 0, mjSeed: 0, mjNo: 'signs, watermarks',
  mjThinking: true, mjTile: 'x', mjExp: 10, mjImageUrls: 'https://example.com/book.png?i=ABC&v=1',
  mjImageWeight: 0, mjStyleRefs: '12345::2 https://example.com/mood.jpg::1', mjStyleWeight: 0,
  mjProfile: 'myProfile 1234', mjSpeed: 'fast', mjRepeat: 3, mjPrivacy: 'stealth',
};
const render = settings => generatePrompts(1, normalizeLocks(settings), [], {
  random: createSeededRandom('page1-seven-bookshop-v1'), writingVersions: true,
})[0];

test('new workspaces use V9 and historical missing or explicit F choices restore as V8', () => {
  assert.equal(contract.getNewMidjourneyParameterSettings().mjVersionId, 'v9');
  assert.equal(normalizeLocks({}).mjVersionId, 'v8-2');
  assert.equal(normalizeLocks({ mjVersionId: 'v8-1' }).mjVersionId, 'v8-1');
  assert.equal(buildMidjourneyParameterTail({ mjVersionId: 'niji-8' }), '--niji 8 --raw --s 25 --c 0 --w 0 --sd');
});

test('canonical parameters, custom ratio and URL prefix round-trip in text and structured cards including zeros', () => {
  const output = appendMidjourneyParameterTail('Bookshop.', advanced);
  assert.ok(output.startsWith(advanced.mjImageUrls + ' Bookshop. --v 9 --ar 7:5 --raw --s 0'));
  const parsed = parseMidjourneyParameterTail(output);
  assert.equal(parsed.content, 'Bookshop.');
  assert.deepEqual(parsed.settings, contract.normalizeMidjourneyParameterSettings(advanced));
  assert.equal(appendMidjourneyParameterTail(output, parsed.settings), output);
  const prompt = render(advanced);
  assert.ok(prompt.midjourneyPrompt.startsWith(advanced.mjImageUrls + ' '));
  assert.equal(getReferencePersonPreview(prompt).midjourneyPrompt.split(advanced.mjImageUrls).length, 2);
  const imported = parseLocksFromStandardPrompt(output, controls).locks;
  const saved = deserializeFavoritePrompt(serializeFavoritePrompt(prompt));
  const markdown = parseExportedMarkdownPrompt(buildMarkdownExport(prompt), controls, 'f-advanced');
  for (const source of [prompt.selection, saved.selection, markdown.selection, imported, buildAllNoneLocks(controls, prompt.selection)]) {
    for (const [key, value] of Object.entries(advanced)) assert.equal(source[key], value, key);
  }
  assert.equal(imported.aspectRatio, 'none');
  assert.deepEqual(createPromptGenerationLocks(normalizeLocks(advanced)), createPromptGenerationLocks(normalizeLocks({})));
  const cleared = attachMidjourneySettingsToPrompt(prompt, { mjVersionId: 'v9' });
  assert.ok(!('mjSeed' in cleared.selection));
  assert.doesNotMatch(cleared.midjourneyPrompt, /https:|--seed|--p /);
});

test('switching models suspends incompatible parameters and keeps draft settings', () => {
  const next = normalizeLocks({ ...advanced, mjVersionId: 'niji-8', mjDraft: true, mjSpeed: 'relax' });
  const niji = buildMidjourneyParameterTail(next);
  assert.match(niji, /^--niji 8 /);
  assert.doesNotMatch(niji, /--v |--thinking|--tile|--exp|--draft|--repeat/);
  assert.match(niji, /--seed 0\b/);
  assert.match(niji, /--relax\b/);
  const again = buildMidjourneyParameterTail({ ...next, mjVersionId: 'v9', mjDraft: false });
  for (const flag of ['--thinking', '--tile x', '--exp 10']) assert.ok(again.includes(flag));
  assert.equal(parseMidjourneyParameterTail(again).matched, true);
  const web = { mjVersionId: 'v8-2', mjDraft: true };
  assert.doesNotMatch(buildMidjourneyParameterTail(web), /--draft/);
  assert.match(buildMidjourneyParameterTail({ ...web, mjTarget: 'web' }), /--draft/);
  const edit = buildMidjourneyParameterTail({ ...advanced, mjEditUrls: 'https://example.com/edit.jpg' });
  assert.match(edit, /^--v 8\.2 .*--edit https:/);
  assert.doesNotMatch(edit, /--thinking|--tile|--draft/);
});

test('validate dependent options, model limits and parameter-like inputs before emission', () => {
  assert.ok(contract.isMidjourneyAspectRatio('1:14'));
  assert.ok(!contract.isMidjourneyAspectRatio('0:1'));
  assert.ok(!contract.isMidjourneyAspectRatio('5:1', 'hd'));
  const invalid = {
    mjImageUrls: 'data:abc', mjImageWeight: 2, mjProfile: '--v 7', mjNo: 'bad --v 7',
    mjStyleRefs: 'invalid --raw', mjStyleWeight: 34, mjSeed: -1, mjRatios: '6:1 1:3',
    mjAspectRatio: '6:1', mjResolution: 'hd', aspectRatio: '4:5',
  };
  assert.ok(resolveMidjourneyOptions(invalid).warnings.length > 0);
  assert.equal(appendMidjourneyParameterTail('Book.', invalid), 'Book. --v 8.2 --ar 4:5 --raw --s 25 --c 0 --w 0 --hd');
  assert.match(appendMidjourneyParameterTail('Book.', { ...advanced, mjImageWeight: '.5' }), /--iw 0\.5 /);
  const tiny = appendMidjourneyParameterTail('Book.', { ...advanced, mjImageWeight: 1e-7 });
  assert.match(tiny, /--iw 0\.0000001 /);
  assert.equal(parseMidjourneyParameterTail(tiny).settings.mjImageWeight, 1e-7);
  const batch = appendMidjourneyParameterTail('Book.', { mjVersionId: 'v9', mjRatios: '1:1 2:3', mjProfile: 'default' });
  assert.match(batch, /--ar \{1:1, ?2:3\}/);
  assert.equal(parseMidjourneyParameterTail(batch).settings.mjRatios, '1:1 2:3');
  assert.equal(parseMidjourneyParameterTail(batch).settings.mjProfile, 'default');
  assert.equal(parseMidjourneyParameterTail(batch + ' --unknown').matched, false);
});

test('MJ exclusions are not imported as visible text for another prompt', () => {
  const mjNo = 'A background storefront sign clearly displays the exact English text "ABC".';
  const text = appendMidjourneyParameterTail('A woman.', { mjVersionId: 'niji-8', mjNo });
  const { locks } = parseLocksFromStandardPrompt(text, controls);
  assert.equal(locks.mjNo, mjNo);
  assert.equal(locks.zImageVisibleTextEnabled, false);
  assert.equal(locks.zImageVisibleTextContent, '');
});

test('Niji 8 suspends image weights above two without changing the value for V9 or V8', () => {
  const niji = normalizeLocks({ ...advanced, mjVersionId: 'niji-8', mjImageWeight: 2.5 });
  const text = appendMidjourneyParameterTail('Book.', niji);
  assert.ok(text.startsWith(advanced.mjImageUrls));
  assert.doesNotMatch(text, /--iw/);
  assert.ok(resolveMidjourneyOptions(niji).warnings.some(s => s.includes('Niji 8')));
  assert.equal(parseMidjourneyParameterTail(text.replace(' --sref', ' --iw 2.5 --sref')).matched, false);
  assert.match(buildMidjourneyParameterTail({ ...niji, mjImageWeight: 2 }), /--iw 2 /);
  for (const mjVersionId of ['v9', 'v8-2', 'v8-1']) {
    assert.match(buildMidjourneyParameterTail({ ...niji, mjVersionId }), /--iw 2\.5 /);
  }
});
