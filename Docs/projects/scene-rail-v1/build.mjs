// 重建草圖：node Docs/projects/scene-rail-v1/build.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { SCENE_PLACES, SCENE_MODES } from '../../../webapp/src/features/page3/sceneEditor.js';
import { imagePlan, indexPath } from '../../../webapp/src/features/visualAtlas/imageSources.js';

const here = fileURLToPath(new URL('.', import.meta.url));
const webapp = fileURLToPath(new URL('../../../webapp/', import.meta.url));
const esbuild = createRequire(webapp + 'package.json')('esbuild');
const index = JSON.parse(readFileSync(webapp + 'public/' + indexPath, 'utf8'));

// 縮圖用相對路徑指回 webapp/public，草圖可以直接用瀏覽器開。
const base = '../../../webapp/public/';
const sized = level => Object.fromEntries(SCENE_PLACES.map(item => [item.id, Object.fromEntries(SCENE_MODES.map(mode => {
  const plan = imagePlan(item, index, item.special ? undefined : mode.id, level, { base });
  return [mode.id, (level === 'thumb' ? plan.small[0] : plan.upgrades.at(-1) || plan.small[0]) || ''];
}))]));
const images = sized('thumb');
const large = sized('preview');

const { outputFiles } = await esbuild.build({
  entryPoints: [here + 'sketch.js'], bundle: true, write: false, format: 'iife', charset: 'utf8', minify: true,
  loader: { '.json': 'json' }, define: { __IMAGES__: JSON.stringify(images), __LARGE__: JSON.stringify(large) },
});
const script = outputFiles[0].text.replaceAll('</script', '<\\/script');
writeFileSync(here + 'rail-sketch.html', readFileSync(here + 'template.html', 'utf8').replace('__SCRIPT__', () => script));
console.log('places', Object.keys(images).length, 'missing', Object.values(images).filter(row => !row['street-only']).length);
