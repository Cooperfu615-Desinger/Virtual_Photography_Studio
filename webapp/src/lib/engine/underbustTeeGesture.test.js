import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createEmptyLocks, createSeededRandom, generatePrompts, getLockControls, normalizeLocks } from '../engine.js';
import { buildMarkdownExport, buildRestoreLocks, deserializeFavoritePrompt, parseExportedMarkdownPrompt, serializeFavoritePrompt } from '../../features/saved-cards/cardCodec.js';
import { createSavedCardsArchive, parseSavedCardsArchive } from '../../features/saved-cards/savedCardArchive.js';
import { withGrokImagineForSave } from '../grokImagineResult.js';
import { buildPage1GenerationPromptCards } from '../page1PromptOutputs.js';
import { getReferencePersonPreview } from '../referencePersonPreview.js';
import { seatFixture } from './indoorSeatFixtures.js';

const controls = getLockControls();
const option = (key, label) => controls.find(control => control.key === key).options.find(item => item.zh === label).id;
const gestureId = 'gesture-legacy-lift-top-underbust';
const topId = option('topId', '一字領上衣');
const medium = '中景鏡頭 (Medium Shot)';
const sentence = 'She lifts the front hem of her short-sleeved T-shirt with both hands, revealing the lower edge of her bust.';
const run = (overrides = {}, frame = medium) => seatFixture('室內：日本學校教室', '單腳重心', option('framingId', frame), {
  topId, topColorId: 'black', topFitId: 'tight', topStylingId: 'hem-overlap',
  pantsId: option('pantsId', '真理褲'), bottomRiseId: 'ultra-low-rise', gestureId, ...overrides,
});
const main = cards => cards.filter(card => !['chest-up-portrait', 'full-body-character'].includes(card.id));
const fromWardrobe = { underbustTopId: 'wardrobe', underbustTopColorId: 'red' };
const restore = prompt => {
  const saved = withGrokImagineForSave({ ...prompt, source: 'page1' });
  const { selection } = parseExportedMarkdownPrompt(buildMarkdownExport(saved), controls);
  return normalizeLocks(buildRestoreLocks(selection, controls), controls);
};

test('only the fitted short sleeve omits the lower-edge qualifier, independent of color', () => {
  for (const color of ['black', 'white']) {
    const { cards } = run({ underbustTopId: option('topId', '短袖上衣'), underbustTopColorId: color });
    for (const { id, value } of main(cards)) {
      assert.ok(value.includes(`She lifts the front hem of her ${color} tight-fitting short-sleeved top with both hands, revealing her bust.`), id);
      assert.doesNotMatch(value, /revealing the lower edge|off-shoulder top|short-sleeved T-shirt/i, id);
    }
  }
});

test('manual tops use one colored garment, the correct grip, and the existing crop boundaries', () => {
  for (const [underbustTopId, name, grip] of [
    ['tee', 'short-sleeved T-shirt', 'front hem of her'],
    [option('topId', '短袖上衣'), 'tight-fitting short-sleeved top', 'front hem of her'],
    [option('topId', '坦克背心'), 'tank top', 'front hem of her'],
    [option('topId', '蕾絲胸罩'), 'lace bra', 'bottom band of her'],
    [option('topId', '比基尼上身'), 'triangle bikini top', 'lower edge of each cup of her'],
  ]) {
    for (const frame of [medium, '頭部主導近景']) {
      const { prompt, cards } = run({ underbustTopId, underbustTopColorId: 'white' }, frame);
      assert.equal(prompt.selection.underbustTopColorId, 'white');
      for (const { id, value } of cards) {
        const label = [name, frame, id].join(' / ');
        if (id === 'full-body-character') {
          assert.match(value, /black off-shoulder top/i, label);
          assert.ok(!value.includes(name), label);
          continue;
        }
        assert.equal(value.split(name).length, 2, label);
        assert.ok(value.includes('white ' + name), label);
        assert.doesNotMatch(value, /off-shoulder top|top length meets|hem draping naturally|fabric tension across the torso/i, label);
        const showsHands = id === 'grok-imagine' || (frame === medium && id !== 'chest-up-portrait');
        assert.equal(value.includes(grip + ' white ' + name), showsHands, label);
        const ending = name.startsWith('tight-fitting') ? 'revealing her bust.' : 'revealing the lower edge of her bust.';
        assert.equal(value.includes(ending), showsHands, label);
      }
    }
  }
});

