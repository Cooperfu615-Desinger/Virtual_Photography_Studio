import assert from 'node:assert/strict';
import test from 'node:test';

import * as engine from '../engine.js';
import marks from '../../data/outfitAccessories.json' with { type: 'json' };
import { ACCESSORY_POSES, accessoryAvailable, accessoryBags, accessoryMarkFor, accessoryReason,
  removeMovedAccessories, resolveAccessoryPose } from './accessoryPose.js';
import { getSpecifiedAction, SPECIFIED_ACTION_RANDOM_POOL } from './specifiedActions.js';

const controls = engine.getLockControls();
const options = key => controls.find(control => control.key === key).options;
const base = { ...engine.createEmptyLocks(), subjectCount: '1' };
for (const control of controls) {
  const none = control.options?.find(option => option.zh === '全無');
  if (none) base[control.key] = none.id;
}
base.framingId = options('framingId').find(option => option.zh.startsWith('全身')).id;
const outfits = options('specialOutfitId').filter(option => accessoryMarkFor(option.id));
const STREET = outfits.find(option => option.zh.startsWith('黑色背心豹紋')).id;
const generate = locks => engine.generatePrompts(1, { ...base, specialOutfitId: STREET,
  specifiedActionId: 'specified-standing-natural', ...locks }, [], { random: engine.createSeededRandom('accessory') })[0];
const MAIN = ['zImagePrompt', 'grokPrompt', 'nanoBananaPrompt', 'midjourneyPrompt'];
const actionFor = item => item.families?.includes('sitting') ? 'specified-sitting-natural'
  : item.families?.includes('squatting') ? 'specified-squatting-natural' : 'specified-standing-natural';

test('每個標記片語一字不差出現在該款特殊穿搭原句', () => {
  const byId = new Map(options('specialOutfitId').map(option => [option.id, option]));
  for (const [id, mark] of Object.entries(marks)) {
    const en = byId.get(id)?.en;
    assert.ok(en, id);
    for (const part of [mark.glasses, mark.hat, mark.coat, ...(mark.bags || []).map(bag => bag.en)].filter(Boolean)) {
      assert.ok(en.includes(part), `${id}: ${part}`);
    }
  }
});

test('移走片語:清單中段、under a 帽子與結尾不留殘句', () => {
  assert.equal(removeMovedAccessories('a, red cap, b.', ['red cap']), 'a, b.');
  assert.equal(removeMovedAccessories('long hair under a red cap, tee.', ['red cap']), 'long hair, tee.');
  assert.equal(removeMovedAccessories('tee, black bag.', ['black bag']), 'tee.');
});

test('全部造型與互動:主輸出寫出互動句,移走的配件不重複', () => {
  let checked = 0;
  for (const outfit of outfits) {
    const mark = accessoryMarkFor(outfit.id);
    for (const item of ACCESSORY_POSES.filter(option => accessoryAvailable(option, mark))) {
      const actionId = actionFor(item);
      const action = getSpecifiedAction({ subjectCount: '1', specifiedActionId: actionId });
      for (let bag = 0; bag < Math.max(1, accessoryBags(item, mark).length); bag += 1) {
        const value = `${item.id}:${bag}`;
        const resolved = resolveAccessoryPose(value, outfit.id, action);
        assert.ok(resolved, `${outfit.zh} ${value}`);
        const prompt = generate({ specialOutfitId: outfit.id, specifiedActionId: actionId, accessoryPose: value });
        for (const key of MAIN) {
          assert.ok(prompt[key].includes(resolved.text), `${outfit.zh} ${value} ${key}`);
          const rest = prompt[key].split(resolved.text).join(' ').toLowerCase();
          for (const part of resolved.moved) assert.ok(!rest.includes(part.toLowerCase()), `${outfit.zh} ${value} ${key} 重複 ${part}`);
          assert.doesNotMatch(prompt[key], / under an? ?[,.]|,\s*,/, `${outfit.zh} ${value} ${key}`);
        }
        checked += 1;
      }
    }
  }
  assert.ok(checked > 320, String(checked));
});

test('臉部近景省略姿勢時,穿搭保留原句', () => {
  const framingId = options('framingId').find(option => option.zh.startsWith('臉部特寫')).id;
  const prompt = generate({ framingId, accessoryPose: 'acc-glasses' });
  assert.doesNotMatch(prompt.zImagePrompt, /eyes are uncovered/);
  assert.equal(prompt.zImagePrompt, generate({ framingId }).zImagePrompt);
});

