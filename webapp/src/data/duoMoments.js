// Content of the two-person workbench: what each place allows, how each action is drawn as a
// jointed figure, and ready-made looks, shots and stories. Plain data; the rules are in
// features/page1/duoMoment.js and no text here is written into a prompt.

// Expression photos that stand in for each short face setting.
export const DUO_FACE_PHOTOS = {
  smile: 'character:表情-facial-expression:柔和微笑:1',
  laugh: 'character:表情-facial-expression:open-laughter',
  serious: 'character:表情-facial-expression:平靜淡然:2',
  surprise: 'character:表情-facial-expression:輕微驚訝:13',
  grin: 'character:表情-facial-expression:俏皮忍笑:4',
  speak: 'character:表情-facial-expression:自然喜悅:9',
  shy: 'character:表情-facial-expression:shy-smile',
  closed: 'character:表情-facial-expression:eyes-closed-enjoyment',
  focus: 'character:表情-facial-expression:intent-focus',
  sleepy: 'character:表情-facial-expression:just-awake',
};

export const DUO_LOOKS = [
  { id: 'together', zh: '相視而笑', set: { faceA: 'smile', faceB: 'laugh', gazeA: 'other', gazeB: 'other' } },
  { id: 'talk', zh: '說話與聆聽', set: { faceA: 'speak', faceB: 'smile', gazeA: 'other', gazeB: 'other' } },
  { id: 'onecam', zh: '只有人物 1 看鏡頭', set: { faceA: 'smile', faceB: 'grin', gazeA: 'camera', gazeB: 'other' } },
  { id: 'apart', zh: '各自望向畫外', set: { faceA: 'serious', faceB: 'serious', gazeA: 'away', gazeB: 'away' } },
  { id: 'camera', zh: '一起笑看鏡頭', set: { faceA: 'grin', faceB: 'laugh', gazeA: 'camera', gazeB: 'camera' } },
  { id: 'cool', zh: '一起冷冷看鏡頭', set: { faceA: 'serious', faceB: 'serious', gazeA: 'camera', gazeB: 'camera' } },
  { id: 'hotcold', zh: '一個笑、一個冷', set: { faceA: 'laugh', faceB: 'serious', gazeA: 'camera', gazeB: 'camera' } },
  { id: 'same', zh: '看向同一個方向', set: { faceA: 'smile', faceB: 'smile', gazeA: 'same', gazeB: 'same' } },
  { id: 'steal', zh: '偷看對方一眼', set: { faceA: 'grin', faceB: 'serious', gazeA: 'glance', gazeB: 'away' } },
  { id: 'shy', zh: '害羞地低頭笑', set: { faceA: 'shy', faceB: 'shy', gazeA: 'down', gazeB: 'down' } },
  { id: 'surprise', zh: '一個驚訝、一個忍笑', set: { faceA: 'surprise', faceB: 'grin', gazeA: 'other', gazeB: 'camera' } },
  { id: 'quiet', zh: '閉眼享受片刻', set: { faceA: 'closed', faceB: 'closed' } },
];

export const DUO_SHOTS = [
  { id: 'classic', zh: '標準合照', note: '半身、正面、兩人一樣大',
    set: { framingId: 'camera:景別構圖-framing:中景鏡頭-medium-shot:6', orbitId: 'camera:拍攝方位-orbit-angle:正面-0-度:1', lensId: 'camera:鏡頭焦段-focal-length:35mm-廣角-人文視角:4', layout: 'equal', source: 'photographer', moment: '' } },
  { id: 'friend', zh: '朋友幫忙拍', note: '膝上、左前、抓在動作中間',
    set: { framingId: 'camera:景別構圖-framing:牛仔中景-cowboy-shot:7', orbitId: 'camera:拍攝方位-orbit-angle:左前-45-度:2', lensId: 'camera:鏡頭焦段-focal-length:28mm-廣角:3', layout: 'offset', source: 'friend', moment: 'mid' } },
  { id: 'magazine', zh: '雜誌跨頁', note: '全身、對角線、中長焦',
    set: { framingId: 'camera:景別構圖-framing:全身鏡頭-full-body-shot:8', orbitId: 'camera:拍攝方位-orbit-angle:正面-0-度:1', lensId: 'camera:鏡頭焦段-focal-length:85mm-中長焦-人像鏡皇:6', layout: 'diagonal', source: 'photographer', moment: '' } },
  { id: 'faces', zh: '雙人特寫', note: '大頭照、兩張臉靠近',
    set: { framingId: 'camera:景別構圖-framing:portrait-headshot', orbitId: 'camera:拍攝方位-orbit-angle:正面-0-度:1', lensId: 'camera:鏡頭焦段-focal-length:85mm-中長焦-人像鏡皇:6', layout: 'faces', source: 'photographer', moment: '' } },
  { id: 'selfie', zh: '手機自拍', note: '大頭照、廣角、手臂距離',
    set: { framingId: 'camera:景別構圖-framing:portrait-headshot', orbitId: 'camera:拍攝方位-orbit-angle:正面-0-度:1', lensId: 'camera:鏡頭焦段-focal-length:28mm-廣角:3', layout: 'center', source: 'self', moment: '' } },
  { id: 'side', zh: '側面對話', note: '半身、側面、面對面',
    set: { framingId: 'camera:景別構圖-framing:中景鏡頭-medium-shot:6', orbitId: 'camera:拍攝方位-orbit-angle:左側-90-度:3', lensId: 'camera:鏡頭焦段-focal-length:85mm-中長焦-人像鏡皇:6', layout: 'side', source: 'observer', moment: 'mid' } },
  { id: 'shoulder', zh: '越過肩膀看', note: '半身、從一人肩後看另一人',
    set: { framingId: 'camera:景別構圖-framing:中景鏡頭-medium-shot:6', orbitId: 'camera:拍攝方位-orbit-angle:左前-45-度:2', lensId: 'camera:鏡頭焦段-focal-length:85mm-中長焦-人像鏡皇:6', layout: 'shoulder', source: '', moment: '' } },
  { id: 'wide', zh: '小小的兩個人', note: '全身、環境占大部分畫面',
    set: { framingId: 'camera:景別構圖-framing:全身鏡頭-full-body-shot:8', orbitId: 'camera:拍攝方位-orbit-angle:正面-0-度:1', lensId: 'camera:鏡頭焦段-focal-length:28mm-廣角:3', layout: 'wide', source: '', moment: '' } },
  { id: 'back', zh: '並肩背影', note: '全身、從背後拍',
    set: { framingId: 'camera:景別構圖-framing:全身鏡頭-full-body-shot:8', orbitId: 'camera:拍攝方位-orbit-angle:背面-180-度:5', lensId: 'camera:鏡頭焦段-focal-length:35mm-廣角-人文視角:4', layout: 'back', source: '', moment: '' } },
];

