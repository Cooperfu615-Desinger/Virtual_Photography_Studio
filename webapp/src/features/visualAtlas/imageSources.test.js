import actions from './actionImages.json' with {type:'json'};
import test from 'node:test';
import assert from 'node:assert/strict';
import props from './propImages.json' with {type:'json'};
import {catalogFor, modelFor} from '../../lib/engine/performanceCatalog.js';
import {partSource} from './performance.js';
import {imagePlan, squarePhotoKind, levels, hairPaths, bundle, localPath} from './imageSources.js';
import {inventory} from '../../../../scripts/atlas_inventory.mjs';
import heads from './headImages.json' with {type:'json'};
import {headCards} from '../../lib/engine/headCards.js';
import angles from './angleImages.json' with {type:'json'};
import orbits from './orbitImages.json' with {type:'json'};
import frames from './framingImages.json' with {type:'json'};
import styles from './styleImages.json' with {type:'json'};
import {getLockControls, getPhotographyStyleOptions} from '../../lib/engine.js';
import {selectSource} from './catalog.js';

const row = {thumb:'s.webp',preview:'m.avif',hd:'l.avif',old:'legacy.webp'};
const base = '/studio/';
const cdn = 'https://assets.example.invalid/demo';
const site = base+bundle;
const remote = cdn+'/'+bundle;

test('local summaries never request preview, HD or CDN; detail has ordered fallback', () => {
  assert.deepEqual(levels(row,'thumb',{base,cdn}),[site+'s.webp',base+'legacy.webp']);
  assert.deepEqual(levels(row,'hd',{base,cdn}),[remote+'l.avif',site+'l.avif',
    remote+'m.avif',site+'m.avif',site+'s.webp',base+'legacy.webp']);
  assert.deepEqual(levels({...row,hd:null},'hd',{base}),[site+'m.avif',site+'s.webp',base+'legacy.webp']);
  assert.deepEqual(hairPaths('A.webp',true,base,'old'),['/studio/visual-atlas/hair-v1/hd/A.webp','/studio/visual-atlas/hair-v1/thumb/A.webp','old']);
});

test('source location, variant and direct image preserve stable identity', () => {
  const plan = imagePlan({id:'capture',sourceLocationId:'scene'},{'scene/cityscape':row},'cityscape','preview',{base});
  assert.deepEqual(plan,{small:[site+'s.webp',base+'legacy.webp'],upgrades:[site+'m.avif']});
  assert.deepEqual(imagePlan({image:'wardrobe/example.avif'},null,null,'hd',{base,cdn}),
    {small:[base+'wardrobe/example.avif'],upgrades:[]});
  assert.deepEqual(imagePlan({},null),{small:[],upgrades:[]});
});

test('a manifest cannot enable external access or escape the base directory', () => {
  for (const bad of ['../x','/x','//other.test/p','https://other.test','a/%2e%2e','a\\b','x#frag','x?query','a\nb'])
    assert.equal(localPath(bad),false);
  for (const bad of ['http://cdn.invalid','https://user@cdn.invalid','https://cdn.invalid?q=x'])
    assert.throws(()=>levels(row,'preview',{cdn:bad}));
});

test('photography styles resolve by the existing IDs without relying on the base index or PAGE3 display order', () => {
  const control = getLockControls().find(c => c.key === 'styleId');
  const source = selectSource({control},assert.fail);
  assert.equal(source.kind,'style');
  assert.equal(source.none,'style-none');
  assert.equal(source.random,'');
  const ids = source.items.map(item => item.id);
  assert.equal(ids.length,26);
  assert.deepEqual(new Set(Object.keys(styles)),new Set(ids));
  assert.deepEqual(getPhotographyStyleOptions().map(o => o.id),[source.none,...ids]);
  const root = base + 'visual-atlas/photography-v1/';
  for (const id of ids.toReversed()) {
    const {thumb,preview,hd} = styles[id];
    const plan = level => imagePlan({id,zh:'renamed'},null,null,level,{base});
    assert.deepEqual(plan('thumb'),{small:[root+thumb],upgrades:[]});
    assert.deepEqual(plan('preview'),{small:[root+thumb],upgrades:[root+preview]});
    assert.deepEqual(plan('hd'),{small:[root+thumb],upgrades:[root+hd,root+preview]});
  }
  for (const id of [source.none,source.random,'@random','unknown'])
    assert.deepEqual(imagePlan({id},null,null,'hd'),{small:[],upgrades:[]});
});

