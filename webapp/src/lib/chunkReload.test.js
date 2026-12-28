import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { claimAutoReload, isChunkLoadError, reloadLatest } from './chunkReload.js';

test('recognises stale chunk errors from each browser, not ordinary errors', () => {
  for (const message of [
    'Failed to fetch dynamically imported module: https://x/assets/DllPicWorkspace-a.js',
    'error loading dynamically imported module',
    'Importing a module script failed.',
    'Unable to preload CSS for /assets/a.css',
  ]) assert.equal(isChunkLoadError(new TypeError(message)), true, message);
  assert.equal(isChunkLoadError(new TypeError("Cannot read properties of undefined (reading 'map')")), false);
  assert.equal(isChunkLoadError(undefined), false);
});

test('auto reload happens once per window and never without storage', () => {
  const values = new Map();
  const storage = { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
  assert.equal(claimAutoReload(storage, 1_000_000), true);
  assert.equal(claimAutoReload(storage, 1_000_000 + 30_000), false);
  assert.equal(claimAutoReload(storage, 1_000_000 + 121_000), true);
  assert.equal(claimAutoReload({ getItem() { throw new Error('blocked'); } }), false);
});

test('reload refreshes the cached page first and still reloads offline', async () => {
  for (const offline of [false, true]) {
    const calls = [];
    await reloadLatest({
      fetch: async (url, options) => { calls.push([url, options.cache]); if (offline) throw new Error('offline'); },
      location: { href: 'https://x/app/', reload: () => calls.push('reload') },
    });
    assert.deepEqual(calls, [['https://x/app/', 'reload'], 'reload']);
  }
});

test('every lazy workspace stays inside an error boundary', () => {
  const app = readFileSync(new URL('../App.jsx', import.meta.url), 'utf8');
  assert.match(app, /<WorkspaceErrorBoundary key=\{pageMode\}>\s*<Suspense/);
  assert.match(app, /<WorkspaceErrorBoundary hidden=\{pageMode !== 'video'\}>\s*<VideoWorkspace/);
  assert.match(app, /<WorkspaceErrorBoundary>\{library \? <Studio/);
});
