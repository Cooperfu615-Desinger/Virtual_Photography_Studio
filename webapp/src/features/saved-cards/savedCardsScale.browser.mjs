// Run with Node and Playwright (or set PLAYWRIGHT_MODULE to its index.mjs).
// All data is synthetic. Each size gets its own transient browser context.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const origin = 'https://scale.example.test';
const browser = await chromium.launch();

async function exercise(size) {
  const { createDurableLibrary, compareRemote, restoreIsolatedRecovery } = await import('/durableLibrary.js');
  const check = (ok, message) => { if (!ok) throw new Error(size + ': ' + message); };
  const json = JSON.stringify;
  const bytes = items => new TextEncoder().encode(json(items)).length;
  const started = performance.now();
  const uid = 'test-account';
  const at = '2026-01-01T12:00:00.000Z';
  // Start just within the old byte budget. The first nine cloud-only rows
  // take the union above it. Bound memory by using shorter rows thereafter.
  const rows = Array.from({ length: size }, (_, index) => ({
    v: 3, i: 'test-' + index, o: 'page1', d: at, s: '收藏 ' + index,
    g: 'Synthetic ' + index + '\n' + 'x'.repeat(index < 156 ? 15000 : 1200),
    extension: { future: [null, false, index, '  合成 📷\n '], nested: { id: index } },
  }));
  const local = rows.slice(0, 147);
  const missing = size === 156 ? local.slice(20, 25) : [];
  const remote = new Map(rows.filter(row => !missing.includes(row))
    .map(row => [row.i, { ...row, cloudUpdatedAt: at }]));
  const expected = [...local, ...rows.slice(local.length).map(row => remote.get(row.i))];
  const totalBytes = bytes(expected);
  check(bytes(local) <= 2_250_000 && totalBytes > 2_250_000, 'invalid size boundary');
  check(remote.size === size - missing.length, 'invalid input');
  const source = {
    'vps.favorites': json(local), 'vps.prompts': null,
    'vps.viewMode': null, 'vps.savedCardsMigration': 'feed-to-favorites-v1',
  };
  for (const [key, value] of Object.entries(source)) if (value !== null) localStorage.setItem(key, value);
  const verifySource = () => {
    for (const [key, value] of Object.entries(source)) check(localStorage.getItem(key) === value, key + ' changed');
  };
  function verifyRows(actual) {
    check(actual.length === expected.length, 'count changed');
    actual.forEach((row, i) => check(json(row) === json(expected[i]), 'payload or order changed at ' + i));
    verifySource();
  }

  const expectedStatus = missing.length ? 'conflict' : 'synced';
  let reads = 0, state, drained;
  const sent = [];
  const open = () => createDurableLibrary({
    onChange(next) {
      state = next;
      if (next.cloudStatus === 'error' || (sent.length && next.pending === missing.length &&
          next.cloudStatus === expectedStatus)) drained?.();
    },
    async loadRemote(account) {
      check(account === uid, 'unexpected account');
      reads++;
      return structuredClone([...remote.values()]);
    },
    async sendRemote(account, op, current) {
      sent.push(op.cardId);
      check(account === uid && op.targetUid === uid && current(), 'stale account');
      check(op.type === 'upsert' && op.cardId === rows[1].i, 'unrelated dispatch');
      check(await compareRemote(op, remote.get(op.cardId)) === 'write', 'missing or invalid remote baseline');
      remote.set(op.cardId, { ...op.payload, cloudUpdatedAt: op.cloudUpdatedAt });
      return { status: 'ack' };
    },
  });
  function verifyState() {
    verifyRows(state.payloads);
    check(state.status === 'ready' && state.uid === uid && !state.unbound && !state.otherPending, 'not ready');
    check(state.cloudStatus === expectedStatus, 'incorrect sync status');
    check(state.pending === missing.length && state.conflicts.length === missing.length, 'unexpected queue');
    for (const row of missing) {
      const conflict = state.conflicts.find(item => item.cardId === row.i);
      check(conflict?.reason === 'legacy-missing' && conflict.remote === null &&
        json(conflict.local) === json(row) && !remote.has(row.i), 'missing legacy card not protected');
    }
  }
  let client = open();
  try {
    const first = await client.start();
    check(first.status === 'ready' && json(first.payloads) === json(local), 'migration changed legacy rows');
    verifySource();
    await client.setAccount(uid);
    verifyState();
    check(!sent.length && reads === 1, 'unexpected initial sync traffic');
    const merged = performance.now();
    const acknowledged = new Promise(resolve => { drained = resolve; });
    const edit = { ...expected[1], g: 'edited ' + expected[1].g };
    expected.splice(1, 1);
    expected.unshift(edit);
    await client.add([edit], state.revision);
    await acknowledged;
    verifyState();
    check(reads === 1 && sent.length === 1 && sent[0] === edit.i, 'edit did not sync incrementally');
    const uploaded = { ...remote.get(edit.i) };
    delete uploaded.cloudUpdatedAt;
    check(json(uploaded) === json(edit), 'edit lost raw fields on upload');
    const edited = performance.now();
    client.close();
    client = open();
    verifyRows((await client.start()).payloads);
    await client.setAccount(uid);
    await client.sync({ retry: true });
    verifyState();
    check(sent.length === 1, 'reopen or retry sent an unrelated operation');
    const reopened = performance.now();
    const blob = await client.backup();
    // Isolated restore verifies SHA-256, all record hashes and database readback.
    const copy = await restoreIsolatedRecovery(blob, 'vps-saved-cards-recovery-test-scale-' + size);
    check(json(copy.source.raw) === json(source), 'backup changed source');
    check(copy.entries.syncOutbox.length === missing.length, 'backup lost pending conflicts');
    verifyRows(copy.entries.cards.map(([, row]) => row).sort((a, b) => a.orderKey - b.orderKey).map(row => row.payload));
    return { size, totalBytes, backupBytes: blob.size, writes: sent.length, protected: missing.length,
      mergeMs: Math.round(merged - started), editMs: Math.round(edited - merged),
      reopenAndRetryMs: Math.round(reopened - edited), recoveryMs: Math.round(performance.now() - reopened) };
  } finally {
    client.close();
  }
}

try {
  for (const size of [156, 500, 1000, 5000]) {
    const errors = [];
    const context = await browser.newContext({ serviceWorkers: 'block' });
    const deadline = setTimeout(() => context.close({ reason: 'Scale timeout at ' + size }), 120_000);
    try {
      await context.route('**/*', async route => {
        const url = new URL(route.request().url());
        if (url.href === origin + '/') return route.fulfill({ contentType: 'text/html', body: '<title>Scale</title>' });
        if (url.origin === origin && /^\/durable[A-Za-z]+\.js$/.test(url.pathname)) {
          return route.fulfill({ contentType: 'application/javascript',
            body: await readFile(new URL('.' + url.pathname, import.meta.url)) });
        }
        errors.push('Unexpected request');
        return route.abort();
      });
      const page = await context.newPage();
      page.on('pageerror', error => errors.push(error.message));
      page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
      await page.goto(origin);
      const report = await page.evaluate(exercise, size);
      assert.deepEqual(errors, []);
      console.log('PASS', JSON.stringify(report));
    } finally {
      clearTimeout(deadline);
      await context.close();
    }
  }
} finally {
  await browser.close();
}
