import assert from 'node:assert/strict';
import test from 'node:test';
import { HISTORY_LIMIT, addDraw, current, editDraw, goTo, pinLocks, setLocks, startHistory } from './drawHistory.js';

const numbers = history => history.groups.map(group => group.no);
const drawn = (history, count) => { for (let i = 0; i < count; i += 1) history = addDraw(history, { locks: { n: i }, prompt: 'draw ' + i }); return history; };

test('keeps the last ten groups, each with its own settings and result', () => {
  const history = drawn(startHistory({ n: 'first' }, 'first'), 14);
  assert.equal(history.groups.length, HISTORY_LIMIT);
  assert.deepEqual(numbers(history), [6, 7, 8, 9, 10, 11, 12, 13, 14, 15]);
  const back = goTo(history, 8);
  assert.equal(current(back).prompt, 'draw 6');
  assert.deepEqual(current(back).locks, { n: 6 });
  assert.equal(goTo(history, 99), history);
});

test('drawing while looking at the oldest group keeps that group, so it can be undone', () => {
  const full = drawn(startHistory({}, 'first'), 9), looking = goTo(full, 1);
  const next = addDraw(looking, { locks: {}, prompt: 'big step' });
  assert.equal(next.groups.length, HISTORY_LIMIT);
  assert.equal(current(goTo(next, 1)).prompt, 'first');
  assert.equal(next.groups.at(-1).prompt, 'big step');
});

test('one visit to the editor is one group; the next visit is another', () => {
  const start = startHistory({}, 'first');
  const once = editDraw(editDraw(start, { locks: { a: 1 }, prompt: 'x', edit: 2 }), { locks: { a: 2 }, prompt: 'y', edit: 2 });
  assert.deepEqual(numbers(once), [1, 2]);
  assert.equal(current(once).prompt, 'y');
  assert.deepEqual(numbers(editDraw(once, { locks: { a: 3 }, prompt: 'z', edit: 3 })), [1, 2, 3]);
  assert.equal(once.groups[0].prompt, 'first');
});

test('pinning keeps the result and remembers what was open; an edit forgets it', () => {
  const start = startHistory({ a: 'random', b: '', c: 'x' }, 'first');
  const pinned = pinLocks(start, { a: 'one', b: 'two', c: 'y' });
  assert.equal(current(pinned).prompt, 'first');
  assert.equal(pinned.groups.length, 1);
  assert.deepEqual(pinned.origins, { a: 'random', b: '' });
  assert.deepEqual(editDraw(pinned, { locks: { a: 'three', b: 'two', c: 'y' }, prompt: 'next' }).origins, { b: '' });
});

test('settings outside the draw follow the person between groups', () => {
  const history = setLocks(drawn(startHistory({ mj: 1, look: 'old' }, 'first'), 1), { mj: 9, look: 'new' });
  assert.deepEqual(current(goTo(history, 1, (locks, now) => ({ ...locks, mj: now.mj }))).locks, { mj: 9, look: 'old' });
  assert.equal(goTo(history, 1).moves, 1);
});