test('wardrobe mode uses the selected top, color, pattern and fit while pausing incompatible waist styling', () => {
  for (const topStylingId of ['tucked', 'half-tucked', 'hem-overlap']) {
    const locks = { ...fromWardrobe, topId: option('topId', '坦克背心'), topColorId: 'white',
      topPatternId: option('topPatternId', '粗橫條紋'), topStylingId };
    const { prompt, cards } = run(locks);
    assert.equal(prompt.selection.topStylingId, topStylingId);
    for (const { id, value } of main(cards)) {
      assert.ok(value.includes('She lifts the front hem of her top with both hands, revealing the lower edge of her bust.'), id);
      assert.equal(value.toLowerCase().split('tank top').length, 2, id);
      assert.doesNotMatch(value, /short-sleeved T-shirt|red tank top|tucked into|tucked neatly|hem draping naturally|top length meets|top hem (?:tucks|overlaps)/i, id);
      if (id !== 'ai') {
        assert.match(value, /white tank top/i, id);
        assert.match(value, /tight body-skimming upper-body fit/i, id);
        assert.match(value, /bold horizontal stripe pattern/i, id);
      }
    }
    const reference = entries => entries.find(card => card.id === 'full-body-character').value;
    assert.equal(reference(cards), reference(run({ ...locks, gestureId: 'none' }).cards));
  }
});

test('wardrobe mode takes the grip from the garment without applying the fitted option wording', () => {
  for (const [label, grip] of [
    ['短袖上衣', 'front hem of her top'],
    ['蕾絲胸罩', 'bottom band'],
    ['運動型內衣', 'bottom band'],
    ['比基尼上身', 'lower edge of each cup'],
    ['小三角細繩比基尼上身', 'lower edge of each cup'],
  ]) {
    const { cards } = run({ ...fromWardrobe, topId: option('topId', label) });
    for (const { id, value } of main(cards)) {
      assert.ok(value.includes(grip), label + ' / ' + id);
      assert.ok(value.includes('revealing the lower edge of her bust.'), id);
      assert.doesNotMatch(value, /short-sleeved T-shirt|revealing her bust\./i, id);
    }
  }
});

test('an absent or non-liftable wardrobe top pauses the gesture without substituting a T-shirt', () => {
  for (const label of ['全無', 'X形胸貼', '創可貼造型胸貼', '高領連身上衣']) {
    const locks = { ...fromWardrobe, topId: option('topId', label) };
    const { prompt, cards } = run(locks);
    assert.deepEqual(cards, run({ ...locks, gestureId: 'none' }).cards, label);
    const restored = restore(prompt);
    assert.equal(restored.underbustTopId, 'wardrobe', label);
    assert.equal(restored.topId, locks.topId, label);
    assert.equal(restored.gestureId, gestureId, label);
  }
});

test('an unlocked C top is resolved once and determines whether the gesture is available', () => {
  const { locks } = run({ ...fromWardrobe, topId: '' });
  // These seeds exercise an ordinary hem, an unliftable garment and a swimsuit.
  for (const [location, seed] of [
    ['室內：日本學校教室', 'lift-top-0'], ['室內：日本學校教室', 'lift-top-1'], ['戶外：金色海灘與浪線', 'lift-top-1'],
  ]) {
    const generate = (gestureId, topId = '') => {
      const random = createSeededRandom(seed);
      let draws = 0;
      const [prompt] = generatePrompts(1, { ...locks, gestureId, topId, locationId: option('locationId', location) }, [],
        { random: () => { draws++; return random(); } });
      return { prompt, draws };
    };
    const ordinary = generate('none');
    const lifted = generate(gestureId);
    assert.equal(lifted.draws, ordinary.draws);
    assert.equal(lifted.prompt.selection.topId, ordinary.prompt.selection.topId);
    assert.ok(lifted.prompt.selection.topId);
    const fixed = generate(gestureId, lifted.prompt.selection.topId);
    assert.deepEqual(buildPage1GenerationPromptCards(lifted.prompt), buildPage1GenerationPromptCards(fixed.prompt));
  }
});

