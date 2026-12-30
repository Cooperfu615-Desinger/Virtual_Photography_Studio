// 依地點類型抽背景路人,寫成前景局部、中景、遠景三層。同一個 seed 得到同一批人。
import { BYSTANDER_TYPES, PRIVATE_PLACES, bystanderType } from '../data/page3Bystanders.js';

export const BUSY_CROWDS = ['few', 'everyday', 'packed'];
// [中景人數, 遠景人數];只在遠景時另用 FAR_ONLY。
const COUNTS = { few: [1, 0], everyday: [2, 1], packed: [3, 2] };
const FAR_ONLY = { few: 1, everyday: 2, packed: 3 };

export function bystanderPausedReason(profile, key, locationId) {
  if (!profile[key]) return '';
  if (PRIVATE_PLACES[locationId] && (key === 'crowdPosition' || BUSY_CROWDS.includes(profile[key]))) return '私人房間不放路人';
  if (key !== 'crowdPosition') return '';
  if (locationId?.startsWith('special-ruins-')) return '廢墟固定沒有人';
  if (!BUSY_CROWDS.includes(profile.crowd)) return '人潮選了有人時才寫入';
  if (profile.sceneMode === 'aerial-high-view' && profile[key] !== 'far') return '高視角只看得到遠景';
  return '';
}

function pick(list, count, seed, salt) {
  let state = (seed * 2654435761 + salt * 40503) >>> 0;
  const rest = [...list];
  return Array.from({ length: Math.min(count, rest.length) }, () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return rest.splice((state >>> 16) % rest.length, 1)[0];
  });
}

export function pickBystanders(profile, locationId) {
  const type = locationId && BYSTANDER_TYPES[bystanderType(locationId)];
  if (!type || !BUSY_CROWDS.includes(profile.crowd)) return null;
  const position = profile.sceneMode === 'aerial-high-view' ? 'far' : profile.crowdPosition || 'mid';
  const [mids, fars] = position === 'far' ? [0, FAR_ONLY[profile.crowd]] : COUNTS[profile.crowd];
  const seed = profile.crowdSeed || 1;
  return {
    near: position === 'near' ? pick(type.near, 1, seed, 1) : [],
    mid: pick(type.mid, mids, seed, 2),
    far: pick(type.far, fars, seed, 3),
    packed: profile.crowd === 'packed',
  };
}

const join = items => (items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')}, and ${items.at(-1)}`);
const capital = text => text.charAt(0).toUpperCase() + text.slice(1);
const english = entries => join(entries.map(entry => entry[1]));

export function bystanderText(profile, locationId, hasPerson) {
  const picked = pickBystanders(profile, locationId);
  if (!picked) return '';
  const { near, mid, far, packed } = picked;
  return [
    hasPerson && 'She is the main subject, in sharp focus and the closest complete figure to the camera.',
    near.length && `Only ${near[0][1]}, blurred and partly cut off, enters one side of the frame.`,
    mid.length && (hasPerson
      ? `Behind her, ${english(mid)}, ${mid.length > 1 ? 'all ' : ''}smaller and softer than her.`
      : `${capital(english(mid))}.`),
    far.length && `${mid.length ? 'Farther back' : hasPerson ? 'Far behind her' : 'In the distance'}, ${english(far)}.`,
    packed && 'The space is crowded with people.',
  ].filter(Boolean).join(' ');
}
