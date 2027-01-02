import accessories from './accessoryImages.json' with { type: 'json' };
import actions from './actionImages.json' with { type: 'json' };
import appearance from './appearance.json' with { type: 'json' };
import looks from './lookImages.json' with { type: 'json' };
import props from './propImages.json' with { type: 'json' };
import gestures from './gestureImages.json' with { type: 'json' };
import heads from './headImages.json' with { type: 'json' };
import angles from './angleImages.json' with { type: 'json' };
import orbits from './orbitImages.json' with { type: 'json' };
import frames from './framingImages.json' with { type: 'json' };
import styles from './styleImages.json' with { type: 'json' };

export const appearanceFile = id => Object.hasOwn(appearance, id) ? appearance[id] : undefined;
export const hasStyleImage = id => Object.hasOwn(styles, id);

// Only deployment configuration can supply a CDN. Index entries never select an origin.
export const bundle = 'visual-atlas/v2.0.0/';
export const indexPath = bundle + 'index.json';
export const hairRoot = 'visual-atlas/hair-v1/';
export const framingRoot = 'visual-atlas/framing-v1/';
export const orbitRoot = 'visual-atlas/orbit-v1/';
export const lookRoot = 'visual-atlas/looks-v1/';
export const hasLookImage = id => Object.hasOwn(looks, id);
export const angleRoot = 'visual-atlas/angle-v1/';
export const actionRoot = 'visual-atlas/action-v1/';
export const hasActionImage = id => Object.hasOwn(actions, id);
export const propRoot = 'visual-atlas/prop-v1/';
export const gestureRoot = 'visual-atlas/gesture-v1/';
export const headRoot = 'visual-atlas/head-v1/';
const squareSources = {
  // 配件互動和道具共用 prop-v1 與同一種卡片;清單分檔,重建道具圖鑑不會蓋掉。
  prop: {root: propRoot, images: {...props, ...accessories}},
  gesture: {root: gestureRoot, images: gestures},
  head: {root: headRoot, images: heads},
  framing: {root: framingRoot, images: frames},
  orbit: {root: orbitRoot, images: orbits},
  angle: {root: angleRoot, images: angles},
};
// The editor owns the hand choices. A missing choice uses the catalog default.
function squareKey(item) {
  const id = item?.id;
  if (id === 'gesture-v2-b05') return id + (item.cheekSide === 'palm' ? '/palm' : '/back');
  if (id === 'gesture-v2-f01') return id + (item.count === 'both' ? '/both' : '/one');
  return id;
}
export function squarePhotoKind(item) {
  const id = squareKey(item);
  // Head codes are local to the reference sheet, not global catalog IDs.
  if (Object.hasOwn(heads, id)) return item.image === 'head-gaze/head-'+id+'.webp' ? 'head' : undefined;
  return Object.keys(squareSources).find(kind => Object.hasOwn(squareSources[kind].images, id));
}
export const styleRoot = 'visual-atlas/photography-v1/';
export const assetKey = (id, variant) => variant ? id + '/' + variant : id;
export const targetsKiB = { thumb: 10, preview: 35, hd: 180 };

export function localPath(value) {
  return typeof value === 'string' && value.length > 0 && value.trim() === value &&
    !Array.from(value).some(c => c.charCodeAt(0) < 32) &&
    !/[\\:?#%]/.test(value) &&
    value.split('/').every(part => part && part !== '..' && part !== '.');
}

function remoteRoot(value) {
  if (!value) return '';
  const url = new URL(value);
  if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash)
    throw new Error('Invalid atlas CDN base');
  return url.href.replace(/\/?$/, '/');
}

export function levels(row, level = 'thumb', {base = '', cdn = ''} = {}, root = bundle) {
  const order = ['hd', 'preview', 'thumb', 'old'];
  const paths = [];
  for (const tier of order.slice(order.indexOf(level))) {
    const file = row?.[tier];
    if (!localPath(file)) continue;
    const path = tier === 'old' ? file : root + file;
    if (cdn && (tier === 'hd' || tier === 'preview')) paths.push(remoteRoot(cdn) + path);
    paths.push(base + path);
  }
  return [...new Set(paths)];
}

export function hairPaths(file, detail, base, legacy) {
  if (!localPath(file)) return [];
  return [detail && base + hairRoot + 'hd/' + file, base + hairRoot + 'thumb/' + file, legacy].filter(Boolean);
}

export function imagePlan(item, index, variant, level, config = {}) {
  if (hasActionImage(item?.id)) {
    const row = actions[item.id];
    const small = levels(row, 'thumb', config, actionRoot);
    // The previous mannequin for the look-back pose depicts a kick. Walking never had one.
    if (!['specified-standing-front-kick-hand-up', 'specified-walking'].includes(item.id))
      small.push((config.base || '') + 'reference/specified-actions/' + item.id + '.webp');
    return {small, upgrades: levels(row, level, config, actionRoot).filter(url => !small.includes(url))};
  }
  const kind = squarePhotoKind(item);
  if (kind || hasLookImage(item?.id)) {
    const {root, images} = kind ? squareSources[kind] : {root: lookRoot, images: looks};
    const row = images[squareKey(item)];
    const small = levels(row, 'thumb', config, root);
    if ((!kind || kind === 'head' || kind === 'gesture' || kind === 'prop') && localPath(item.image)) small.push((config.base || '') + item.image);
    return {small, upgrades: levels(row, level, config, root).filter(url => !small.includes(url))};
  }
  const file = appearanceFile(item?.id);
  if (file) {
    const root = (config.base || '') + 'visual-atlas/appearance-v1/';
    return {small: [root + 'thumb/' + file + '.webp'],
      upgrades: level === 'thumb' ? [] : [root + 'hd/' + file + '.webp']};
  }
  if (item?.image && localPath(item.image))
    return {small: [(config.base || '') + item.image], upgrades: []};
  const style = hasStyleImage(item?.id);
  const row = style ? styles[item.id] : index?.[assetKey(item?.sourceLocationId || item?.id, variant ?? item?.atlasVariant)];
  const root = style ? styleRoot : bundle;
  const small = levels(row, 'thumb', config, root);
  return {small, upgrades: levels(row, level, config, root).filter(url => !small.includes(url))};
}
