import test from 'node:test';
import assert from 'node:assert/strict';
import { getLockControls, buildLocksFromPrompt, generatePrompts } from '../engine.js';
import { catalogFor, changeModel, fieldsFor } from './performanceCatalog.js';
import { preparePerformance } from './performanceProjection.js';
import { gestureText } from './performanceGestures.js';
import { serializeFavoritePrompt, deserializeFavoritePrompt } from '../../features/saved-cards/cardCodec.js';

const controls = getLockControls();
const catalog = catalogFor(controls);
const item = code => catalog.gesture.find(g => g.code === code);
const text = (code, settings = {}, rule = {}) => gestureText(item(code), { used: 'right', ...settings }, rule);

test('B05 retains the original hand surface by default and B09 supports the jaw', () => {
  assert.match(text('B05'), /back of her right hand.*palm facing outward/);
  assert.equal(text('B05'), text('B05', { cheekSide: 'back' }));
  assert.match(text('B05', { cheekSide: 'palm' }), /right palm.*cheek.*temple/);
  assert.match(text('B09'), /heel of her right palm.*jaw.*supporting/);
  assert.deepEqual(fieldsFor('gesture', item('B05'), {}).cheekSide[1].map(([, v]) => v), ['back', 'palm']);
  const locks = changeModel({ specifiedActionId: 'specified-standing-natural', subjectCount: '1' },
    'single', { gesture: { id: item('B05').id, cheekSide: 'palm', hand: 'right' } }, catalog);
  const model = preparePerformance(locks, controls).single;
  assert.equal(model.active.gesture.used, 'right');
  const p = generatePrompts(1, locks, [], { random: () => .35 })[0];
  const saved = deserializeFavoritePrompt(serializeFavoritePrompt(p));
  assert.equal(saved.grokPrompt, p.grokPrompt);
  assert.equal(buildLocksFromPrompt(saved).performance.single.gesture.cheekSide, 'palm');
});

test('first batch hand ownership, frame corners, wrist, collar and chain details', () => {
  assert.match(text('A05', { wrist: 'behind her back' }), /behind her back.*wrist crease/);
  assert.match(text('A06'), /palm facing upward.*opposite elbow/);
  assert.match(text('B01',{touch:'hovering close'}), /hovering just short of.*lower lip/);
  assert.match(text('D03'), /right thumb.*closed OK ring/);
  assert.match(text('E04'), /upper left.*lower right.*thumb tip.*opposite index fingertip/);
  assert.match(text('F01'), /right thumb and index finger.*collar edge/);
  assert.match(text('F01', { count: 'both', used: 'both' }), /^both hands.*different collar edge/);
  assert.match(text('F03'), /cuff.*opposite wrist/);
  assert.match(text('G03', { grip: 'lifted' }, { layer: 'neck2' }), /lifting.*pendant.*second necklace/);
  assert.match(text('G04', {}, { layer: 'neck3' }), /third necklace chain/);
  assert.match(text('H06'), /left palm.*right arm.*palm down/);
});

test('detail fields resolve to one instruction and never import arbitrary saved strings', () => {
  assert.match(text('A08',{pocket:'jacket pocket'}), /right thumb.*jacket pocket.*four fingers/);
  assert.match(text('B02',{touch:'firm contact'}), /pressed against the right corner/);
  assert.match(text('C01',{bundle:'a full lock', hair:'at her shoulder'}), /full lock of hair at her shoulder/);
  assert.match(text('D01',{palm:'back of hand forward'}), /back of the hand facing forward/);
  assert.match(text('D02',{palm:'palm forward'}), /palms facing forward/);
  for (const code of ['B06','B08','E03']) {
    const phrase = text(code,{cover:'eyes visible between fingers'});
    assert.match(phrase,/both eyes show/);
    assert.doesNotMatch(phrase,/fingers together|shielding/);
  }
  assert.match(text('G01',{touch:'hovering close'},{side:'right'}),/hovering just short of the earring at her right earlobe/);
  assert.match(text('G05',{}, {layer:'neck3'}),/third layer/);
  for (const code of ['C01','D01','A08','G03']) {
    const fields = fieldsFor('gesture',item(code),{});
    assert.equal(text(code,Object.fromEntries(Object.keys(fields).map(k=>[k,'unreviewed']))),text(code));
  }
});
