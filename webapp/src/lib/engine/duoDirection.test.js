import test from 'node:test';
import assert from 'node:assert/strict';
import { directPair } from './duoDirection.js';

test('initiator and screen side are independent, ownership is temporary', () => {
  const settings = Object.freeze({ lead: 'B', position: 'left', handB: 'wave' });
  const action = { en: '$1 greets $2', owns: ['hand1'] };
  const result = directPair(settings, action);
  assert.equal(result.text, 'Woman 2 greets Woman 1. Woman 1 on the left, Woman 2 on the right.');
  assert.deepEqual(result.paused, ['handB']);
  assert.deepEqual(directPair(settings).paused, []);
  assert.equal(settings.handB, 'wave');
  assert.equal(directPair({position:'right'}, {...action, fixed:true}).text, 'Woman 1 greets Woman 2.');
  assert.equal(directPair({position:'constructor'}).text, '');
});
