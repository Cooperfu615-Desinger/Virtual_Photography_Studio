// 特殊穿搭的配件互動(Cooper 2027-01-01)。造型原句中的配件不追加第二件:
// 畫得出姿勢時,把那一段從穿搭移到手上;畫不出(近景、暫停)時穿搭原句不動。
// 規格:Docs/decisions/2026-12-31-outfit-interaction-sketch.md
import marks from '../../data/outfitAccessories.json' with { type: 'json' };

export const ACCESSORY_RANDOM_ID = 'acc-random';
export const ACCESSORY_GROUPS = Object.freeze(['包', '眼鏡', '帽子', '組合', '外套']);

const UP = ['standing', 'leaning', 'walking'];
// 毛帽、貝雷帽沒有帽簷。
const BRIMLESS = /beanie|beret|skullcap/;
const entry = (id, group, zh, hands, families, need, bags, text, extra = {}) =>
  Object.freeze({ id, group, zh, hands, families, need, bags, text, ...extra });

// text 回傳片段時接成「She has …」;以 She／Her 開頭則是完整句。
export const ACCESSORY_POSES = Object.freeze([
  entry('acc-carry', '包', '單手提包垂在身側', 1, UP, 'bag', ['hand', 'clutch', 'shoulder', 'backpack'], o => `one hand carrying her ${o.bag} low at her side`),
  entry('acc-strap', '包', '手扶肩帶', 1, null, 'bag', ['shoulder', 'cross', 'backpack'], o => `one hand holding the strap of her ${o.bag} at the shoulder`),
  entry('acc-front', '包', '雙手提包在身前', 2, ['standing', 'leaning'], 'bag', ['hand'], o => `both hands holding the handle of her ${o.bag} in front of her thighs`),
  entry('acc-sling', '包', '包甩在肩後', 1, ['standing', 'walking'], 'bag', ['hand', 'shoulder', 'backpack'], o => `Her raised fist grips the top strap of her ${o.bag} above her shoulder, and the bag hangs down her back.`),
  entry('acc-lap', '包', '抱包在腿上', 2, ['sitting'], 'bag', null, o => `She sits on a low stool with her knees together. Her ${o.bag} rests on top of her thighs, and both of her arms wrap around it, hugging it against her stomach.`, { replacesPose: true }),
  entry('acc-elbow', '包', '手肘撐在包上', 1, ['sitting'], 'bag', null, o => `one elbow resting on top of her ${o.bag} beside her`),
  entry('acc-floor', '包', '包放在腳邊', 0, ['squatting', 'sitting'], 'bag', null, o => `her ${o.bag} set down on the ground beside her feet`),
  entry('acc-glasses', '眼鏡', '手拿眼鏡', 1, null, 'glasses', null, o => `Her eyes are uncovered and clearly visible. She holds her folded ${o.glasses} in one hand at chest height.`),
  entry('acc-pushup', '眼鏡', '眼鏡推到頭頂', 0, null, 'glasses', null, o => `her ${o.glasses} pushed up to rest on top of her head`),
  entry('acc-brim', '帽子', '手扶帽簷', 1, null, 'hat', null, o => `one hand touching the brim of her ${o.hat}`),
  entry('acc-hathold', '帽子', '摘帽拿在身側', 1, UP, 'hat', null, o => `one hand holding her ${o.hat}${BRIMLESS.test(o.hat) ? '' : ' by the brim'} beside her thigh, taken off her head`),
  entry('acc-baghat', '組合', '一手提包、一手扶帽', 2, ['standing', 'walking'], 'both', ['hand', 'clutch', 'shoulder', 'backpack'], o => `one hand carrying her ${o.bag} low at her side, the other hand touching the brim of her ${o.hat}`),
  entry('acc-shoulder', '外套', '滑下一邊肩膀', 0, null, 'coat', null, o => `her ${o.coatName} slipped off one shoulder, resting at the upper arm`),
  entry('acc-coatopen', '外套', '雙手拉開衣襟', 2, null, 'coat', null, o => `both hands holding the front edges of her ${o.coatName} open`),
]);

const BY_ID = new Map(ACCESSORY_POSES.map(item => [item.id, item]));

export function accessoryMarkFor(outfitId) {
  return marks[String(outfitId || '').replace(/:(a|b)$/, '')] || null;
}

// 儲存值:「id」或「id:第幾個包:left|right」。
export function parseAccessoryPose(value) {
  const [id = '', bag = '', hand = ''] = String(value || '').split(':');
  if (id !== ACCESSORY_RANDOM_ID && !BY_ID.has(id)) return null;
  return { id, bag: /^\d$/.test(bag) ? Number(bag) : 0, hand: ['left', 'right'].includes(hand) ? hand : '' };
}

export const formatAccessoryPose = ({ id, bag = 0, hand = '' }) => (bag || hand ? `${id}:${bag || 0}${hand ? `:${hand}` : ''}` : id);

export const isAccessoryPoseValue = value => Boolean(parseAccessoryPose(value));

