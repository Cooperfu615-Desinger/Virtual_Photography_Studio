import test from 'node:test';
import assert from 'node:assert/strict';
import { actions } from './duoActions.js';
import { directPair } from './duoDirection.js';
test('all actions have unique stable keys and bind in either direction', () => {
  assert.equal(new Set(actions.map(a => a.id)).size, 136);
  assert.equal(new Set(actions.map(a => a.group)).size, 8);
  for (const action of actions) for (const lead of ['A','B']) {
    assert.ok(action.zh && action.en);
    assert.doesNotMatch(directPair({lead}, action).text, /\$|undefined/);
  }
});
test('later actions are added after the original 116', () => {
  assert.deepEqual([actions[0].id, actions[115].id, actions[116].id], ['stand', 'pillow', 'menu']);
});
