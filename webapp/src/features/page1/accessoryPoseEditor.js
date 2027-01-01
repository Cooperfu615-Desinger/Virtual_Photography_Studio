// B 神情姿態「道具」欄裡的配件互動。選值規則在這裡,引擎規則在 engine/accessoryPose.js。
import { ACCESSORY_POSES, ACCESSORY_RANDOM_ID, accessoryAvailable, accessoryBags, accessoryMarkFor,
  accessoryReason, formatAccessoryPose, parseAccessoryPose } from '../../lib/engine/accessoryPose.js';

const GLYPHS = { 包: '包', 眼鏡: '鏡', 帽子: '帽', 組合: '雙', 外套: '衣' };
const BAG_ZH = { hand: '手提包', shoulder: '肩背包', cross: '斜背包', backpack: '後背包', clutch: '手拿包' };
const STANDING = 'specified-standing-natural';
const RANDOM_ITEM = { id: ACCESSORY_RANDOM_ID, zh: '配件隨機', glyph: '配', group: '配件・包', hands: 1 };
const handsText = item => (item.hands ? ['', '單手', '雙手'][item.hands] : '不佔手');

const drop = previous => {
  if (!('accessoryPose' in previous)) return previous;
  const next = { ...previous };
  delete next.accessoryPose;
  return next;
};
const dropAfter = apply => apply && (previous => drop(apply(previous)));

/** propPatch(previous) 把一般道具清成全無;standing(previous) 加上自然站姿。 */
export function withAccessoryPoses(ctx, model, { clearProp, addStanding }) {
  const outfitId = ctx.locks.specialOutfitId;
  const choice = parseAccessoryPose(ctx.locks.accessoryPose);
  const randomOutfit = outfitId === 'random';
  const mark = accessoryMarkFor(outfitId);
  const cat = model.cats.find(entry => entry.id === 'prop');
  if (!cat || (!choice && !mark && !randomOutfit)) return model;

  const actionRandom = ctx.locks.specifiedActionId === 'random';
  const needsAction = !actionRandom && !ctx.action && !ctx.actionPause;
  const reasonFor = item => (actionRandom ? '' : accessoryReason(item, ctx.action));
  const offered = mark ? ACCESSORY_POSES.filter(item => accessoryAvailable(item, mark)) : [];
  const items = (offered.length || randomOutfit ? [RANDOM_ITEM, ...offered] : []).map(item => {
    if (item.id === ACCESSORY_RANDOM_ID) return { ...item, reason: '' };
    // 還沒指定動作時,站姿可用的項目改用詢問「一起加上」,不停用。
    const standingOk = needsAction && (!item.families || item.families.includes('standing'));
    return { ...item, zh: `${item.zh}・${handsText(item)}`, glyph: GLYPHS[item.group], group: `配件・${item.group}`, reason: standingOk ? '' : reasonFor(item) };
  });

  const active = choice && ['', 'none', undefined].includes(ctx.locks.propId);
  const picked = active ? items.find(item => item.id === choice.id) : null;
  const known = active ? (choice.id === ACCESSORY_RANDOM_ID ? RANDOM_ITEM : ACCESSORY_POSES.find(item => item.id === choice.id)) : null;

  const pick = id => {
    const item = items.find(entry => entry.id === id);
    const apply = previous => ({ ...clearProp(previous), accessoryPose: id });
    if (needsAction && (id === ACCESSORY_RANDOM_ID || !item.families || item.families.includes('standing'))) {
      return { row: 'prop', ask: '配件互動要搭配動作。一起加上「自然站姿」嗎？', yes: '一起加上', apply: previous => apply(addStanding(previous, STANDING)) };
    }
    return { row: 'prop', apply };
  };

  const cats = model.cats.map(entry => {
    if (entry !== cat) return entry;
    return { ...entry, items: [...items, ...entry.items], value: known ? choice.id : entry.value,
      randomOn: known ? '' : entry.randomOn,
      pick: id => {
        if (items.some(item => item.id === id)) return pick(id);
        const result = entry.pick(id);
        return result.apply ? { ...result, apply: dropAfter(result.apply) } : result;
      } };
  });

  let reason = '';
  if (known) {
    if (!randomOutfit && !mark) reason = '需要有這類配件的特殊穿搭';
    else if (!randomOutfit && known !== RANDOM_ITEM && !accessoryAvailable(known, mark)) reason = '這套造型沒有這個配件';
    else if (known !== RANDOM_ITEM) reason = reasonFor(known);
  }
  const bags = known && mark && known !== RANDOM_ITEM && ['bag', 'both'].includes(known.need) ? accessoryBags(known, mark) : [];

  const rows = model.rows.map(row => {
    if (row.id === 'prop' && known) {
      return { id: 'prop', label: '道具', glyph: picked?.glyph || GLYPHS[known.group] || '配', name: known.zh, item: { id: known.id, zh: known.zh },
        note: '配件互動', reason, state: reason ? 'paused' : 'on', lockable: false, canRandom: false, remove: drop, random: drop,
        accessory: {
          hands: known !== RANDOM_ITEM && known.hands === 1 ? [['', '原款'], ['left', '左手'], ['right', '右手']]
            .map(([hand, zh]) => ({ id: formatAccessoryPose({ ...choice, hand }), zh })) : [],
          bags: bags.length > 1 ? bags.map((bag, index) => ({ id: formatAccessoryPose({ ...choice, bag: index }), zh: BAG_ZH[bag.type] })) : [],
          value: formatAccessoryPose(choice),
        } };
    }
    if (row.id === 'prop') return { ...row, remove: dropAfter(row.remove), random: dropAfter(row.random) };
    if (row.id === 'gesture' && known && !reason && known.hands && row.state !== 'off') {
      return { ...row, state: 'paused', reason: '手部正在配件互動' };
    }
    return row;
  });

  return { ...model, rows, cats, bulk: model.bulk.map(action => ({ ...action, apply: dropAfter(action.apply) })) };
}