test('inventory checks all published mappings, allowing planned unillustrated options', () => {
  const report = inventory();
  assert.deepEqual(report.errors,[]);
  assert.equal(report.styles,26);
  assert.equal(report.frames,8);
  assert.equal(report.orbits,9);
  assert.equal(report.specifiedActions,58);
  assert.equal(report.accessories,12);
  assert.ok(!report.unlinkedFiles.some(path => path.includes('/action-v1/')));
  assert.equal(report.props,59);
  assert.ok(!report.unlinkedFiles.some(path => path.includes('/prop-v1/')));
  assert.equal(report.gestures,110);
  assert.ok(!report.unlinkedFiles.some(path => path.includes('/gesture-v1/')));
  assert.equal(report.heads,27);
  assert.ok(!report.unlinkedFiles.some(path => path.includes('/head-v1/')));
  assert.equal(report.angles,10);
  assert.equal(report.looks,174);
  assert.ok(!report.unlinkedFiles.some(path => path.includes('/looks-v1/')));
  assert.ok(!report.unlinkedFiles.some(path => path.includes('/angle-v1/')));
  assert.ok(!report.unlinkedFiles.some(path => path.includes('/orbit-v1/')));
  assert.ok(!report.unlinkedFiles.some(path => path.includes('/framing-v1/')));
  assert.equal(report.totals.preview.count,report.indexed+report.styles+report.frames+report.orbits+report.angles+report.heads+report.gestures+report.props+report.accessories+report.specifiedActions+report.looks);
  assert.ok(!report.unlinkedFiles.some(path => path.includes('/photography-v1/')));
  assert.ok(report.indexed>0);
  console.log('Image inventory',report.images,'missing artwork',report.missing.length,
    'duplicate groups',report.duplicates.length,'over targets',report.oversized.length,
    'review files',report.unlinkedFiles.length,'review keys',report.unlinkedKeys.length);
});

test('eight framing choices use square tiered photos in the editor and zoom', () => {
  const ids = getLockControls().find(c=>c.key==='framingId').options.map(o=>o.id);
  assert.equal(Object.keys(frames).length,8);
  for (const [id,row] of Object.entries(frames)) {
    assert.ok(ids.includes(id));
    const path = k => '/studio/visual-atlas/framing-v1/'+row[k];
    for (const [level,tiers] of [['thumb',[]],['preview',['preview']],['hd',['hd','preview']]]) {
      assert.deepEqual(imagePlan({id},null,null,level,{base:'/studio/'}),
        {small:[path('thumb')],upgrades:tiers.map(path)});
    }
  }
});

test('orbit photos cover all eight directions and companion without overriding none', () => {
  const options = getLockControls().find(c=>c.key==='orbitId').options;
  assert.deepEqual(Object.keys(orbits),options.filter(o=>o.zh!=='全無').map(o=>o.id));
  for (const [id,row] of Object.entries(orbits)) {
    const path = k => '/studio/visual-atlas/orbit-v1/'+row[k];
    for (const [level,tiers] of [['thumb',[]],['preview',['preview']],['hd',['hd','preview']]]) {
      assert.deepEqual(imagePlan({id},null,null,level,{base:'/studio/'}),
        {small:[path('thumb')],upgrades:tiers.map(path)});
    }
  }
});