test('manual and inherited tops survive Saved Cards, ZIP and Markdown with the original wardrobe', async () => {
  const manual = { underbustTopId: option('topId', '蕾絲胸罩'), underbustTopColorId: 'white' };
  for (const locks of [manual, fromWardrobe]) {
    const { prompt, cards } = run(locks);
    const saved = withGrokImagineForSave({ ...prompt, source: 'page1' });
    const [archived] = await parseSavedCardsArchive(await createSavedCardsArchive([saved], 0, 'uint8array'), controls);
    for (const record of [archived, deserializeFavoritePrompt(serializeFavoritePrompt(saved))]) {
      assert.equal(record.grokPrompt, saved.grokPrompt);
      assert.equal(record.selection.underbustTopId, locks.underbustTopId);
      assert.equal(record.selection.underbustTopColorId, saved.selection.underbustTopColorId);
    }
    const restored = restore(prompt);
    assert.equal(restored.underbustTopId, locks.underbustTopId);
    assert.equal(restored.underbustTopColorId, locks.underbustTopColorId);
    assert.deepEqual(run(restored).cards, cards);
    assert.deepEqual(run({ ...restored, gestureId: 'none' }).cards, run({ gestureId: 'none' }).cards);
  }
});

test('the fixed shirt and hand action are one sentence, independent of a selected C-section top', () => {
  for (const currentTop of [topId, option('topId', '全無')]) {
    const { prompt, cards } = run({ topId: currentTop });
    for (const { id, value } of main(cards)) {
      assert.ok(value.includes(sentence), id);
      assert.equal((value.match(/short-sleeved T-shirt/gi) || []).length, 1, id);
      assert.doesNotMatch(value, /off-shoulder top|top length meets|hem overlaps the low-rise waistband|black short-sleeved/i, id);
    }
    assert.equal(prompt.selection.topId, currentTop);
  }
});

test('the close crop has a simple T-shirt with no hidden hand action; the full reference keeps the chosen top', () => {
  const { cards } = run({}, '頭部主導近景');
  for (const { id, value } of cards) {
    if (id === 'grok-imagine') {
      assert.ok(value.includes(sentence), id);
    } else if (id === 'full-body-character') {
      assert.match(value, /off-shoulder top/i, id);
    } else {
      assert.match(value, /short-sleeved T-shirt/i, id);
      assert.doesNotMatch(value, /revealing the lower edge|off-shoulder top|black short-sleeved/i, id);
    }
  }
});

test('switching off the gesture after Markdown restore returns the original selection and output', () => {
  const { prompt } = run();
  const restored = restore(prompt);
  for (const key of ['topId', 'topColorId', 'topFitId', 'topStylingId', 'gestureId']) assert.equal(restored[key], prompt.selection[key], key);
  const ordinary = run({ gestureId: 'none' });
  assert.deepEqual(run({ ...restored, gestureId: 'none' }).cards, ordinary.cards);
  assert.match(ordinary.prompt.grokPrompt, /off-shoulder top/i);
});

test('reference-image prompts use the attached clothing and phone selfies pause the gesture', () => {
  const { prompt } = run();
  for (const { id, value } of main(buildPage1GenerationPromptCards(getReferencePersonPreview(prompt)))) {
    assert.doesNotMatch(value, /short-sleeved T-shirt/i, id);
    assert.match(value, /lifting the front hem of her top/i, id);
  }
  const selfie = run({ propId: 'selfie-natural-right-arm' });
  const phoneOnly = run({ propId: 'selfie-natural-right-arm', gestureId: 'none' });
  assert.deepEqual(selfie.cards, phoneOnly.cards);
});

test('only an explicitly selected complete outfit can take precedence; unlocked wardrobe uses separates', () => {
  const locks = { ...createEmptyLocks(), subjectCount: '1', specifiedActionId: 'specified-standing-one-leg-weight',
    framingId: option('framingId', medium), gestureId };
  for (let i = 0; i < 10; i++) {
    const [prompt] = generatePrompts(1, locks, [], { random: createSeededRandom('nov19-tee-empty-locks-' + i) });
    assert.match(prompt.grokPrompt, /front hem of her short-sleeved T-shirt/, String(i));
    assert.ok(!prompt.structured.Wardrobe.some(item => /套裝-outfit-presets|連身-dresses|特殊穿搭-special-outfits/.test(item.id)), String(i));
    assert.doesNotMatch(prompt.grokPrompt, /fully (?:zipped|buttoned|fastened) (?:up|closed)/i, String(i));
  }
  const dressId = controls.find(c => c.key === 'dressId').options.find(item => item.en && item.zh !== '全無' && item.id !== 'random').id;
  assert.deepEqual(run({ dressId }).cards, run({ dressId, gestureId: 'none' }).cards);
});
