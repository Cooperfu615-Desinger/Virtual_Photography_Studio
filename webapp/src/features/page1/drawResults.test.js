import assert from 'node:assert/strict';
import test from 'node:test';
import { createEmptyLocks, generatePrompts, getLockControls } from '../../lib/engine.js';
import { randomizeLockKeys } from '../../lib/page1SectionRandom.js';
import { noteOrigins } from './drawHistory.js';
import { allowAgain, atLocks, drawHint, groupFace, planKeepAll, planPin, planRelease, readDraw, readSections, releaseRows } from './drawResults.js';

const controls = getLockControls([]), empty = createEmptyLocks();
const options = key => controls.find(control => control.key === key).options;
const cards = options('characterProfileId').filter(option => option.specialSubject), special = options('specialSubjectId').filter(option => option.specialSubject);
const contextFor = locks => role => atLocks({ controls, role, duo: locks.subjectCount === '2', defaults: empty,
  dedicated: special.some(option => option.id === locks.specialSubjectId) ? 'special' : cards.some(option => option.id === locks.characterProfileId) ? 'card' : '' }, locks);
const draw = locks => generatePrompts(1, locks, [], { writingVersions: true })[0];
const optionsFor = locks => ({ duo: locks.subjectCount === '2' });
const read = (locks, result) => readSections(contextFor(locks), result, optionsFor(locks));
const rows = (sections, name) => Object.values(sections).flatMap(section => section[name]);
const id = row => row.role + row.id;
const modes = {
  first: empty,
  everything: randomizeLockKeys({ ...empty, captureMode: 'standard' }, controls.map(control => control.key), empty, controls),
  duo: { ...empty, subjectCount: '2' },
  card: { ...empty, characterProfileId: cards[0].id },
};
// The same draws on every run.
function seeded(seed, run) {
  const random = Math.random;
  Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  try { return run(); } finally { Math.random = random; }
}

for (const [mode, start] of Object.entries(modes)) test(mode + ': every drawn entry can be pinned, survives the next draw, and can be released', () => seeded(11, () => {
  let pinnedOnce = 0;
  for (let round = 0; round < 3; round += 1) {
    const result = readDraw(draw(start), controls), before = read(start, result), open = rows(before, 'drawn');
    assert.ok(open.length > 5);
    for (const row of open) {
      const { locks, notice } = planPin(contextFor(start), [row], result, start, optionsFor(start));
      const after = read(locks, result), kept = rows(after, 'pinned').find(other => id(other) === id(row));
      if (!kept) { assert.match(notice, /沒有固定/, id(row)); continue; }
      pinnedOnce += 1;
      assert.equal(kept.item.id, row.item.id, id(row));
      // The card does not move while it is being pinned.
      assert.deepEqual(rows(after, 'shown').map(id), rows(before, 'shown').map(id));
      const next = read(locks, readDraw(draw(locks), controls));
      assert.equal(rows(next, 'pinned').find(other => id(other) === id(row))?.item.id, row.item.id, id(row));
      const freed = releaseRows(contextFor(locks), [kept], noteOrigins({}, start, locks), locks);
      assert.ok(!rows(read(freed, result), 'pinned').some(other => id(other) === id(row)), id(row));
    }
  }
  assert.ok(pinnedOnce > 12);
}));

test('pinning the whole group keeps every entry in the next draw', () => seeded(5, () => {
  for (const start of Object.values(modes)) for (let round = 0; round < 3; round += 1) {
    const prompt = draw(start), result = readDraw(prompt, controls), shown = rows(read(start, result), 'shown').filter(row => row.state !== 'paused');
    const { locks, notice } = planKeepAll(contextFor(start), prompt.selection, result, start, optionsFor(start));
    assert.equal(notice, '這組已全部固定');
    const again = rows(read(locks, readDraw(draw(locks), controls)), 'shown');
    for (const row of shown) assert.equal(again.find(other => id(other) === id(row))?.name, row.name, id(row));
  }
}));

