// Run with Node and Playwright (or set PLAYWRIGHT_MODULE to its index.mjs).
// A fresh browser context per case. Every request is fulfilled locally or
// aborted. No production origin, user profile, Firebase or credentials.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fixture, makeSyntheticCollection } from '../../../../scripts/lib/savedCardsPersistenceFixtures.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const origin = 'https://library.example.test';
const browser = await chromium.launch({ headless: true });
const errors = [];
let cases = 0;
async function scenario(label, run) {
  const context = await browser.newContext({ serviceWorkers: 'block' });
  const deadline = setTimeout(() => context.close({ reason: 'Timed out: ' + label }), 30_000);
  try {
    await context.route('**/*', async route => {
      const url = new URL(route.request().url());
      if (url.origin !== origin) {
        errors.push('Unexpected external request');
        return route.abort();
      }
      if (url.pathname === '/') return route.fulfill({ contentType: 'text/html', body: '<title>Isolated Saved Cards</title>' });
      if (!/^\/durable[A-Za-z]+\.js$/.test(url.pathname)) return route.abort();
      return route.fulfill({
        contentType: 'application/javascript',
        body: await readFile(new URL('.' + url.pathname, import.meta.url)),
      });
    });
    async function page() {
      const p = await context.newPage();
      p.on('pageerror', error => errors.push(error.message));
      await p.goto(origin);
      await p.evaluate(async () => {
        const api = await import('/durableLibrary.js');
        const store = await import('/durableStore.js');
        globalThis.test = { ...api, ...store };
        globalThis.check = (actual, message) => { if (!actual) throw new Error(message); };
        globalThis.rejects = async (promise, reason) => {
          try { await promise; } catch (error) {
            if (!reason || String(error.message).includes(reason)) return;
            throw error;
          }
          throw new Error('Expected rejection ' + (reason || ''));
        };
        globalThis.card = (i, g = i) => ({ v: 3, i, g, note: { future: '原文\n ' } });
        globalThis.server = new Map();
        globalThis.writes = [];
        globalThis.calls = [];
        globalThis.gateway = {
          loadRemote: async () => structuredClone([...server.values()]),
          sendRemote: async (uid, op, valid) => {
            check(uid === op.targetUid && valid(), 'wrong account');
            calls.push([uid, op.cardId]);
            const remote = server.get(op.cardId) ?? null;
            const action = await api.compareRemote(op, remote);
            if (action === 'conflict') return { status: action, remote };
            if (action === 'write') {
              writes.push([uid, op.type, op.cardId]);
              if (op.type === 'delete') server.delete(op.cardId);
              else server.set(op.cardId, { ...op.payload, cloudUpdatedAt: op.cloudUpdatedAt });
            }
            return { status: 'ack' };
          },
        };
        globalThis.start = async options => {
          globalThis.client = api.createDurableLibrary({ ...gateway, ...options, onChange: next => { globalThis.current = next; } });
          return client.start();
        };
      });
      return p;
    }
    await run(await page(), page);
    assert.deepEqual(errors, []);
    console.log('PASS', label);
    cases++;
  } finally {
    clearTimeout(deadline);
    await context.close();
  }
}

