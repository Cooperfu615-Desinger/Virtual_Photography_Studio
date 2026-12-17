const test = require('node:test');
const assert = require('node:assert/strict');
const d = require('../src/videoDirector');
test('every active video workflow has an explicit profile', () => {
  assert.deepEqual(Object.keys(d.profiles).sort(), Object.keys(require('../src/videoModels.json').models).sort());
  for (const key of Object.keys(d.profiles)) assert.ok(d.profile(key).length > 40);
  assert.throws(() => d.profile('constructor'));
});
