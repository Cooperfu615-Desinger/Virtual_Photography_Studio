// 產生背景人物操作草圖。用法:node Docs/projects/scene-background-people/build-sketch.mjs
import fs from 'node:fs';
import { buildPage3WorldScenePrompt as build } from '../../../webapp/src/lib/page3WorldScene.js';
import { WORLD_SCENE_LOCATIONS as W, SPECIAL_SCENE_LOCATIONS as X } from '../../../webapp/src/data/page3WorldScenes.js';
import { TYPES, NO_PEOPLE, typeOf } from './pools.mjs';

const MARK = 'An everyday flow of people through the space.';
const here = new URL('.', import.meta.url);
const locations = [...W, ...X].map((l) => {
  const special = l.id.startsWith('special-');
  const base = { [special ? 'specialLocation' : 'worldLocation']: l.id, ...(special ? {} : { sceneMode: 'street-only' }) };
  const prompt = (person) => build({ ...base, crowd: 'everyday', ...(person && { person: { source: 'default' } }) });
  return { id: l.id, zh: l.labelZh, type: typeOf(l.id), none: typeOf(l.id) ? '' : (NO_PEOPLE[l.id] || '廢墟固定沒有人'), on: prompt(true), off: prompt(false) };
});
const data = JSON.stringify({ locations, TYPES, MARK }).replace(/</g, '\\u003c');
fs.writeFileSync(new URL('background-sketch.html', here), fs.readFileSync(new URL('template.html', here), 'utf8').replace('__DATA__', () => data));
const count = {};
for (const l of locations) count[l.type || 'none'] = (count[l.type || 'none'] || 0) + 1;
console.log(locations.length, count, 'missing marker', locations.filter((l) => l.type && (!l.on.includes(MARK) || !l.off.includes(MARK))).map((l) => l.id));