try {
  await scenario('incremental local readback, outbox acknowledgement and a burst of resume events', async page => {
    await page.evaluate(async () => {
      for (let i = 0; i < 100; i++) server.set(String(i), card(String(i)));
      globalThis.loads = 0;
      await start({ loadRemote: uid => { loads++; return gateway.loadRemote(uid); } });
      await client.setAccount('A');
      globalThis.scans = 0;
      const getAll = IDBObjectStore.prototype.getAll;
      IDBObjectStore.prototype.getAll = function (...args) {
        if (this.name === 'cards') scans++;
        return getAll.apply(this, args);
      };
      const retained = current.payloads[20];
      await client.add([card('new')]);
      check(current.payloads.length === 101 && current.payloads[0].i === 'new' &&
        current.payloads[21] === retained, 'untouched cards reloaded during insert');
    });
    await page.waitForFunction(() => current.cloudStatus === 'synced');
    await page.evaluate(async () => {
      await client.add([card('new', 'updated')]);
      check(current.payloads.length === 101 && current.payloads[0].g === 'updated', 'replacement not read back');
    });
    await page.waitForFunction(() => current.cloudStatus === 'synced');
    await page.evaluate(async () => {
      await client.remove(['new'], current.revision);
      check(current.payloads.length === 100 && current.payloads[0].i === '0', 'removal not read back');
    });
    await page.waitForFunction(() => current.cloudStatus === 'synced');
    await page.evaluate(() => {
      check(writes.length === 3 && calls.every(([, id]) => id === 'new'), 'unexpected cloud writes');
      check(scans === 0 && loads === 1, 'incremental writes reloaded the library');
      globalThis.baselines = [];
      const put = IDBObjectStore.prototype.put;
      IDBObjectStore.prototype.put = function (value, key) {
        if (this.name === 'syncBaselines') baselines.push(value.cardId);
        return put.call(this, value, key);
      };
      server.set('peer', card('peer'));
      window.dispatchEvent(new Event('focus'));
      document.dispatchEvent(new Event('visibilitychange'));
      window.dispatchEvent(new Event('online'));
    });
    await page.waitForFunction(() => current.payloads.length === 101 && current.cloudStatus === 'synced');
    await page.evaluate(() => {
      check(loads === 2 && current.payloads[100].i === 'peer', 'resume duplicated or dropped server reads');
      check(baselines.join() === 'peer', 'unchanged baseline rewritten');
      check(writes.length === 3, 'resume uploaded cards');
    });
  });

  await scenario('a peer ownership change invalidates cached actions without modifying the payload', async (page, open) => {
    await page.evaluate(async () => {
      localStorage.setItem('vps.favorites', JSON.stringify([card('legacy')]));
      await start();
      await client.setAccount(null, { signedOut: false });
      check(current.removableIds.join() === 'legacy', 'unowned card missing');
      globalThis.before = current.revision;
    });
    const peer = await open();
    await peer.evaluate(async () => {
      server.set('legacy', card('legacy'));
      await start();
      await client.setAccount('A');
      check(!writes.length && current.removableIds.join() === 'legacy', 'failed to bind existing card');
    });
    await page.waitForFunction(() => current.revision > before && !current.removableIds.length);
    await page.evaluate(async () => {
      await rejects(client.remove(['legacy'], before), 'stale-revision');
      check(current.payloads.length === 1 && current.payloads[0].i === 'legacy', 'lost legacy card');
    });
  });

  await scenario('migration keeps both versions and never uploads ambiguous legacy records', async page => {
    await page.evaluate(async () => {
      const raw = JSON.stringify([card('local'), card('same'), card('different', 'local version')]);
      localStorage.setItem('vps.favorites', raw);
      server.set('same', { ...card('same'), cloudUpdatedAt: 'server time' });
      server.set('different', card('different', 'remote version'));
      server.set('remote', card('remote'));
      await start();
      await client.setAccount('A');
      await client.sync({ retry: true });
      client.close();
      await start();
      await client.setAccount('A');
      const byId = new Map(current.conflicts.map(c => [c.cardId, c]));
      check(current.cloudStatus === 'conflict' && byId.size === 2 &&
        byId.get('local')?.reason === 'legacy-missing' && byId.get('different')?.reason === 'remote-changed',
        'ambiguous migration did not request review');
      check(byId.get('different').local.g === 'local version' && byId.get('different').remote.g === 'remote version',
        'lost a conflicting version');
      check(localStorage.getItem('vps.favorites') === raw && current.payloads.map(c => c.i).join() ===
        'local,same,different,remote' && !calls.length && !writes.length, 'migration changed original data');
    });
  });

  await scenario('all supported A formats + 150 oversized cards, atomic abort, reopen and isolated recovery', async page => {
    const records = makeSyntheticCollection('131-large');
    const payloads = [...fixture.records.slice(0, -2).map(x => x.payload), ...records,
      ...records.slice(0, 9).map((row, i) => ({ ...row, id: 'extra-' + i }))];
    assert.equal(payloads.length, 150);
    assert.ok(Buffer.byteLength(JSON.stringify(payloads)) > 2_250_000);
    await page.evaluate(async payloads => {
      const raw = JSON.stringify(payloads);
      localStorage.setItem('vps.favorites', raw);
      check((await start()).status === 'ready', 'migration failed');
      check(JSON.stringify(current.payloads) === raw, 'migration bytes/order changed');
      check(localStorage.getItem('vps.favorites') === raw, 'legacy overwritten');
      const native = IDBObjectStore.prototype.add;
      IDBObjectStore.prototype.add = function (value, key) {
        if (this.name === 'syncOutbox' && value.cardId === 'abort') {
          this.transaction.abort();
          throw new DOMException('Injected quota', 'QuotaExceededError');
        }
        return native.call(this, value, key);
      };
      await rejects(client.add([card('first'), card('abort')]));
      IDBObjectStore.prototype.add = native;
      check(current.payloads.length === 150 && !current.unbound, 'partial write on failure');
      client.close();
      await start();
      check(current.payloads.length === 150 && JSON.stringify(current.payloads) === raw, 'reopen mismatch');
      await client.add([card('new')]);
      const backup = await client.backup([card('draft')]);
      const name = 'vps-saved-cards-recovery-test-complete';
      const restored = await test.restoreIsolatedRecovery(backup, name);
      check(restored.entries.cards.length === 151 && restored.entries.syncOutbox.length === 1, 'lost recovery entries');
      check(restored.drafts[0].i === 'draft', 'missing draft');
      await rejects(test.restoreIsolatedRecovery(backup, name), 'empty');
      await rejects(test.restoreIsolatedRecovery(backup, test.DATABASE), 'Isolated');
      const tampered = JSON.parse(await backup.text());
      tampered.entries.cards.pop();
      await rejects(test.verifyRecovery(new Blob([JSON.stringify(tampered)])), 'checksum');
    }, payloads);
  });

  await scenario('1,000 cloud records plus one creates one write, no resurrection, guarded conflict choices', async page => {
    await page.evaluate(async () => {
      for (let i = 0; i < 1000; i++) server.set(String(i), card(String(i)));
      await start();
      await client.setAccount('A');
      check(current.payloads.length === 1000 && !writes.length && !calls.length, 'initial upload');
      await client.add([card('new')]);
      await client.sync();
      check(writes.length === 1 && writes[0][2] === 'new' && current.cloudStatus === 'synced', 'not delta-only');
      server.delete('new');
      server.set('1', card('1', 'changed'));
      await client.sync();
      check(current.conflicts.length === 2 && writes.length === 1 && !server.has('new'), 'resurrection');
      const review = current.conflicts.find(row => row.cardId === '1');
      server.set('1', card('1', 'newer'));
      await rejects(client.resolve(review, 'local'), 'stale-conflict');
      check(writes.length === 1 && server.get('1').g === 'newer', 'stale choice overwritten');
      await client.resolve(current.conflicts.find(row => row.cardId === '1'), 'local');
      check(writes.length === 2 && server.get('1').g === '1', 'guarded local choice');
      await client.resolve(current.conflicts[0], 'remote');
      check(current.payloads.length === 1000 && !server.has('new') && current.cloudStatus === 'synced', 'remote deletion not honored');
    });
  });

  await scenario('offline signed-out delete, partial send, lost ack, account switching, reopen and clear scope', async page => {
    await page.evaluate(async () => {
      server.set('a', card('a'));
      server.set('b', card('b'));
      await start();
      await client.setAccount('A');
      await client.setAccount(null);
      const rev = current.revision;
      await client.remove(['a', 'b'], rev);
      await client.add([card('after')]);
      await rejects(client.remove(['after'], rev), 'stale-revision');
      client.close();
      const transmit = gateway.sendRemote;
      await start({
        sendRemote: async (uid, op, valid) => {
          if (op.cardId === 'a') throw Object.assign(new Error('offline'), { code: 'permission-denied' });
          const ack = await transmit(uid, op, valid);
          if (op.cardId === 'b') throw new Error('response lost');
          return ack;
        },
      });
      await client.setAccount('A');
      check(current.pending === 2 && current.cloudStatus === 'error' && current.payloads.length === 1, 'partial success');
      const backup = await test.verifyRecovery(await client.backup());
      check(backup.entries.tombstones.length === 2 && backup.entries.syncOutbox.length === 2, 'missing outbox/tombstone');
      client.close();
      const originalServer = server;
      globalThis.server = new Map();
      await start();
      await client.setAccount('B');
      check(current.otherPending === 2 && server.size === 0 && !calls.some(([uid]) => uid === 'B'), 'cross-account upload');
      globalThis.server = originalServer;
      await client.setAccount('A');
      await client.sync({ retry: true });
      check(current.cloudStatus === 'synced' && !current.pending && server.size === 1 && server.has('after'), 'reconnect');
      check(writes.filter(([, , id]) => id === 'b').length === 1, 'lost response replayed write');
    });
  });

  await scenario('late auth/load response cannot transfer ownership or overwrite local changes', async page => {
    await page.evaluate(async () => {
      let unblock, started;
      const ready = new Promise(resolve => { started = resolve; });
      await start({ loadRemote: uid => uid === 'A' ? new Promise(resolve => { unblock = resolve; started(); }) : [] });
      const late = client.setAccount('A');
      await ready;
      await client.add([card('only-A')]);
      const pending = await test.verifyRecovery(await client.backup());
      check(current.uid === null && current.unbound === 1 && pending.entries.cards[0][1].targetUid === null
        && pending.entries.syncOutbox[0][1].targetUid === null, 'assigned owner before server authorization');
      await client.setAccount('B');
      unblock([card('late-A')]);
      await late;
      check(current.uid === 'B' && current.otherPending === 1 && !calls.length &&
        current.payloads.length === 1 && current.payloads[0].i === 'only-A', 'stale epoch merged');
    });
  });

  await scenario('lost create response plus peer delete never resurrects, even across manual retries', async page => {
    await page.evaluate(async () => {
      const sent = [];
      const transmit = async (uid, op, checkCurrent) => {
        sent.push({ prior: op.hasPriorDispatch, attempt: op.attempt });
        if (sent.length === 2) throw Object.assign(new Error('permission'), { code: 'permission-denied' });
        const result = await gateway.sendRemote(uid, op, checkCurrent);
        if (sent.length === 1) throw new Error('lost response after commit');
        return result;
      };
      await start({ sendRemote: transmit });
      await client.add([card('created')]);
      await client.setAccount('A');
      check(server.has('created') && current.pending === 1, 'first uncertain write');
      server.delete('created');
      await client.sync({ retry: true });
      client.close();
      await start({ sendRemote: transmit });
      await client.setAccount('A');
      await client.sync({ retry: true });
      check(sent.length === 3 && sent.every(entry => entry.attempt === 1) && !sent[0].prior &&
        sent[1].prior && sent[2].prior, 'manual retry erased previous dispatch');
      check(!server.has('created') && writes.length === 1 && current.conflicts[0].reason === 'remote-deleted',
        'peer deletion was overwritten');
      await client.sync({ retry: true });
      check(!server.has('created') && writes.length === 1, 'review bypassed');
      await client.resolve(current.conflicts[0], 'local');
      check(server.has('created') && writes.length === 2, 'explicit local recovery failed');
    });
  });

  await scenario('denied candidate never owns new cards or touches another account; explicit sign-out retains deletion intent', async page => {
    await page.evaluate(async () => {
      server.set('bound', card('bound'));
      let fail, started;
      const ready = new Promise(resolve => { started = resolve; });
      let deniedLoads = 0;
      await start({ loadRemote: uid => {
        if (uid !== 'denied') return gateway.loadRemote();
        if (++deniedLoads > 1) throw Object.assign(new Error('denied'), { code: 'permission-denied' });
        return new Promise((_, reject) => { fail = reject; started(); });
      } });
      await client.setAccount('A');
      const candidate = client.setAccount('denied');
      await ready;
      await client.add([card('before-denial')]);
      await rejects(client.remove(['bound'], current.revision), 'owner-mismatch');
      fail(Object.assign(new Error('denied'), { code: 'permission-denied' }));
      await candidate;
      await client.add([card('after-denial')]);
      check(deniedLoads === 1 && current.uid === null && current.cloudDenied && current.unbound === 2 &&
        !current.removableIds.includes('bound') && !calls.length, 'unauthorized owner');
      const data = await test.verifyRecovery(await client.backup());
      check(data.entries.syncOutbox.every(([, op]) => !op.targetUid && !op.pendingUid), 'denied op permanently bound');
      await client.setAccount(null, { signedOut: false });
      await rejects(client.add([card('bound', 'bad')]), 'owner-mismatch');
      await rejects(client.remove(['bound'], current.revision), 'owner-mismatch');
      await client.setAccount(null);
      await client.remove(['bound'], current.revision);
      await client.setAccount('A');
      check(current.cloudStatus === 'synced' && calls.every(([uid]) => uid === 'A') && !server.has('bound') &&
        server.has('before-denial') && server.has('after-denial'), 'confirmed login or signed-out intent lost');
    });
  });

  await scenario('two tabs add concurrently, stale clear is rejected, legacy divergence freezes both', async (first, open) => {
    const second = await open();
    await Promise.all([first, second].map(p => p.evaluate(() => start())));
    await Promise.all([first, second].map((p, i) => p.evaluate(i => client.add([card('tab-' + i)]), i)));
    for (const p of [first, second]) await p.waitForFunction(() => current.payloads.length === 2);
    await first.evaluate(async () => {
      await rejects(client.remove(['tab-0'], 1), 'stale-revision');
      localStorage.setItem('vps.favorites', JSON.stringify([card('old')]));
      await rejects(client.add([card('late')]), 'legacy-diverged');
    });
    await second.waitForFunction(() => current.status === 'legacy-diverged');
    await second.evaluate(async () => {
      const pack = await test.verifyRecovery(await client.backup());
      check(pack.entries.snapshots.length === 2 && current.payloads.length === 2, 'legacy overwrite');
      await rejects(client.add([card('blocked')]));
      await client.setAccount('A');
      check(!calls.length, 'sync after divergence');
    });
  });

  await scenario('legacy ID-only, unresolved duplicates and unknown versions stay read-only', async page => {
    await page.evaluate(async () => {
      localStorage.setItem('vps.favorites', JSON.stringify(['b', 'a', 'missing', { v: 50, i: 'unsupported' }]));
      localStorage.setItem('vps.prompts', JSON.stringify([card('a'), card('b'), card('a', 'different')]));
      await start();
      check(current.status === 'unresolved' && current.issues.length === 3 && current.payloads[0].i === 'a', 'unsafe activation');
      await rejects(client.add([card('new')]));
      check(!localStorage.getItem('vps.savedCardsPersistence'), 'published incomplete migration');
      const data = await test.verifyRecovery(await client.backup());
      check(data.entries.snapshots.length === 1 && data.entries.syncOutbox.length === 0, 'lost original');
    });
  });

  await scenario('auxiliary marker denied does not rewind a ready generation', async page => {
    await page.evaluate(async () => {
      const storage = { getItem: () => null, setItem() { throw new Error('denied'); } };
      await start({ storage });
      await client.add([card('only')]);
      client.close();
      await start({ storage });
      check(current.status === 'ready' && current.payloads[0].i === 'only', 're-imported after marker denial');
    });
  });

  await scenario('missing DB with previous marker cannot bootstrap from stale sources', async page => {
    await page.evaluate(async () => {
      localStorage.setItem('vps.savedCardsPersistence', '{}');
      localStorage.setItem('vps.favorites', JSON.stringify([card('old')]));
      check((await start()).status === 'unavailable' && current.payloads.length === 0, 'stale legacy fallback');
      await rejects(client.add([card('new')]));
    });
  });
  await scenario('interrupted ready commit resumes the verified staging generation exactly once', async page => {
    await page.evaluate(async () => {
      const raw = JSON.stringify([card('a'), card('b')]);
      localStorage.setItem('vps.favorites', raw);
      const put = IDBObjectStore.prototype.put;
      IDBObjectStore.prototype.put = function (value, key) {
        if (this.name === 'meta' && key === 'library' && value.status === 'ready') {
          this.transaction.abort();
          throw new Error('simulated interruption');
        }
        return put.call(this, value, key);
      };
      await start();
      IDBObjectStore.prototype.put = put;
      check(current.status === 'unavailable' && !localStorage.getItem('vps.savedCardsPersistence'), 'reported ready early');
      const staged = await test.verifyRecovery(await client.backup());
      const generation = new Map(staged.entries.meta).get('library').generation;
      check(staged.entries.cards.length === 2 && !staged.entries.syncOutbox.length, 'incomplete staging');
      client.close();
      await start();
      check(current.status === 'ready' && current.generation === generation && JSON.stringify(current.payloads) === raw, 'did not resume');
      check((await test.verifyRecovery(await client.backup())).entries.snapshots.length === 1, 'duplicated source');
      const upgrade = indexedDB.open(test.DATABASE, 2);
      const db = await test.result(upgrade);
      check(current.status === 'unavailable', 'versionchange not protected');
      db.close();
    });
  });

  await scenario('a stale device editing after a remote delete stops before any write', async page => {
    await page.evaluate(async () => {
      server.set('a', card('a'));
      await start();
      await client.setAccount('A');
      await client.setAccount(null);
      await client.add([card('a', 'offline')]);
      server.delete('a');
      await client.setAccount('A');
      check(!writes.length && current.cloudStatus === 'conflict' && current.conflicts[0].reason === 'remote-deleted',
        'overwrote known remote deletion');
      const data = await test.restoreIsolatedRecovery(await client.backup(), 'vps-saved-cards-recovery-test-conflict');
      check(data.entries.syncOutbox[0][1].conflict.local.g === 'offline', 'missing conflict version');
      await client.resolve(current.conflicts[0], 'remote');
      check(!current.payloads.length && !writes.length, 'conflict resolution revived deleted card');
    });
  });

  await scenario('migration cannot revive a missing unowned record on a stale device', async page => {
    await page.evaluate(async () => {
      localStorage.setItem('vps.favorites', JSON.stringify([card('legacy')]));
      await start();
      await client.add([card('legacy', 'offline edit')]);
      await client.setAccount('A');
      check(current.conflicts[0]?.reason === 'legacy-missing' && !writes.length, 'legacy automatically uploaded');
      await client.resolve(current.conflicts[0], 'local');
      check(writes.length === 1 && server.has('legacy'), 'explicit local choice failed');
    });
  });

  await scenario('unknown future marker is left untouched and a disabled database has a diagnostic backup', async page => {
    await page.evaluate(async () => {
      await start();
      await client.add([card('new')]);
      client.close();
      const marker = JSON.stringify({ version: 10, generation: 'later' });
      localStorage.setItem('vps.savedCardsPersistence', marker);
      await start();
      check(current.status === 'unavailable' && localStorage.getItem('vps.savedCardsPersistence') === marker,
        'overwrote future metadata');
      const pack = await test.verifyRecovery(await client.backup());
      check(pack.entries.cards[0][1].cardId === 'new', 'hidden data was lost');
    });
  });

  await scenario('in-flight revision cannot acknowledge or overwrite its dependent successor', async page => {
    await page.evaluate(async () => {
      let release, sent;
      const started = new Promise(resolve => { sent = resolve; });
      await start({ sendRemote: async (...args) => {
        const response = await gateway.sendRemote(...args);
        if (calls.length === 1) await new Promise(resolve => { release = resolve; sent(); });
        return response;
      } });
      await client.setAccount('A');
      await client.add([card('x', 'before')]);
      await started;
      await client.add([card('x', 'after')]);
      check(current.pending === 2 && current.cloudStatus !== 'synced', 'premature acknowledgement');
      release();
      await client.sync();
      check(server.get('x').g === 'after' && current.cloudStatus === 'synced' && writes.length === 2, 'stale ack');
    });
  });

  await scenario('an expired sender cannot acknowledge even a successful server write', async page => {
    await page.evaluate(async () => {
      const other = await test.openDatabase(test.DATABASE);
      await start({ sendRemote: async (...args) => {
        const response = await gateway.sendRemote(...args);
        if (calls.length === 1) {
          await test.transact(other, ['meta'], 'readwrite', async ({ meta }) => {
            const key = 'lease:sync:A';
            const lease = await test.result(meta.get(key));
            meta.put({ ...lease, expiresAt: 0 }, key);
          });
        }
        return response;
      } });
      await client.add([card('x')]);
      await client.setAccount('A');
      check(current.pending === 1 && current.cloudStatus === 'error', 'expired response confirmed');
      await client.sync({ retry: true });
      check(!current.pending && current.cloudStatus === 'synced' && writes.length === 1, 'duplicate remote write');
      other.close();
    });
  });

  await scenario('same public ID across accounts preserves raw copies and scopes deletion', async page => {
    await page.evaluate(async () => {
      const first = new Map([['both', card('both')], ['private', card('private')]]);
      globalThis.server = first;
      await start();
      await client.setAccount('A');
      globalThis.server = new Map([['both', { ...card('both'), cloudUpdatedAt: 'B-time' }]]);
      await client.setAccount('B');
      check(current.payloads.length === 2 && current.removableIds.join() === 'both' && !current.conflicts.length,
        'shared display or remove scope');
      await rejects(client.remove(['private'], current.revision), 'owner-mismatch');
      await rejects(client.remove(['both'], current.revision, 'A'), 'stale-session');
      await client.remove(['both'], current.revision, 'B');
      await client.sync();
      check(!server.has('both') && first.has('both') && current.payloads.length === 2, 'other owner removed');
      const pack = await test.verifyRecovery(await client.backup());
      check(pack.entries.tombstones[0][1].payload.cloudUpdatedAt === 'B-time', 'owner payload lost');
      globalThis.server = first;
      await client.setAccount('A');
      check(current.removableIds.length === 2 && current.cloudStatus === 'synced', 'remaining owner lost');
      globalThis.server = new Map([['private', card('private', 'different')]]);
      await client.setAccount('B');
      check(current.conflicts[0]?.reason === 'owner-mismatch' && writes.length === 1, 'foreign owner overwritten');
      await rejects(client.resolve(current.conflicts[0], 'local'), 'stale-conflict');
    });
  });

  console.log(cases + ' isolated browser scenarios passed');
} finally {
  await browser.close();
}