export const DUO_STORIES = [
  { id: 'outing', zh: '閨蜜出遊', note: '挽著手逛街，朋友幫忙拍', shot: 'friend', match: 'tone', action: 'link', look: 'together',
    scene: 'locations:城市與社群感-urban-social-snapshots:戶外-目黑川旁的櫻花隧道:14', light: 'camera:環境光條件-ambient-light-conditions:藍天白雲:2' },
  { id: 'cafe', zh: '咖啡聊天', note: '同桌分享甜點', shot: 'classic', match: 'own', action: 'dessert', look: 'together',
    scene: 'locations:生活感室內-indoor-lifestyle:室內-倫敦老咖啡館角落:17', light: 'camera:環境光條件-ambient-light-conditions:室內午後柔亮日光:21' },
  { id: 'home', zh: '在家放鬆', note: '窩在沙發看電影', shot: 'friend', match: 'tone', action: 'movie', look: 'quiet',
    scene: 'locations:生活感室內-indoor-lifestyle:室內-現代高樓公寓客廳:1', light: 'camera:環境光條件-ambient-light-conditions:室內暖色夜景:25' },
  { id: 'editorial', zh: '雜誌大片', note: '乾淨背景、高低層次', shot: 'magazine', match: 'bw', action: 'levels', look: 'cool',
    scene: 'locations:攝影棚與背景-studio-sets:室內-莫蘭迪灰背景:4', light: 'camera:環境光條件-ambient-light-conditions:高調純白攝影棚:34' },
  { id: 'mirror', zh: '鏡前合照', note: '對著鏡子拍', shot: 'classic', match: 'style', action: 'reflection', look: 'camera',
    scene: 'locations:生活感室內-indoor-lifestyle:室內-更衣室-試衣間:10', light: 'camera:環境光條件-ambient-light-conditions:室內冷白高亮日常:30' },
  { id: 'rain', zh: '雨天共傘', note: '撐一把傘走在街上', shot: 'friend', match: 'own', action: 'umbrella', look: 'talk',
    scene: 'locations:城市與社群感-urban-social-snapshots:戶外-倫敦排屋街道:41', light: 'camera:環境光條件-ambient-light-conditions:雨天陰濕:15' },
  { id: 'picnic', zh: '草地野餐', note: '坐在野餐墊上', shot: 'wide', match: 'tone', action: 'picnic', look: 'together',
    scene: 'locations:自然與戶外-nature-outdoors:戶外-草地與樹木:3', light: 'camera:環境光條件-ambient-light-conditions:晴朗白日:1' },
  { id: 'train', zh: '末班電車', note: '一人靠著睡著', shot: 'friend', match: 'own', action: 'doze', look: 'apart',
    scene: 'locations:城市與社群感-urban-social-snapshots:室內-電車車廂正面長椅視角:8', light: 'camera:環境光條件-ambient-light-conditions:室內冷白環境光:29' },
  { id: 'birthday', zh: '生日小驚喜', note: '一起吹蠟燭', shot: 'classic', match: 'own', action: 'cake', look: 'shy',
    scene: 'locations:生活感室內-indoor-lifestyle:室內-現代高樓公寓客廳:1', light: 'camera:環境光條件-ambient-light-conditions:室內暖色夜景:25' },
  { id: 'cook', zh: '一起做菜', note: '廚房裡忙碌的兩人', shot: 'friend', match: 'own', action: 'cook', look: 'talk',
    scene: 'locations:生活感室內-indoor-lifestyle:室內-日本住宅使用感廚房:9', light: 'camera:環境光條件-ambient-light-conditions:室內清晨冷白日光:20' },
];

