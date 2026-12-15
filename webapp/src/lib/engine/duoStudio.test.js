import {getGrokImagineResult} from '../grokImagineResult.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {generatePrompts,normalizeLocks,getLockControls} from '../engine.js';
import {applyWritingVersions,WRITING_VERSIONS} from '../promptWritingVersions.js';
import {buildMarkdownExport,parseExportedMarkdownPrompt,compactPromptSelection,buildRestoreLocks} from '../../features/saved-cards/cardCodec.js';
test('role and focus survive writing versions and saved selection',()=>{
  const duoStudio={action:'hair',lead:'B',focus:'A',faceA:'smile',handA:'wave',headB:'up',source:'friend',moment:'mid',layout:'center'};
  const locks=normalizeLocks({subjectCount:'2',duoStudio});
  assert.deepEqual(locks.duoStudio,duoStudio);
  const p=generatePrompts(1,locks,[],{writingVersions:true,random:()=>0.4})[0];
  assert.deepEqual(buildRestoreLocks(compactPromptSelection(p.selection),getLockControls()).duoStudio,duoStudio);
  assert.deepEqual(parseExportedMarkdownPrompt(buildMarkdownExport(p),getLockControls(),'import').selection.duoStudio,duoStudio);
  const texts=[p.grokPrompt,p.nanoBananaPrompt];
  for(const [key,versions] of Object.entries(WRITING_VERSIONS)) for(const [v] of versions){
    const q=applyWritingVersions(p,{[key]:v});
    texts.push(key==='ai'?q.midjourneyPrompt:key==='grok'?q.zImagePrompt:getGrokImagineResult(q));
  }
  assert.equal(texts.length,11);
  assert.deepEqual(texts.map((t,i)=>/Woman 2 smooths the hair of Woman 1/i.test(t)&&/focus on Woman 1/i.test(t)?null:i).filter(x=>x!==null),[]);
});