test('全身角色參考圖保留造型原句', () => {
  const full = prompt => prompt.extraPrompts.find(item => item.id === 'full-body-character').text;
  assert.equal(full(generate({ accessoryPose: 'acc-hathold' })), full(generate({})));
});

test('不適用時不改任何輸出:姿勢不合、沒指定動作、已選道具', () => {
  for (const locks of [{}, { specifiedActionId: 'none' }, { propId: options('propId').find(option => option.en).id }]) {
    const accessoryPose = Object.keys(locks).length ? 'acc-hathold' : 'acc-front';
    const without = generate(locks);
    const withValue = generate({ ...locks, accessoryPose });
    for (const key of MAIN) assert.equal(withValue[key], without[key], key);
    assert.equal(withValue.selection.accessoryPose, accessoryPose);
  }
  assert.equal(accessoryReason(ACCESSORY_POSES[0], null), '要搭配指定動作');
});

test('走路可手動選,不進隨機池;手臂子句依用手數改寫', () => {
  assert.ok(!SPECIFIED_ACTION_RANDOM_POOL.some(action => action.id === 'specified-walking'));
  const one = generate({ specifiedActionId: 'specified-walking', accessoryPose: 'acc-carry' });
  assert.match(one.zImagePrompt, /her free arm swinging loosely\. She has one hand carrying/);
  assert.match(generate({ specifiedActionId: 'specified-walking' }).zImagePrompt, /her arms swinging loosely/);
});

test('回眸看鏡頭只開放包甩在肩後,並改寫手臂子句', () => {
  const specifiedActionId = 'specified-standing-front-kick-hand-up';
  const sling = generate({ specifiedActionId, accessoryPose: 'acc-sling' });
  assert.match(sling.zImagePrompt, /her free arm hanging naturally at her side/);
  assert.doesNotMatch(sling.zImagePrompt, /both arms hanging/);
  assert.doesNotMatch(generate({ specifiedActionId, accessoryPose: 'acc-strap' }).zImagePrompt, /holding the strap/);
});

test('隨機記下抽到的項目;舊資料沒有欄位時形狀不變;還原保留選擇', () => {
  const random = generate({ accessoryPose: 'acc-random' });
  assert.match(random.selection.accessoryPose, /^acc-(?!random)/);
  assert.equal('accessoryPose' in generate({}).selection, false);
  assert.equal(engine.normalizeLocks(random.selection).accessoryPose, random.selection.accessoryPose);
  assert.equal(engine.normalizeLocks({ accessoryPose: 'acc-unknown' }).accessoryPose, undefined);
});

test('造型片語移走後不留殘句;沒帽簷、手拿包、帽簷夾墨鏡不給不合理的動作', () => {
  for (const option of outfits) {
    const mark = accessoryMarkFor(option.id);
    const source = options('specialOutfitId').find(item => item.id === option.id).en;
    if (mark.coat) assert.doesNotMatch(removeMovedAccessories(source, [mark.coat]), /, over a |blue palm-tree/, option.zh);
    for (const bag of mark.bags || []) assert.doesNotMatch(removeMovedAccessories(source, [bag.en]), /held at the side/, option.zh);
    for (const item of ACCESSORY_POSES.filter(entry => accessoryAvailable(entry, mark))) {
      const text = resolveAccessoryPose(item.id, option.id, getSpecifiedAction({ subjectCount: '1', specifiedActionId: actionFor(item) }))?.text || '';
      assert.doesNotMatch(text, /(beanie|beret|skullcap)[^,.]* by the brim|brim of her [^,.]*(beanie|beret|skullcap)/, option.zh);
      assert.doesNotMatch(text, /(handle|strap) of her [^,.]*clutch|held at the side/, option.zh);
      if (mark.hatFixed) assert.notEqual(item.id, 'acc-hathold');
    }
  }
});

test('試圖失敗的項目已移除;包甩在肩後只給後背包', () => {
  for (const id of ['acc-elbow', 'acc-coatopen']) assert.ok(!ACCESSORY_POSES.some(item => item.id === id), id);
  const sling = ACCESSORY_POSES.find(item => item.id === 'acc-sling');
  assert.equal(accessoryAvailable(sling, { bags: [{ type: 'hand', en: 'handbag' }] }), false);
  assert.equal(accessoryAvailable(sling, { bags: [{ type: 'shoulder', en: 'shoulder bag' }] }), false);
  assert.equal(accessoryAvailable(sling, { bags: [{ type: 'backpack', en: 'backpack' }] }), true);
});