// Crops by how much of a person they show: 1 head, 2 waist, 3 knee, 4 full. The four on the crop page come first.
export const DUO_CROPS = {
  'camera:景別構圖-framing:portrait-headshot': 1, // 大頭照
  'camera:景別構圖-framing:中景鏡頭-medium-shot:6': 2, // 中景鏡頭 (Medium Shot)
  'camera:景別構圖-framing:牛仔中景-cowboy-shot:7': 3, // 牛仔中景 (Cowboy Shot)
  'camera:景別構圖-framing:全身鏡頭-full-body-shot:8': 4, // 全身鏡頭 (Full Body Shot)
  'camera:景別構圖-framing:半臉傾斜特寫:1': 1, // 半臉傾斜特寫
  'camera:景別構圖-framing:局部五官特寫:2': 1, // 局部五官特寫
  'camera:景別構圖-framing:臉部特寫:3': 1, // 臉部特寫
  'camera:景別構圖-framing:特寫鏡頭-close-up:4': 1, // 特寫鏡頭 (Close-Up)
  'camera:景別構圖-framing:胸上特寫:5': 1, // 胸上特寫
  'camera:景別構圖-framing:全臉傾斜特寫:9': 1, // 全臉傾斜特寫
  'camera:景別構圖-framing:頭部主導近景:10': 1, // 頭部主導近景
  'camera:景別構圖-framing:intimate-facial-close-up': 1, // 貼臉特寫
};
// Around the pair in steps of 45 degrees, starting at the front.
export const DUO_ORBITS = [
  'camera:拍攝方位-orbit-angle:正面-0-度:1',
  'camera:拍攝方位-orbit-angle:左前-45-度:2',
  'camera:拍攝方位-orbit-angle:左側-90-度:3',
  'camera:拍攝方位-orbit-angle:左後-135-度:4',
  'camera:拍攝方位-orbit-angle:背面-180-度:5',
  'camera:拍攝方位-orbit-angle:右後-225-度:6',
  'camera:拍攝方位-orbit-angle:右側-270-度:7',
  'camera:拍攝方位-orbit-angle:右前-315-度:8',
];
export const DUO_LEVEL_ANGLE = 'camera:相機視角-angle:平視高度鏡頭:2';

export const DUO_MATCHES = [
  { id: 'own', zh: '各穿各的', note: '兩套不同的衣服與顏色' },
  { id: 'tone', zh: '同一色系', note: '不同衣服，顏色一深一淺' },
  { id: 'bw', zh: '黑白對比', note: '人物 1 黑、人物 2 白' },
  { id: 'style', zh: '同款不同色', note: '同一套衣服，換顏色' },
  { id: 'same', zh: '完全一樣', note: '同一套、同一個顏色' },
];
export const DUO_MATCH_COLORS = ['black', 'white', 'off-white', 'beige', 'light-grey', 'light-blue', 'dark-blue', 'pink', 'lavender', 'mint-green', 'goose-yellow', 'burgundy', 'dark-green', 'light-brown'];
export const DUO_MATCH_TONES = [['beige', 'light-brown'], ['pink', 'burgundy'], ['light-blue', 'dark-blue'], ['light-grey', 'dark-grey'], ['mint-green', 'dark-green']];

// Ambient light a draw may use, by kind of place. Every light the place supports can still be chosen.
export const DUO_DRAWN_LIGHTS = {
  out: [
    'camera:環境光條件-ambient-light-conditions:晴朗白日:1', // 晴朗白日
    'camera:環境光條件-ambient-light-conditions:藍天白雲:2', // 藍天白雲
    'camera:環境光條件-ambient-light-conditions:陰天漫射:6', // 陰天漫射
    'camera:環境光條件-ambient-light-conditions:清晨薄霧:7', // 清晨薄霧
    'camera:環境光條件-ambient-light-conditions:黃昏夕陽:9', // 黃昏夕陽
    'camera:環境光條件-ambient-light-conditions:藍調傍晚:10', // 藍調傍晚
    'camera:環境光條件-ambient-light-conditions:城市夜間混合光:11', // 城市夜間混合光
    'camera:環境光條件-ambient-light-conditions:雨天陰濕:15', // 雨天陰濕
    'camera:環境光條件-ambient-light-conditions:雨後反光:16', // 雨後反光
  ],
  in: [
    'camera:環境光條件-ambient-light-conditions:室內窗邊日光:19', // 室內窗邊日光
    'camera:環境光條件-ambient-light-conditions:室內清晨冷白日光:20', // 室內清晨冷白日光
    'camera:環境光條件-ambient-light-conditions:室內午後柔亮日光:21', // 室內午後柔亮日光
    'camera:環境光條件-ambient-light-conditions:室內陰雨昏暗天光:23', // 室內陰雨昏暗天光
    'camera:環境光條件-ambient-light-conditions:室內暖色夜景:25', // 室內暖色夜景
    'camera:環境光條件-ambient-light-conditions:室內低照度暖色夜景:26', // 室內低照度暖色夜景
    'camera:環境光條件-ambient-light-conditions:室內冷白環境光:29', // 室內冷白環境光
    'camera:環境光條件-ambient-light-conditions:室內冷白高亮日常:30', // 室內冷白高亮日常
  ],
  studio: [
    'camera:環境光條件-ambient-light-conditions:高調純白攝影棚:34', // 高調純白攝影棚
    'camera:環境光條件-ambient-light-conditions:柔霧美妝攝影棚:35', // 柔霧美妝攝影棚
  ],
};
export const DUO_RAIN_LIGHTS = ['camera:環境光條件-ambient-light-conditions:雨天陰濕:15', 'camera:環境光條件-ambient-light-conditions:雨後反光:16'];

