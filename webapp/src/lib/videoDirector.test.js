import test from 'node:test';
import assert from 'node:assert/strict';
import {textPayload,snapshot,estimate} from './videoDirector.js';
const draft={modelKey:'wan3',duration:'5',motion:'walk',camera:'',referenceVideo:{name:'private'},character:'private'};
test('quick optimization is text-only and independent of PIC metadata',()=>{
  const p=textPayload(draft);
  assert.equal(p.intent,'保留原意');
  assert.equal(p.duration,5);
  assert.doesNotMatch(JSON.stringify(p),/private/);
  assert.ok(+estimate(p)<+estimate({...p,mode:'ideas'},2));
  assert.notEqual(snapshot({draft}),snapshot({draft:{...draft,camera:'move'}}));
});
