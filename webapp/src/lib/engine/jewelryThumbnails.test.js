import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {getLockControls} from '../engine.js';
import {earCatalog} from './earrings.js';
import {neckCatalog} from './jewelryLayers.js';
import {waistCatalog} from './jewelryWaist.js';
import pictures from '../../data/jewelryThumbnails.json' with {type:'json'};

test('each selectable style owns a distinct 256px WebP with no missing or orphaned files',()=>{
  const options = key=>getLockControls().find(c=>c.key===key).options;
  const styles=[...earCatalog(options('earringsId')),...neckCatalog(options('neckAccessoryId')),...waistCatalog(options('waistAccessoryId'))].filter(row=>!row.hidden);
  assert.equal(styles.length,170);
  assert.deepEqual(styles.map(o=>o.id).sort(),Object.keys(pictures).sort());
  const root=new URL('../../../public/jewelry/',import.meta.url);
  assert.deepEqual(readdirSync(root).sort(),Object.values(pictures).sort());
  const bytes=new Set();
  for(const file of Object.values(pictures)){
    const image=readFileSync(new URL(file,root));
    assert.equal(image.toString('ascii',8,16),'WEBPVP8X',file);
    assert.equal(image.readUIntLE(24,3)+1,256);
    assert.equal(image.readUIntLE(27,3)+1,256);
    bytes.add(image.toString('base64'));
  }
  assert.equal(bytes.size,170);
});