export const DUO_NEEDS = {
  walk: '可以走動的場景',
  view: '有遠景的場景',
  stairs: '有階梯的場景',
  out: '戶外場景',
  window: '有櫥窗或大窗的場景',
  bench: '有長椅的場景',
  chair: '有座位的場景',
  floor: '可以坐地上的場景',
  sofa: '有沙發的場景',
  ledge: '有平台可坐的場景',
  table: '有桌子的場景',
  wall: '有牆面的場景',
  mirror: '有鏡子的場景',
  lie: '可以躺下的場景',
  grass: '草地',
  bed: '有床的場景',
  cafe: '餐廳或咖啡館',
  kitchen: '廚房',
  laundry: '洗衣店',
  store: '便利商店',
  station: '車站或電車',
};

// One line for each place: its id, then what two people can do there.
export const DUO_SCENE_USES = {
  'locations:攝影棚與背景-studio-sets:室內-鏡面地板攝影棚:1': 'mirror lie floor',
  'locations:攝影棚與背景-studio-sets:室內-純潔白幕:2': 'chair floor wall lie',
  'locations:攝影棚與背景-studio-sets:室內-深邃黑幕:3': 'chair floor wall lie',
  'locations:攝影棚與背景-studio-sets:室內-莫蘭迪灰背景:4': 'chair floor wall lie',
  'locations:攝影棚與背景-studio-sets:室內-純藍背景:5': 'chair floor wall lie',
  'locations:攝影棚與背景-studio-sets:室內-純橘背景:6': 'chair floor wall lie',
  'locations:攝影棚與背景-studio-sets:室內-純紅背景:7': 'chair floor wall lie',
  'locations:攝影棚與背景-studio-sets:室內-純黃背景:8': 'chair floor wall lie',
  'locations:攝影棚與背景-studio-sets:室內-純紫背景:9': 'chair floor wall lie',
  'locations:攝影棚與背景-studio-sets:室內-純綠背景:10': 'chair floor wall lie',
  'locations:攝影棚與背景-studio-sets:室內-鮮豔撞色背景:11': 'chair floor wall lie',
  'locations:攝影棚與背景-studio-sets:室內-漸層打光背景:12': 'chair floor wall lie',
  'locations:攝影棚與背景-studio-sets:室內-crt-電視牆攝影棚:13': 'chair floor wall lie',
  'locations:攝影棚與背景-studio-sets:室內-多色塊撞色背景:14': 'chair floor wall lie',
  'locations:生活感室內-indoor-lifestyle:室內-精品飯店房間:0': 'bed sofa chair mirror lie floor window',
  'locations:生活感室內-indoor-lifestyle:室內-現代高樓公寓客廳:1': 'sofa chair floor window lie',
  'locations:生活感室內-indoor-lifestyle:室內-夜間家庭派對:2': 'sofa chair kitchen table walk',
  'locations:生活感室內-indoor-lifestyle:室內-古書二手書店:3': 'walk table chair',
  'locations:生活感室內-indoor-lifestyle:室內-y2k-復古房間:4': 'bed chair floor lie',
  'locations:生活感室內-indoor-lifestyle:室內-英倫復古窗邊房間:5': 'chair window mirror',
  'locations:生活感室內-indoor-lifestyle:室內-臥室窗邊:6': 'bed lie floor window',
  'locations:生活感室內-indoor-lifestyle:室內-白色書櫃落地窗臥室:7': 'bed lie floor window',
  'locations:生活感室內-indoor-lifestyle:室內-浴室鏡前-洗手台:8': 'mirror',
  'locations:生活感室內-indoor-lifestyle:室內-日本住宅使用感廚房:9': 'kitchen table chair',
  'locations:生活感室內-indoor-lifestyle:室內-更衣室-試衣間:10': 'mirror bench chair',
  'locations:生活感室內-indoor-lifestyle:室內-電梯內:11': 'wall',
  'locations:生活感室內-indoor-lifestyle:室內-復古美式-diner:12': 'cafe table sofa chair window',
  'locations:生活感室內-indoor-lifestyle:室內-木造圖書館閱讀桌旁:13': 'table chair',
  'locations:生活感室內-indoor-lifestyle:室內-木造圖書館木窗邊:14': 'chair window',
  'locations:生活感室內-indoor-lifestyle:室內-木造圖書館書車旁:15': 'walk',
  'locations:生活感室內-indoor-lifestyle:室內-木造圖書館借書台前:16': 'table',
  'locations:生活感室內-indoor-lifestyle:室內-倫敦老咖啡館角落:17': 'cafe table chair window',
  'locations:生活感室內-indoor-lifestyle:室內-英式小旅館房間:18': 'bed lie chair floor window',
  'locations:生活感室內-indoor-lifestyle:室內-傳統酒吧二樓包廂:19': 'cafe table sofa chair',
  'locations:生活感室內-indoor-lifestyle:室內-英式溫室-conservatory:20': 'chair floor lie window',
  'locations:生活感室內-indoor-lifestyle:室內-黑膠唱片聆聽角:21': 'chair sofa floor',
  'locations:生活感室內-indoor-lifestyle:室內-老式鋼琴房:22': 'chair floor lie',
  'locations:生活感室內-indoor-lifestyle:室內-地下-live-house-後台:23': 'chair floor wall',
  'locations:生活感室內-indoor-lifestyle:室內-女高生房間:24': 'bed lie floor table chair',
  'locations:生活感室內-indoor-lifestyle:室內-日式和室:25': 'floor lie table',
  'locations:生活感室內-indoor-lifestyle:室內-日本學校教室:26': 'chair table window',
  'locations:生活感室內-indoor-lifestyle:室內-辦公室茶水間:27': 'kitchen',
  'locations:生活感室內-indoor-lifestyle:室內-洗衣店洗衣機門前:28': 'laundry wall',
  'locations:生活感室內-indoor-lifestyle:室內-洗衣店摺衣台旁:29': 'laundry table chair',
  'locations:生活感室內-indoor-lifestyle:室內-洗衣店洗劑貨架前:30': 'laundry walk',
  'locations:生活感室內-indoor-lifestyle:室內-洗衣店角落塑膠椅旁:31': 'laundry chair bench',
  'locations:生活感室內-indoor-lifestyle:戶外-日本住宅陽台曬衣架旁:32': 'view',
  'locations:生活感室內-indoor-lifestyle:戶外-日本住宅外樓梯間:33': 'stairs ledge',
  'locations:生活感室內-indoor-lifestyle:戶外-社區自動販賣機旁:34': 'walk wall',
  'locations:生活感室內-indoor-lifestyle:戶外-辦公大樓人行道-上班途中:35': 'walk window',
  'locations:生活感室內-indoor-lifestyle:戶外-日式旅館緣側木廊:36': 'ledge floor view lie',
  'locations:生活感室內-indoor-lifestyle:室內-宮廷音樂廳-歌劇院:37': 'chair stairs walk',
  'locations:生活感室內-indoor-lifestyle:室內-狹小都會旅館房間:38': 'bed lie floor chair',
  'locations:生活感室內-indoor-lifestyle:indoor-lawson-store': 'store walk',
  'locations:地下與廢墟風格-abandoned-underground:室內-廢棄水泥工廠破碎輸送帶區:0': 'wall walk',
  'locations:地下與廢墟風格-abandoned-underground:室內-廢棄水泥工廠生鏽控制室:1': 'wall',
  'locations:地下與廢墟風格-abandoned-underground:室內-廢棄水泥工廠攪拌槽旁:2': 'stairs wall',
  'locations:地下與廢墟風格-abandoned-underground:室內-廢棄水泥工廠機具堆放區:3': 'ledge wall',
  'locations:地下與廢墟風格-abandoned-underground:室內-地下排洪道積水牆角:4': 'wall',
  'locations:地下與廢墟風格-abandoned-underground:室內-地下排洪道排水閘門旁:5': 'wall ledge',
  'locations:地下與廢墟風格-abandoned-underground:室內-地下排洪道機房通道口:6': 'wall walk',
  'locations:地下與廢墟風格-abandoned-underground:室內-廢棄手術室:7': 'wall',
  'locations:地下與廢墟風格-abandoned-underground:室內-廢棄病房:8': 'wall',
  'locations:地下與廢墟風格-abandoned-underground:室內-廢棄藥品室:9': 'wall',
  'locations:地下與廢墟風格-abandoned-underground:室內-廢棄診療室:10': 'bed lie',
  'locations:地下與廢墟風格-abandoned-underground:室內-廢棄校舍散亂課桌教室:11': 'table chair wall',
  'locations:地下與廢墟風格-abandoned-underground:室內-廢棄校舍破窗音樂教室:12': 'floor lie chair window',
  'locations:地下與廢墟風格-abandoned-underground:室內-廢棄校舍保健室:13': 'bed lie chair',
  'locations:地下與廢墟風格-abandoned-underground:室內-廢棄校舍體育器材室:14': 'floor lie ledge',
  'locations:地下與廢墟風格-abandoned-underground:室內-地下狂歡俱樂部-金庫:15': 'floor lie walk wall',
  'locations:地下與廢墟風格-abandoned-underground:室內-遭洗劫的維多利亞大宅:16': 'floor lie chair stairs',
  'locations:地下與廢墟風格-abandoned-underground:室內-廢棄商場停用手扶梯旁:17': 'stairs walk',
  'locations:地下與廢墟風格-abandoned-underground:室內-廢棄商場破損櫥窗前:18': 'window walk',
  'locations:地下與廢墟風格-abandoned-underground:室內-廢棄商場空置美食街角落:19': 'cafe table chair',
  'locations:地下與廢墟風格-abandoned-underground:室內-廢棄商場服務台殘骸:20': 'table wall',
  'locations:地下與廢墟風格-abandoned-underground:戶外-雜草叢生的廢棄公園:21': 'walk view',
  'locations:地下與廢墟風格-abandoned-underground:戶外-滿佈塗鴉的火車調車場:22': 'walk wall',
  'locations:地下與廢墟風格-abandoned-underground:戶外-高樓建築骨架裸露混凝土地板:23': 'floor lie ledge view',
  'locations:地下與廢墟風格-abandoned-underground:戶外-高樓建築骨架施工鷹架旁:24': 'wall walk',
  'locations:地下與廢墟風格-abandoned-underground:戶外-高樓建築骨架開放樓層邊緣:25': 'ledge view',
  'locations:地下與廢墟風格-abandoned-underground:戶外-高樓建築骨架建材堆放角落:26': 'ledge wall',
  'locations:城市與社群感-urban-social-snapshots:室內-九龍城寨內部狹窄走道:0': 'walk wall',
  'locations:城市與社群感-urban-social-snapshots:室內-九龍城寨樓梯井與鐵窗:1': 'stairs wall',
  'locations:城市與社群感-urban-social-snapshots:室內-興記煲仔飯店內桌椅區:2': 'cafe table chair',
  'locations:城市與社群感-urban-social-snapshots:室內-塗鴉牆面旁的地鐵月台角落:3': 'station wall walk',
  'locations:城市與社群感-urban-social-snapshots:室內-無人月台長椅區:4': 'bench chair station walk',
  'locations:城市與社群感-urban-social-snapshots:室內-列車高速進站的月台邊:5': 'station walk',
  'locations:城市與社群感-urban-social-snapshots:室內-髒污磁磚牆與金屬柱之間:6': 'station wall',
  'locations:城市與社群感-urban-social-snapshots:室內-地下月台電子看板與海報牆:7': 'station wall walk',
  'locations:城市與社群感-urban-social-snapshots:室內-電車車廂正面長椅視角:8': 'bench chair station',
  'locations:城市與社群感-urban-social-snapshots:室內-電車車廂側面走道視角:9': 'bench chair station',
  'locations:城市與社群感-urban-social-snapshots:室內-電車車廂坐滿與站滿乘客:10': 'bench chair station',
  'locations:城市與社群感-urban-social-snapshots:戶外-澀谷站前廣場人潮邊緣:11': 'walk view',
  'locations:城市與社群感-urban-social-snapshots:戶外-八公銅像旁行人區:12': 'walk',
  'locations:城市與社群感-urban-social-snapshots:戶外-澀谷站前大型看板下穿越口:13': 'walk',
  'locations:城市與社群感-urban-social-snapshots:戶外-目黑川旁的櫻花隧道:14': 'walk view ledge',
  'locations:城市與社群感-urban-social-snapshots:戶外-大阪道頓堀心齋橋河道:15': 'walk view ledge',
  'locations:城市與社群感-urban-social-snapshots:戶外-九龍城寨雜貨店門口:16': 'walk window',
  'locations:城市與社群感-urban-social-snapshots:戶外-九龍城寨電器行外牆與管線:17': 'wall walk',
  'locations:城市與社群感-urban-social-snapshots:戶外-興記煲仔飯店門口騎樓區:18': 'walk wall',
  'locations:城市與社群感-urban-social-snapshots:戶外-廟街小吃店外桌邊角落:19': 'cafe table chair walk',
  'locations:城市與社群感-urban-social-snapshots:戶外-孚日廣場拱廊下:20': 'walk wall',
  'locations:城市與社群感-urban-social-snapshots:戶外-孚日廣場草地邊與紅磚立面:21': 'grass floor lie walk',
  'locations:城市與社群感-urban-social-snapshots:戶外-瑪黑區高級住宅門前石牆:22': 'wall stairs walk',
  'locations:城市與社群感-urban-social-snapshots:戶外-曼哈頓精品櫥窗前人行道:23': 'walk window',
  'locations:城市與社群感-urban-social-snapshots:戶外-曼哈頓街角玻璃反射牆面:24': 'walk window wall',
  'locations:城市與社群感-urban-social-snapshots:戶外-曼哈頓店面轉角櫥窗邊:25': 'walk window',
  'locations:城市與社群感-urban-social-snapshots:戶外-首爾聖水洞街區:26': 'walk window wall',
  'locations:城市與社群感-urban-social-snapshots:戶外-首爾弘大街頭:27': 'walk window wall',
  'locations:城市與社群感-urban-social-snapshots:戶外-台北西門町街頭:28': 'walk',
  'locations:城市與社群感-urban-social-snapshots:戶外-洛杉磯日落大道街景:29': 'walk view',
  'locations:城市與社群感-urban-social-snapshots:戶外-新宿歌舞伎町招牌下:30': 'walk',
  'locations:城市與社群感-urban-social-snapshots:戶外-新宿歌舞伎町販賣機旁:31': 'walk wall',
  'locations:城市與社群感-urban-social-snapshots:戶外-新宿歌舞伎町酒吧門口:32': 'walk wall',
  'locations:城市與社群感-urban-social-snapshots:戶外-新宿歌舞伎町濕地反光角落:33': 'walk wall',
  'locations:城市與社群感-urban-social-snapshots:戶外-蘇荷區酒吧門口:34': 'walk wall',
  'locations:城市與社群感-urban-social-snapshots:戶外-蘇荷區店面櫥窗邊:35': 'walk window',
  'locations:城市與社群感-urban-social-snapshots:戶外-蘇荷區招牌下:36': 'walk wall',
  'locations:城市與社群感-urban-social-snapshots:戶外-蘇荷區濕地反光街角:37': 'walk wall',
  'locations:城市與社群感-urban-social-snapshots:戶外-brick-lane-海報牆巷口:38': 'walk wall',
  'locations:城市與社群感-urban-social-snapshots:戶外-shoreditch-紅磚塗鴉街:39': 'walk wall',
  'locations:城市與社群感-urban-social-snapshots:戶外-camden-龐克街角:40': 'walk wall',
  'locations:城市與社群感-urban-social-snapshots:戶外-倫敦排屋街道:41': 'walk stairs wall',
  'locations:城市與社群感-urban-social-snapshots:戶外-雨後-mews-巷弄:42': 'walk wall',
  'locations:城市與社群感-urban-social-snapshots:戶外-法租界老洋房門口:43': 'stairs wall walk',
  'locations:城市與社群感-urban-social-snapshots:室內-法租界咖啡館靠窗座位:44': 'cafe table chair window',
  'locations:城市與社群感-urban-social-snapshots:戶外-法租界咖啡館窗外露台座位:45': 'cafe table chair walk',
  'locations:城市與社群感-urban-social-snapshots:戶外-法租界街角轉角牆面:46': 'walk wall',
  'locations:城市與社群感-urban-social-snapshots:戶外-法租界鐵欄杆前:47': 'walk wall',
  'locations:城市與社群感-urban-social-snapshots:戶外-羅馬老城石牆轉角:48': 'walk wall',
  'locations:城市與社群感-urban-social-snapshots:戶外-羅馬老城咖啡館外桌旁:49': 'cafe table chair walk',
  'locations:城市與社群感-urban-social-snapshots:戶外-羅馬老城老木門前:50': 'wall stairs',
  'locations:城市與社群感-urban-social-snapshots:戶外-羅馬老城窗台邊:51': 'wall ledge',
  'locations:城市與社群感-urban-social-snapshots:戶外-城市遊艇碼頭欄杆旁:52': 'walk view',
  'locations:城市與社群感-urban-social-snapshots:戶外-奧地利-hallstatt-湖畔山村觀景欄杆:53': 'walk view',
  'locations:城市與社群感-urban-social-snapshots:戶外-高樓頂樓城市天際線:54': 'view ledge floor',
  'locations:城市與社群感-urban-social-snapshots:戶外-飯店度假村泳池露台:55': 'floor lie chair ledge view',
  'locations:城市與社群感-urban-social-snapshots:戶外-高級飯店陽台城市河景:56': 'view ledge chair',
  'locations:城市與社群感-urban-social-snapshots:outdoor-lawson-storefront': 'store walk window',
  'locations:城市與社群感-urban-social-snapshots:cast-concrete-wall': 'wall floor',
  'locations:城市與社群感-urban-social-snapshots:painted-brick-wall': 'wall floor',
  'locations:城市與社群感-urban-social-snapshots:rough-plaster-wall': 'wall floor',
  'locations:城市與社群感-urban-social-snapshots:cement-rendered-wall': 'wall floor',
  'locations:城市與社群感-urban-social-snapshots:vintage-european-tile-wall': 'wall floor',
  'locations:自然與戶外-nature-outdoors:戶外-金色海灘與浪線:0': 'walk view floor lie',
  'locations:自然與戶外-nature-outdoors:戶外-清澈海灣岩岸:1': 'view ledge walk',
  'locations:自然與戶外-nature-outdoors:戶外-岩洞感海灣淺灘:2': 'view walk',
  'locations:自然與戶外-nature-outdoors:戶外-草地與樹木:3': 'grass floor lie walk view',
  'locations:自然與戶外-nature-outdoors:戶外-廣闊草原平原與天空:4': 'grass floor lie walk view',
  'locations:自然與戶外-nature-outdoors:戶外-向日葵花田:5': 'walk view',
  'locations:自然與戶外-nature-outdoors:戶外-霧感森林步道:6': 'walk view',
  'locations:自然與戶外-nature-outdoors:戶外-森林營地帳篷營火:7': 'walk floor lie view',
  'locations:自然與戶外-nature-outdoors:戶外-湖邊木棧道:8': 'walk floor lie view ledge',
  'locations:自然與戶外-nature-outdoors:戶外-海邊岩岸:9': 'view ledge',
  'locations:自然與戶外-nature-outdoors:戶外-沙丘與風痕地景:10': 'walk view floor lie',
  'locations:自然與戶外-nature-outdoors:戶外-白色鹽湖乾裂荒漠:11': 'walk view floor lie',
  'locations:其他專屬場景-other-dedicated-scenes:其他-草地:0': 'grass floor lie walk',
  'locations:其他專屬場景-other-dedicated-scenes:其他-白色床鋪:1': 'bed lie',
  'locations:其他專屬場景-other-dedicated-scenes:其他-生活感日式榻榻米房間:2': 'floor lie',
  'locations:其他專屬場景-other-dedicated-scenes:其他-樹下草地:3': 'grass floor lie walk',
  'locations:其他專屬場景-other-dedicated-scenes:其他-沙灘海岸線:4': 'walk view floor lie',
};