test('all ten camera heights and tilts use their own thumbnails, previews and HD without a none image', () => {
  const options = getLockControls().find(c=>c.key==='angleId').options;
  assert.deepEqual(Object.keys(angles),options.filter(o=>o.zh!=='全無').map(o=>o.id));
  for (const [id,row] of Object.entries(angles)) {
    const path = k => '/studio/visual-atlas/angle-v1/'+row[k];
    for (const [level,tiers] of [['thumb',[]],['preview',['preview']],['hd',['hd','preview']]]) {
      assert.deepEqual(imagePlan({id},null,null,level,{base:'/studio/'}),
        {small:[path('thumb')],upgrades:tiers.map(path)});
    }
  }
});

test('head references resolve all three tiers by sheet and code, with mannequin fallback', () => {
  assert.deepEqual(Object.keys(heads), headCards.map(card => card.code));
  for (const [id, row] of Object.entries(heads)) {
    const image = 'head-gaze/head-'+id+'.webp';
    const url = tier => '/studio/visual-atlas/head-v1/'+row[tier];
    const plan = level => imagePlan({id,image}, {}, undefined, level, {base:'/studio/'});
    assert.deepEqual(plan('thumb'), {small:[url('thumb'),'/studio/'+image], upgrades:[]});
    assert.deepEqual(plan('preview').upgrades, [url('preview')]);
    assert.deepEqual(plan('hd').upgrades, [url('hd'),url('preview')]);
    assert.deepEqual(imagePlan({id,image:'other.webp'}, {}, undefined, 'hd').small, ['other.webp']);
  }
});

test('指定動作按需載入高清，回眸不回退至舊前踢圖', () => {
  for (const [id, files] of Object.entries(actions)) {
    const url = tier => '/studio/visual-atlas/action-v1/' + files[tier];
    const small = [url('thumb')];
    if (!['specified-standing-front-kick-hand-up', 'specified-walking'].includes(id)) small.push('/studio/reference/specified-actions/' + id + '.webp');
    for (const [level, tiers] of [['thumb', []], ['preview', ['preview']], ['hd', ['hd', 'preview']]]) {
      assert.deepEqual(imagePlan({id}, {}, undefined, level, {base:'/studio/'}), {small, upgrades:tiers.map(url)}, id);
    }
  }
});

test('59 款道具依正式 ID 分級載圖並保留原圖回退，全無與隨機不配圖', () => {
  const catalog = catalogFor(getLockControls());
  const model = modelFor({subjectCount:'1'}, 'single', catalog);
  const source = partSource('prop', model, catalog, assert.fail);
  assert.equal(source.items.length, 59);
  assert.deepEqual(new Set(Object.keys(props)), new Set(source.items.map(o => o.id)));
  for (const item of source.items) {
    assert.equal(squarePhotoKind(item), 'prop');
    assert.match(item.image, /^performance-atlas\/.+\.webp$/);
    const url = tier => base + 'visual-atlas/prop-v1/' + props[item.id][tier];
    const small = [url('thumb'), base + item.image];
    for (const [level, tiers] of [['thumb', []], ['preview', ['preview']], ['hd', ['hd', 'preview']]]) {
      assert.deepEqual(imagePlan(item, {}, undefined, level, {base}), {small, upgrades:tiers.map(url)}, item.id);
    }
  }
  for (const id of [source.none, source.random, 'C04', 'L11'])
    assert.deepEqual(imagePlan({id}, {}, undefined, 'hd'), {small:[], upgrades:[]});
});

test('walking and accessory poses show their own pictures without a missing-file fallback', () => {
  const walking = imagePlan({id:'specified-walking'}, undefined, undefined, 'preview');
  assert.ok([...walking.small, ...walking.upgrades].every(url => url.startsWith('visual-atlas/action-v1/')));
  assert.equal(squarePhotoKind({id:'acc-sling'}), 'prop');
  assert.ok(imagePlan({id:'acc-sling'}).small[0].startsWith('visual-atlas/prop-v1/thumb/'));
  assert.equal(squarePhotoKind({id:'accessory-random'}), undefined);
});
