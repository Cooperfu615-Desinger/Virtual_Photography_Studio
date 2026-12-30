// 產生背景人物出圖對照字句。用法:node Docs/projects/scene-background-people/make-prompts.mjs
import { buildPage3WorldScenePrompt as build } from '../../../webapp/src/lib/page3WorldScene.js';

const OLD = 'An everyday flow of people through the space.';
const TAIL = ' Their ages, clothes and walking directions differ, under the same ambient light, and none of them blocks her face.';
const SCENES = [
  ['street', { sceneMode: 'street-only', worldLocation: 'taipei-ximending-red-house-pedestrian' },
    'People share the street at different depths: an office worker in a loosened white shirt passes close to the camera, partly cropped at the frame edge; two students share a bottled drink beside a storefront in the middle distance; an older shopper with canvas bags waits farther back.' + TAIL],
  ['platform', { specialLocation: 'special-subway-platform' },
    'People share the platform at different depths: a commuter with a black backpack walks past close to the camera, slightly motion-blurred and partly cropped at the frame edge; a woman in a beige coat checks her phone by the platform marking in the middle distance; a small group in mixed work clothes queues farther along the platform.' + TAIL],
  ['bookshop', { specialLocation: 'special-secondhand-bookshop' },
    'People share the shop at different depths: a customer in a grey cardigan reaches for a high shelf close to the camera, partly cropped at the frame edge; a student crouches in the aisle reading a paperback in the middle distance; the elderly shop owner in a knit vest sorts a stack of books behind the counter.' + TAIL],
];

export const prompts = SCENES.flatMap(([name, profile, rich]) => {
  const base = build({ ...profile, crowd: 'everyday', person: { source: 'default' } });
  if (!base.includes(OLD)) throw new Error(`${name}: missing crowd sentence`);
  const anchor = 'at a natural scale, with the same perspective and ambient light.';
  if (!base.includes(anchor)) throw new Error(`${name}: missing person anchor`);
  return [
    [`${name}-A-current`, base],
    [`${name}-B-rich`, base.replace(OLD, rich)],
    [`${name}-C-rich-early`, base.replace(` ${OLD}`, '').replace(anchor, `${anchor} ${rich}`)],
  ];
});

console.log(JSON.stringify(prompts));
