import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resolveGenerationAccess as access, checkGenerationAccess } from './generationAccess.js';
import { resolveFavoriteAuthState } from './favoriteAuthState.js';

test('visitor, BYOK, generation-only and favorites users follow independent permission paths', async () => {
  assert.equal(access({ usesServerProxy: true }).action, 'login');
  assert.equal(access({ usesServerProxy: false }).action, 'keys');
  assert.equal(access({ hasApiKey: true, owner: 'anonymous' }).allowed, true);
  assert.equal(access({ hasApiKey: true, uid: 'a', canGenerate: false }).allowed, true);
  for (const sync of [false, true]) {
    const uid = sync ? 'full' : 'generation';
    const user = { uid, email: uid + '@example.com' };
    const canGenerate = await checkGenerationAccess(uid, async () => ({ uid, call: async (name, body) => {
      assert.equal(name, 'comfyCloudQuota');
      assert.deepEqual(body, { action: 'access' });
      return { canGenerate: true };
    } }));
    assert.equal(canGenerate, true);
    assert.equal(access({ uid, owner: uid, usesServerProxy: true, canGenerate }).allowed, true);
    assert.equal(resolveFavoriteAuthState(user, sync).status, sync ? 'signed-in' : 'unauthorized');
  }
});

test('account transitions and permission errors cannot inherit the previous generation entitlement', async () => {
  const signedIn = { uid: 'a', usesServerProxy: true };
  assert.equal(access({ ...signedIn, owner: 'b', canGenerate: true }).action, 'wait');
  assert.equal(access({ owner: 'b', hasApiKey: true }).action, 'wait');
  assert.equal(access({ ...signedIn, canGenerate: null }).action, 'wait');
  assert.equal(access({ ...signedIn, canGenerate: false }).action, 'account');
  assert.equal(await checkGenerationAccess('a', async () => ({ uid: 'b' })), false);
  assert.equal(await checkGenerationAccess('a', async () => ({ uid: 'a', call: async () => ({ canGenerate: false }) })), false);
  const denied = async code => checkGenerationAccess('a', async () => { throw Object.assign(new Error(), { code }); });
  assert.equal(await denied('functions/permission-denied'), false);
  assert.equal(await denied('functions/unauthenticated'), false);
  assert.equal(await denied('functions/failed-precondition'), undefined);
});