// id|initiator|partner|distance|smallest crop that shows it (1 head, 2 waist, 3 knee, 4 full)|place it needs|props.
// A pose is a name, a direction (> < o front x back) and what the hands do.
export const DUO_FIGURES = Object.fromEntries(`
stand|stando|stando|24|1||
lean|tilt>|stando|22|1||
touch|stando|stando|18|1||
pocket|stando:pocket|stando|24|3||
cross|stando:cross|stando|24|2||
backs|stand<|stand>|13|2||
ahead|stando|stando|24|2||far
side|tilt>|stando|16|2||
inward|tilt>|tilt<|26|1||
weight|stando:hip|stando|24|4||
heels|tipo|stando|22|4||
elbows|stando:hip|stando:hip|28|2||
shoulder|stando:over|stando|20|2||
arms|stando:over|stando:over|22|2||
link|stando:link|stando|19|2||
hug|tilt>:waist|stando|15|2||
rest|rest>|stando|14|1||
cheek|rest>|rest<|18|1||
whisper|tilt>:mouth|stando|18|1||
push|stand>:push|tilt>|28|2||
hair|stand>:hairp|stando|24|1||
collar|stand>:collar|stand<|24|2||
surprise|stand>:over|stando|17|2||farL
hold|walk>:hands|walk>:hands|28|4|walk|
pull|walk<:hands|walk<:hands|34|4|walk|
phone|stand>:phone|stand<|20|2||
share|stand>:phone|stand<|24|2||
pinky|stando:pinky|stando:pinky|26|3||
five|stand>:five|stand<:five|32|2||
heart|stando:heart|stando:heart|28|2||
chat|walk>|walk<|26|3|walk|
follow|walk>|walk>|36|4|walk|
wait|stand>|walk<|40|4|walk|
stop|stand>|walk>|36|4|walk|
far|stand>|stand>|22|2|view|
point|stand>:point|stand>|22|2||
bag|stand<:bag|stando|28|3||
browse|stand<:phone|stand>|28|2||
listen|stand>:gest|stand<|28|2||
laugh|walk>:mouth|walk>|24|3|walk|
pass|walk<|walk>|30|4|walk|
wave|stand>:wave|stand<|42|3||
gift|stand>:gift|stand<|34|2||
map|stand>:map|stand<|24|2|walk|
steps|stand>:hands|stand<:hands|30|4|stairs|stairs
umbrella|stand>:umbrella|stand<|20|2|out|
toast|stand>:toast|stand<:toast|32|2||
read|stand>:book|stand<|20|2||
shop|standx|standx|22|3|window|window
race|run>|walk>|40|4|walk|
bench|sitf|sitf|26|4|bench|bench
across|sit>|sit<|58|4|chair|chairs
chair|sitf|stando|28|4|chair|chairL
over|tilt>:over|sit>|18|3|chair|chairR
squat|crouch>|sitf|30|4|chair|chairR
seated-rest|sitrest>|sitf|17|2|chair|bench
floor|floor<|floor>|11|4|floor|
stairs|sitf|sitf|28|4|stairs|stairs
legs|crosso|legs>|24|4|floor|
chair-back|stand>:rail|sit>|26|3|chair|chairR
sofa|sit>|sit<|62|4|sofa|sofa
wall|floorf|floorf|26|4|floor|wall
edge|sitf|sitf|26|4|ledge|ledge
kneel|kneel>|sitf|30|4|chair|chairR
table|sit>|sit<|60|3|table|table
parallel|stando|stando|28|3||
profile|stando|stand<|26|2||
reverse|stando|standx|26|2||
offset|stando:hip|stando|24|3||far
levels|crouch>|stando|30|4||
apart|stand<|stand>|14|2||
near|stando|stando|36|2||far
stool|stool|stando|28|4|chair|stool
mirror|stando:hip|stando:hip|30|3||
contrast|stando:up|walk>|30|3||
sweep|stando:hair|stando|26|2||
turn|standx|stando|24|2||
runway|walk>|walk<|22|4|walk|
studio|tilt<|stando|30|3|wall|wall
silhouette|stand>|stand<|22|1||
close|tilt>|tilt<|21|1||
forehead|rest>|rest<|20|1||
embrace|stand>:waist|stand<:waist|18|2||
behind|stand>:waist|stando|11|2||farL
face|stand>:cheek|stand<|24|1||
strand|stand>:hairp|stand<|24|1||
eyes|stand>:hands|stand<:hands|28|2||
nest|rest>|stando:waist|13|2||
return|stand>:waist|stand<:waist|17|2||
kiss|rest>|stando|16|1||
palm|stand>:palm|stand<:palm|26|2||
nose|tilt>|tilt<|20|1||
self|stando:selfie|stando|19|1||
peek|stando:selfie|stando|17|1||far
tight|rest>:selfie|rest<|18|1||
peace|stando:selfie|stando:peace|22|1||
reflection|stando:phone|stando|23|2|mirror|mirror
photo|stand>:camera|stando|44|3||
jump|stando:selfie|jump>|28|2||
review|stand>:phone|tilt<|14|2||
adjust|stando:selfie|stand>:up|20|1||
high|stando:selfiehi|stando|19|1||
low|stando:selfielo|stando|19|2||
timer|run>|stando|34|4||
supine|lie>|lie>|0|4|lie|stack
opposite|lie<|lie>|62|4|lie|heads
recline|lie>|lieside>|0|4|lie|stack
talk|lieside>|lieside>|0|4|lie|stack
beside|floorf|lie>|38|4|lie|
lap|lie<|floorf|40|4|floor|lap
prone|prone>|prone>|0|4|lie|stack phone
lounge|recl>|recl<|66|4|sofa|sofa
grass|lie>|lie>|0|4|grass|stack green
nap|lie>|prop>|0|4|lie|stack
prop|prop>|lie>|0|4|lie|stack
pillow|lieside>|lieside>|0|2|bed|stack pillow
menu|sit>:map|sit<|44|2|cafe|table
dessert|sit>:reach|sit<|52|2|cafe|table
earbuds|stando|stando|20|1||
scarf|stand>:collar|stand<|24|2||scarf
earring|stand>:hairp|stando|22|1||
cook|stand>:reach|stand>:reach|32|2|kitchen|counter
taste|stand>:reach|stand<|30|2|kitchen|counter
fold|stand>:gest|stand<:gest|50|3|laundry|sheet
snack|stand>:gift|stand<|30|2|store|
timetable|stand>:wrist|stand>|28|3|station|
rain|run>:up|run>:up|24|4|walk|
twirl|stando:overhead|stando:up|24|4||
polish|floorf:low|floorf:low|30|3|floor|
braid|kneel>:hairp|floorf|18|3|floor|
cake|stand>:cake|stand<|28|2||
picnic|crosso|crosso:reach|42|4|grass|blanket
movie|sitf|sitf|24|3|sofa|sofa
doze|sitrest>|sitf|17|2|bench|bench zzz
sitback|sitx|stando|30|4|chair|chairL
coat|stando|stando|15|2||`.trim().split('\n').map(line => {
  const [id, left, right, gap, crop, need, props] = line.split('|');
  return [id, { left, right, gap: Number(gap), crop: Number(crop), need, props: props ? props.split(' ') : [] }];
}));