export function accessoryBags(item, mark) {
  return (mark?.bags || []).filter(bag => !item.bags || item.bags.includes(bag.type));
}

export function accessoryAvailable(item, mark) {
  if (!mark) return false;
  if (item.need === 'bag') return accessoryBags(item, mark).length > 0;
  if (['acc-brim', 'acc-baghat'].includes(item.id) && BRIMLESS.test(mark.hat)) return false;
  if (item.id === 'acc-hathold' && mark.hatFixed) return false;
  if (item.need === 'both') return accessoryBags(item, mark).length > 0 && Boolean(mark.hat);
  return Boolean(mark[item.need]);
}

const FAMILY_ZH = { standing: '站姿', leaning: '倚靠', walking: '走路', sitting: '坐姿', squatting: '蹲姿' };
// 走路的動作分類仍是站姿;配件的適用條件要分開看。
const familyOf = action => (action.id === 'specified-walking' ? 'walking' : action.family);
const looksBack = action => (action?.clauses || []).some(clause => clause.en === LOOK_BACK_ARMS);
const LOOK_BACK_ARMS = 'both arms hanging naturally at her sides';
const WALK_ARMS = 'her arms swinging loosely';

/** 空字串代表可用;否則是停用或暫停的原因。action 是已解析的指定動作。 */
export function accessoryReason(item, action) {
  if (!action?.clauses) return '要搭配指定動作';
  if (action.family === 'lying') return '躺姿不適用';
  if (item.families && !item.families.includes(familyOf(action))) return '需' + item.families.map(key => FAMILY_ZH[key]).join('或');
  if (item.hands && action.hands?.mode !== 'free' && !(item.id === 'acc-sling' && looksBack(action))) return '這個姿勢的手已固定';
  return '';
}

/** 依造型與動作決定這次的互動。隨機只抽一次;不可用時回傳 null,穿搭原句不動。 */
export function resolveAccessoryPose(value, outfitId, action, random = Math.random) {
  const choice = parseAccessoryPose(value);
  const mark = accessoryMarkFor(outfitId);
  if (!choice || !mark) return null;
  let item = BY_ID.get(choice.id);
  if (choice.id === ACCESSORY_RANDOM_ID) {
    const pool = ACCESSORY_POSES.filter(option => accessoryAvailable(option, mark) && !accessoryReason(option, action));
    item = pool.length ? pool[Math.min(pool.length - 1, Math.floor(random() * pool.length))] : null;
  }
  if (!item || !accessoryAvailable(item, mark) || accessoryReason(item, action)) return null;

  const bags = accessoryBags(item, mark);
  const bag = bags[choice.bag] || bags[0];
  let text = item.text({ bag: bag?.name || bag?.en, glasses: mark.glasses, hat: mark.hat, coatName: mark.coatName });
  if (item.hands === 1 && choice.hand) {
    text = text.replace('one hand', `her ${choice.hand} hand`).replace('raised fist', `raised ${choice.hand} fist`)
      .replace('one elbow', `her ${choice.hand} elbow`);
  }
  if (!/^(She|Her) /.test(text)) text = `She has ${text}.`;

  const moved = [
    ['bag', 'both'].includes(item.need) && bag.en,
    item.need === 'glasses' && mark.glasses,
    item.id === 'acc-hathold' && mark.hat,
    item.need === 'coat' && mark.coat,
  ].filter(Boolean);
  const rewrites = item.hands ? [
    [LOOK_BACK_ARMS, 'her free arm hanging naturally at her side'],
    [`, ${WALK_ARMS}`, item.hands === 1 ? ', her free arm swinging loosely' : ''],
    [` with ${WALK_ARMS}`, item.hands === 1 ? ' with her free arm swinging loosely' : ''],
  ] : [];
  return Object.freeze({ id: item.id, zh: item.zh, group: item.group, hands: item.hands, text, moved, rewrites,
    replacesPose: Boolean(item.replacesPose) });
}

/** 把互動接在姿勢句後;佔用手臂時改寫原句的手臂子句。 */
export function applyAccessoryToPose(poseText, accessory) {
  if (!accessory) return poseText;
  if (accessory.replacesPose) return accessory.text;
  const base = accessory.rewrites.reduce((text, [from, to]) => text.replace(from, to), String(poseText || ''));
  return [base, accessory.text].filter(Boolean).join(' ');
}

const escapePattern = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** 從穿搭文字移走已拿在手上的片段。帽子寫在「under a …」內時,連介詞一起移除。 */
export function removeMovedAccessories(outfitText, moved = []) {
  return moved.reduce((text, part) => {
    const source = escapePattern(part);
    return text
      .replace(new RegExp(` under an? ${source}`, 'i'), '')
      .replace(new RegExp(`(, )${source}(?=[,.]|$)`, 'i'), '')
      .replace(new RegExp(`${source}, `, 'i'), '')
      .replace(new RegExp(source, 'i'), '');
  }, String(outfitText || '')).replace(/\s+([,.])/g, '$1').replace(/\s{2,}/g, ' ');
}
