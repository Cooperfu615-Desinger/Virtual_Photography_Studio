import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveJewelry, editJewelry, restoreJewelry } from './jewelryState.js';

const shape = { materials:['crystal','pearl'], metal:true, sizes:['small','medium'] };
const catalog = [
  { ...shape, id:'ear', slots:['left','right'] },
  { ...shape, id:'double', slots:['neck2'], occupies:['neck2','neck3'] },
  { ...shape, id:'long', slots:['neck3'] },
  { ...shape, id:'waist', slots:['waist'], legacyKey:'waistAccessory' },
];

test('old locks preserve role, unknown dedicated items and omitted fields', () => {
  assert.equal(restoreJewelry({},catalog), undefined);
  const input={waistAccessoryAId:'waist', waistAccessoryBId:'bag'};
  assert.deepEqual(restoreJewelry(input,catalog),{A:{waist:{id:'waist'}}});
  assert.equal(input.waistAccessoryBId,'bag');
  const state={A:{waist:{id:'none'}}};
  assert.deepEqual(restoreJewelry({...input,jewelry:state},catalog),state);
});

test('one shared draw per wearer and field, independent override, original and no mutation', () => {
  const role={shared:{metal:'random',gem:'ruby'},left:{id:'ear',metal:'shared',gem:'original'},right:{id:'ear',metal:'shared',gem:'ice'}};
  const state={A:role,B:role};
  let draws=0;
  const {resolved, issues}=resolveJewelry(state,catalog,()=>draws++ ? 0.2 : 0);
  assert.deepEqual(issues,[]);
  assert.equal(draws,2);
  assert.equal(resolved.A.left.metal,'silver');
  assert.equal(resolved.A.right.metal,'silver');
  assert.equal(resolved.B.left.metal,'rose-gold');
  assert.equal(resolved.A.left.gem,'original');
  assert.equal(resolved.A.right.gem,'ice');
  assert.equal(role.shared.metal,'random');
});

test('locked and multi-layer items survive conflicts, only applicable candidates draw', () => {
  const state={single:{neck3:{id:'long',locked:['id']},neck2:{id:'double'}}};
  assert.throws(()=>editJewelry(state,'single','neck3',{id:'none'}), /鎖定/);
  const {resolved,issues}=resolveJewelry(state,catalog,()=>assert.fail());
  assert.equal(resolved.single.neck3.id,'long');
  assert.equal(resolved.single.neck2,undefined);
  assert.equal(issues.length,1);
  assert.equal(state.single.neck2.id,'double');
  const empty=resolveJewelry(editJewelry(state,'single','neck2',{id:'random'}),catalog,()=>assert.fail());
  assert.equal(empty.resolved.single.neck2,undefined);
});

test('unsupported attributes do not leak and old inputs take no draws', () => {
  const random=()=>assert.fail();
  assert.deepEqual(resolveJewelry(undefined,catalog,random).resolved,{});
  const {resolved,issues}=resolveJewelry({single:{left:{id:'ear',material:'pearl',size:'medium',pearl:'unknown'}}},catalog,random);
  assert.equal(resolved.single.left.size,undefined);
  assert.equal(resolved.single.left.pearl,undefined);
  assert.ok(issues.length);
});

test('historical IDs resolve once by declared owner and round trip without guessing', async () => {
  const {readFileSync} = await import('node:fs');
  const history = JSON.parse(readFileSync(new URL('../../../../Docs/projects/jewelry-v1/legacy-inputs.json',import.meta.url)));
  const { historicalJewelry } = await import('./jewelryState.js');
  const items = historicalJewelry(history);
  assert.equal(items.length,49);
  for (const item of items) {
    const state = restoreJewelry({[item.legacyKey+'Id']:item.id},items);
    assert.equal(state.single[item.slots[0]].id,item.id);
    assert.deepEqual(restoreJewelry(JSON.parse(JSON.stringify({jewelry:state})),items),state);
  }
  assert.equal(items.filter(row=>row.hidden).length,2);
  assert.equal(items.filter(row=>row.slots.includes('navel')).length,1);
});

test('selection and restore preserve jewelry only when explicitly present', async () => {
  const {normalizeLocks,buildLocksFromPrompt,generatePrompts}=await import('../engine.js');
  const jewelry={single:{shared:{metal:'gold'},left:{id:'none',locked:['id']}}};
  const locks=normalizeLocks({jewelry});
  assert.deepEqual(locks.jewelry,jewelry);
  const [prompt]=generatePrompts(1,locks);
  assert.deepEqual(prompt.selection.jewelry,jewelry);
  assert.deepEqual(buildLocksFromPrompt(prompt).jewelry,jewelry);
  assert.equal(Object.hasOwn(normalizeLocks({}), 'jewelry'),false);
});