test('a kind of clothing that was refused is said so, and can be drawn again', () => seeded(3, () => {
  const none = options('outerwearId').find(option => option.zh === '全無').id, locks = { ...empty, outerwearId: none };
  const refused = rows(read(locks, readDraw(draw(locks), controls)), 'refused');
  assert.ok(refused.some(row => row.id === 'outerwear'));
  assert.notEqual(allowAgain(contextFor(locks), refused)(locks).outerwearId, none);
}));

test('the hint counts what the next draw will keep', () => {
  const list = count => Array.from({ length: count });
  assert.match(drawHint({ a: { pinned: [], refused: [] } }), /還沒有固定/);
  assert.match(drawHint({ a: { pinned: list(2), refused: [] }, b: { pinned: list(1), refused: [] } }), /固定的 3 項/);
  assert.match(drawHint({ a: { pinned: list(2), refused: list(4) } }), /固定 2 項，不要 4 項/);
});

test('a group is shown by something it really contains', () => seeded(9, () => {
  for (const start of Object.values(modes)) {
    const prompt = draw(start), face = groupFace(prompt, controls), used = JSON.stringify(prompt.structured) + JSON.stringify(prompt.selection);
    assert.ok(face.look);
    for (const item of [face.look, face.scene].filter(Boolean)) assert.ok(used.includes(item.id) || item.id === 'special', item.id);
  }
}));

test('a camera choice this shot cannot use keeps its card', () => seeded(4, () => {
  const byName = (key, zh) => options(key).find(option => option.zh === zh).id;
  const locks = { ...empty, framingId: byName('framingId', '頭部主導近景'), angleId: byName('angleId', '肩部高度鏡頭') };
  const context = role => { const base = contextFor(locks)(role);
    // The editor offers only the angles that fit this framing.
    return { ...base, camera: { groups: base.camera.groups.map(group => ({ ...group, fields: group.fields.filter(field => field.control.key !== 'angleId') })) } }; };
  const sections = readSections(context, readDraw(draw(locks), controls), {});
  const angle = sections.photography.pinned.find(row => row.id === 'angleId');
  assert.equal(angle?.item.id, locks.angleId);
  assert.ok(angle.idle || angle.swapped);
}));

test('letting go of an action says that its gesture went with it', () => seeded(8, () => {
  let told = 0;
  for (let round = 0; round < 12; round += 1) {
    const result = readDraw(draw(modes.everything), controls), gesture = rows(read(modes.everything, result), 'drawn').find(row => row.id === 'gesture');
    if (!gesture) continue;
    const pinned = planPin(contextFor(modes.everything), [gesture], result, modes.everything, {}).locks;
    const before = rows(read(pinned, result), 'pinned'), action = before.find(row => row.id === 'specifiedActionId');
    if (!action || !before.some(row => row.id === 'gesture')) continue;
    const plan = planRelease(contextFor(pinned), [action], noteOrigins({}, modes.everything, pinned), result, pinned, {});
    const kept = rows(read(plan.locks, result), 'pinned').some(row => row.id === 'gesture');
    assert.equal(kept, !plan.notice);
    if (plan.notice) told += 1;
  }
  assert.ok(told > 0);
}));

test('keeping the whole group names a light that does not suit the rest', () => seeded(6, () => {
  const lights = options('lightDirectionId').filter(option => option.id && option.id !== 'random' && option.zh !== '全無');
  let told = 0;
  for (let round = 0; round < 80; round += 1) {
    const start = { ...empty, lightDirectionId: lights[round % lights.length].id }, prompt = draw(start), result = readDraw(prompt, controls);
    const { locks, notice } = planKeepAll(contextFor(start), prompt.selection, result, start, {});
    const kept = locks.lightDirectionId === prompt.selection.lightDirectionId;
    assert.equal(notice.includes('人物受光'), !kept);
    if (!kept) told += 1;
  }
  // Few draws are left with a person light that the place or the shot cannot carry.
  assert.ok(told < 7, String(told));
}));
