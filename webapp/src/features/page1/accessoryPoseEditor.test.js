import assert from 'node:assert/strict';
import test from 'node:test';

import * as engine from '../../lib/engine.js';
import { accessoryMarkFor } from '../../lib/engine/accessoryPose.js';
import { getSpecifiedAction } from '../../lib/engine/specifiedActions.js';
import { withAccessoryPoses } from './accessoryPoseEditor.js';

const STREET = engine.getLockControls().find(control => control.key === 'specialOutfitId').options.find(option => option.zh.startsWith('黑色背心豹紋')).id;
const model = () => ({ rows: [{ id: 'prop', state: 'off' }, { id: 'gesture', state: 'on' }], bulk: [{ label: 'x', apply: previous => previous }],
  cats: [{ id: 'prop', value: '', items: [{ id: 'lipstick', zh: '口紅' }], pick: id => ({ row: 'prop', apply: previous => ({ ...previous, propId: id }) }) }] });
const run = (locks, action = null) => withAccessoryPoses({ locks: { subjectCount: '1', ...locks }, action }, model(),
  { clearProp: previous => ({ ...previous, propId: 'none' }), addStanding: (previous, id) => ({ ...previous, specifiedActionId: id }) });
const standing = getSpecifiedAction({ subjectCount: '1', specifiedActionId: 'specified-standing-natural' });

test('沒有配件的穿搭不加任何項目', () => {
  assert.ok(accessoryMarkFor(STREET));
  assert.equal(run({ specialOutfitId: 'none' }).cats[0].items.length, 1);
});

test('姿勢不合的項目停用並寫原因;選互動清掉一般道具,選道具清掉互動', () => {
  const built = run({ specialOutfitId: STREET }, standing);
  const cat = built.cats[0];
  assert.equal(cat.items.find(item => item.id === 'acc-lap').reason, '需坐姿');
  const chosen = cat.pick('acc-hathold').apply({ propId: 'lipstick' });
  assert.equal(chosen.accessoryPose, 'acc-hathold');
  assert.equal(chosen.propId, 'none');
  assert.equal('accessoryPose' in cat.pick('lipstick').apply(chosen), false);
});

test('已選互動:道具列顯示它,佔手時手勢暫停;沒動作時先詢問', () => {
  const built = run({ specialOutfitId: STREET, accessoryPose: 'acc-strap', propId: 'none' }, standing);
  assert.equal(built.rows[0].name, '手扶肩帶');
  assert.equal(built.rows[0].accessory.bags.length, 2);
  assert.equal(built.rows[1].state, 'paused');
  assert.equal('accessoryPose' in built.rows[0].remove({ accessoryPose: 'acc-strap' }), false);
  assert.match(run({ specialOutfitId: STREET }).cats[0].pick('acc-strap').ask, /自然站姿/);
});
