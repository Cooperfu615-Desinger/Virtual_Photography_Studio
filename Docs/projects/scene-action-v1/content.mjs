// 草圖的新增選項。en 是要寫進 Prompt 的句子；at 是可用地點（未寫＝都可用）。
const INDOOR = ['special-japanese-washitsu','special-ruins-cement-factory','special-boutique-hotel-room','special-japanese-classroom','special-secondhand-bookshop','special-japanese-lawson-interior','special-self-service-laundry','special-subway-platform','special-commuter-train','special-wooden-library','special-american-diner','special-opera-house','special-live-house-backstage','special-ruins-school','special-ruins-hospital','special-ruins-hotel'];
const sp = (...names) => names.map(n => 'special-' + n);
export const INDOOR_IDS = INDOOR;
export const ACTIONS = [
  { id: 'walk-look-back', zh: '走路回頭', where: 'any', en: 'She is mid-step and turns her head back over one shoulder' },
  { id: 'pause-look-around', zh: '停下來四處看', where: 'any', en: 'She has paused mid-walk and looks around, weight resting on one leg' },
  { id: 'wait-lean-wall', zh: '靠牆等人', where: 'any', en: 'She leans one shoulder against a nearby wall as if waiting for someone, arms relaxed' },
  { id: 'check-phone', zh: '低頭看手機', where: 'any', en: 'She stands looking down at the phone in her hand, absorbed in it' },
  { id: 'fix-hair', zh: '撥頭髮', where: 'any', en: 'She tucks a loose strand of hair behind her ear without posing' },
  { id: 'walk-coffee', zh: '拿著咖啡走', where: 'any', en: 'She walks at an easy pace holding a takeaway coffee cup' },
  { id: 'crouch-look', zh: '蹲下看腳邊', where: 'any', en: 'She crouches to look at something small near her feet' },
  { id: 'umbrella', zh: '撐傘走', where: 'outdoor', en: 'She walks under an open umbrella held loosely in one hand' },
  { id: 'rail-gaze', zh: '扶欄杆遠眺', at: ['taipei-xiangshan-city-night-overlook','seoul-han-river-bridge-cityscape','paris-seine-bridge-railing','new-york-brooklyn-bridge-view','london-westminster-big-ben-riverbank','hallstatt-lakeside-village-overlook','tokyo-meguro-river-cherry-tunnel', ...sp('lakeside-boardwalk','rooftop-skyline','opera-house')], en: 'She rests both forearms on the railing and takes in the view' },
  { id: 'browse-book', zh: '翻書', at: sp('secondhand-bookshop','wooden-library'), en: 'She stands leafing through an open book taken from the nearby shelves' },
  { id: 'pick-drink', zh: '挑飲料', at: sp('japanese-lawson-interior'), en: 'She reaches into the drinks cooler, choosing a bottle' },
  { id: 'wait-laundry', zh: '坐著等洗衣', at: sp('self-service-laundry'), en: 'She sits sideways on a chair facing the turning washers, chin resting on one hand' },
  { id: 'hold-strap', zh: '拉著吊環', at: sp('commuter-train'), en: 'She stands holding a hanging strap, swaying slightly with the carriage' },
  { id: 'wait-train', zh: '等車探頭看', at: sp('subway-platform'), en: 'She waits behind the platform line and leans slightly to look down the track' },
  { id: 'booth-drink', zh: '卡座喝飲料', at: sp('american-diner'), en: 'She sits in a booth sipping a drink through a straw, elbows on the table' },
  { id: 'pour-tea', zh: '跪坐倒茶', at: sp('japanese-washitsu'), en: 'She kneels on the tatami beside the low table, pouring tea' },
  { id: 'bed-edge', zh: '坐在床沿', at: sp('boutique-hotel-room'), en: 'She sits on the edge of the bed with her hands resting beside her' },
  { id: 'desk-chin', zh: '托腮坐課桌', at: sp('japanese-classroom'), en: 'She sits at a school desk with her chin in one hand' },
  { id: 'pool-feet', zh: '坐池邊踢水', at: sp('resort-pool'), en: 'She sits on the pool edge with her feet stirring the water' },
  { id: 'shore-walk', zh: '踩水走', at: sp('clear-bay-rocky-shore','lakeside-boardwalk').slice(0, 1), en: 'She steps carefully through the shallow water, arms slightly out for balance' },
  { id: 'dune-walk', zh: '赤腳走沙丘', at: sp('wind-rippled-dunes'), en: 'She walks barefoot along the dune ridge, leaving footprints behind' },
];
export const GAZES = [
  { id: 'camera', zh: '看向鏡頭', en: 'Her eyes meet the camera with a relaxed, unforced look' },
  { id: 'away', zh: '沒看鏡頭', en: 'Her attention is on something outside the frame and she does not look at the camera' },
  { id: 'profile', zh: '側臉', en: 'Her face is seen in profile' },
  { id: 'down', zh: '垂眼', en: 'Her eyes are lowered and her expression is quiet' },
  { id: 'laugh', zh: '笑出來', en: 'She breaks into an unplanned laugh, eyes narrowing' },
  { id: 'from-behind', zh: '背影', en: 'She is seen from behind, her face mostly turned away from the camera' },
];
export const DISTANCES = [
  { id: 'small', zh: '遠景小人', en: 'She appears small within the frame and the surroundings dominate' },
  { id: 'full', zh: '全身', en: 'She is framed head to toe with some space around her' },
  { id: 'knees', zh: '七分身', en: 'She is framed from the knees up' },
  { id: 'waist', zh: '半身', en: 'She is framed from the waist up' },
  { id: 'close', zh: '胸上近身', en: 'She is framed from the chest up, the setting soft behind her' },
];
export const LIGHTS = [
  { id: 'window-daylight', zh: '窗邊自然光', en: 'soft daylight falling in from a side window', at: [...sp('japanese-washitsu','boutique-hotel-room','japanese-classroom','secondhand-bookshop','self-service-laundry','commuter-train','wooden-library','american-diner','ruins-school','ruins-hospital','ruins-hotel')] },
  { id: 'afternoon-shaft', zh: '午後斜射光束', en: 'low afternoon sun cutting in as a distinct shaft with dust visible in it', at: sp('japanese-washitsu','japanese-classroom','secondhand-bookshop','wooden-library','ruins-cement-factory','ruins-school','ruins-hospital','ruins-hotel') },
  { id: 'warm-lamp', zh: '暖黃檯燈', en: 'warm tungsten lamp light with gentle falloff into shadow', at: sp('japanese-washitsu','boutique-hotel-room','secondhand-bookshop','wooden-library','american-diner','live-house-backstage','opera-house') },
  { id: 'store-fluorescent', zh: '白色日光燈', en: 'flat white fluorescent ceiling light', at: sp('japanese-lawson-interior','self-service-laundry','subway-platform','commuter-train','japanese-classroom','live-house-backstage') },
  { id: 'sign-spill', zh: '招牌光透窗', en: 'colored signboard light spilling in through the glass', at: sp('boutique-hotel-room','american-diner','self-service-laundry','commuter-train','japanese-lawson-interior') },
  { id: 'stage-side', zh: '舞台側光', en: 'hard colored stage light from one side with deep shadow opposite', at: sp('opera-house','live-house-backstage') },
  { id: 'dawn-thin', zh: '清晨薄光', en: 'thin pale light just before sunrise', outdoor: true },
  { id: 'late-night', zh: '深夜街燈', en: 'late-night streetlight pools against a dark sky', outdoor: true },
];
