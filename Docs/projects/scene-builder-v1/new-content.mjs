// 草圖新增內容（2026-12-25 建議第 1–3 項）。英文位置原文在 page3WorldScenes.js；這裡只補中文名稱。
// 每列：地點 id|街拍位置（/ 分隔，順序同原文）|城市位置
const POSITION_TEXT = `
taipei-ximending-red-house-pedestrian|徒步街旁/潮流招牌旁的店角/紅樓廣場邊|隔著徒步區望向紅樓/店面密集的寬街
taipei-xinyi-taipei101-street-corner|看得到 101 的街角/精品店前的斑馬線邊|信義大道正對 101/玻璃商場間的廣場
taipei-dihua-arcade-red-brick|騎樓下的貨堆旁/紅磚店面與窄人行道|沿街長景看騎樓與老屋/連續騎樓的老街
taipei-huashan-red-brick-warehouse|紅磚倉庫牆邊/工業大門旁的中庭步道|紅磚倉庫圍繞的中庭/市中心的老廠房
taipei-xiangshan-city-night-overlook|觀景欄杆前俯瞰 101/石砌觀景步道邊|經典象山觀景點/山腳下展開的燈海
tokyo-shibuya-scramble-crossing|站前看板旁的路緣/面向十字路口的街角|橫跨整個十字路口/站前廣場與層疊螢幕
tokyo-kabukicho-signboard-street|層疊招牌下方/潮濕的小酒吧門口|招牌與店面密集的街景/發光招牌的路口
tokyo-omotesando-glass-boutique-street|精品櫥窗邊/玻璃立面旁的林蔭人行道|表參道大道全景/林蔭與玻璃建築大道
tokyo-shimokitazawa-vintage-alley|古著店窄巷轉角/衣架與海報旁的店面|古著店與矮房的後街/小巧的在地商店街
tokyo-tokyo-tower-zojoji-street-corner|鐵塔從矮房後升起的街角/看得到鐵塔的參道邊|增上寺境內與背後鐵塔/街道框住東京鐵塔
osaka-dotonbori-ebisubashi-canal|人潮擁擠的橋上/潮濕的河邊步道/層疊的餐廳招牌前|戎橋上正對運河/河邊步道看橋與看板
osaka-shinsekai-tsutenkaku-shopping-street|通天閣下的商店街/燈籠與招牌旁的老餐廳|街道盡頭的通天閣/復古娛樂街街景
osaka-shinsaibashi-suji-shopping-arcade|拱廊內的店面旁/頂棚連續的步行道|沿拱廊往深處看/有頂棚的商店街
osaka-umeda-underpass-elevated-street|鐵道柱旁的小店前/高架軌道下的暗處|高架橋下的寬街/高架結構框住的商業街
osaka-castle-park-fortress-view|石牆外看得到天守的步道/面向大阪城的護城河欄杆|護城河、石牆與天守全景/現代城市中的城郭
seoul-hongdae-youth-culture-street|熱鬧街邊的店面旁/海報與小服飾店的步行道|韓文招牌層疊的寬街/青年商圈街景
seoul-seongsu-industrial-cafe-district|水泥牆咖啡館入口/倉庫改造店面轉角|改造廠房與咖啡館街/當代設計街區
seoul-myeongdong-neon-commercial-street|明亮招牌下的美妝店前/霓虹層疊的步行街|招牌與人潮密集的寬街/兩側店面夾出的街谷
seoul-bukchon-hanok-stone-wall-alley|韓屋門旁的石牆巷/傳統屋簷夾著的坡道|韓屋屋頂與遠方城市/歷史住宅街景
seoul-han-river-bridge-cityscape|橋邊的河岸步道/漢江欄杆旁的觀景處|橋樑與天際線全景/河岸與公寓大樓全景
hong-kong-central-pottinger-street-signs|舊招牌旁的石階/陡斜巷口與層疊店面|往上看石板街全景/中環的山坡老街
hong-kong-mong-kok-neon-dense-signs|伸出式招牌下的店面旁/小巴與直式招牌旁的濕路邊|招牌與車流的街谷/九龍密集商業街
hong-kong-temple-street-night-market|塑膠凳旁的路邊桌/帆布與招牌下的攤位旁|餐桌與店面全景/夜市街道縱深
hong-kong-causeway-bay-tram-street|店面旁的電車站/雙層電車駛過的路邊|電車軌道與商場街景/高樓間的電車道
hong-kong-victoria-harbour-star-ferry|天星碼頭招牌旁的欄杆/面向天際線的尖沙咀海濱|碼頭與港島天際線全景/海濱長廊街景
paris-trocadero-eiffel-steps|石階平台與背後鐵塔/面向鐵塔的露台欄杆|廣場望向鐵塔全景/石階與鐵塔中軸線
paris-marais-stone-corner-boutique|精品店門旁的石牆角/鑄鐵裝飾旁的窄人行道|老石牆與精品店街角/精緻的住商立面
paris-seine-bridge-railing|塞納河上的橋欄邊/石堤旁的河岸步道|橋欄與歷史立面全景/河岸旅行攝影構圖
paris-place-des-vosges-arcade|拱廊內的住宅門旁/連續拱門的石廊|草地、拱廊與紅磚全景/對稱的巴黎廣場
paris-montmartre-steps-cafe-corner|咖啡桌旁的石階平台/老牆旁的斜坡街角|石階與咖啡館的山坡街/山坡社區街景
london-soho-pub-signboard-street|濕地反光的酒吧門口/懸掛招牌下的店面旁|酒吧與窄街全景/娛樂區街景
london-shoreditch-red-brick-graffiti|潮濕人行道旁的塗鴉牆/貼滿貼紙的紅磚店角|街頭藝術與紅磚街區/東倫敦創意後街
london-camden-punk-corner|龐克店旁貼滿貼紙的柱子/海報與塗鴉的市集轉角|另類店面與市集招牌/龐克風街角
london-westminster-big-ben-riverbank|西敏橋欄杆與背後大笨鐘/面向國會的河岸步道|大笨鐘、國會與橋全景/經典泰晤士河景
london-notting-hill-colorful-terrace|粉彩排屋的門前台階/鐵欄杆旁的人行道|彩色排屋全景/安靜的排屋街
new-york-times-square-neon-plaza|巨型 LED 看板下的路邊/計程車與螢幕旁的廣場角|層疊螢幕與劇院招牌/看板夾出的曼哈頓街谷
new-york-soho-cast-iron-boutique|鑄鐵柱下的精品櫥窗/玻璃反光的街角|鑄鐵建築街區全景/下城時尚街景
new-york-brooklyn-bridge-view|鋼索旁的橋上步道/橋下的石板路邊|鋼索、石塔與天際線/東河橋樑城市景
new-york-chinatown-narrow-shop-signs|雙語招牌下的蔬果店旁/防火梯與遮棚的窄街角|招牌、防火梯與人行道全景/下曼哈頓社區街
new-york-dumbo-manhattan-bridge-street|倉庫間框住大橋的石板路/看得到橋的磚牆角|經典 DUMBO 街道中軸/布魯克林濱水倉庫街
rome-spanish-steps|西班牙階梯的平台/面向階梯的廣場邊|階梯與上方教堂全景/廣場與石階構圖
rome-trevi-fountain-street-corner|通往噴泉的小街角/噴泉廣場旁的石牆邊|噴泉與巴洛克立面全景/噴泉周邊街景
rome-trastevere-cobblestone-alley|赭色牆旁的石板巷角/窄巷小餐館桌邊|暖牆與百葉窗老巷/石板路社區街
rome-colosseum-stone-wall-view|石牆邊與背後拱門/古老石砌旁的遺址步道|競技場外觀全景/遺址區城市景
rome-old-town-cafe-warm-wall|暖色灰泥牆旁的咖啡桌/咖啡椅旁的石門邊|暖牆與戶外座位街/親密的社區街景
los-angeles-hollywood-boulevard-signs|劇院看板與星光大道旁/好萊塢招牌的店角|劇院、棕櫚與商店全景/娛樂大道街景
los-angeles-sunset-boulevard-palms-billboards|棕櫚與看板下的人行道/矮店面旁的路邊|棕櫚、看板與矮房全景/電影感大道
los-angeles-venice-beach-boardwalk|店面旁看得到海灘/滑板場旁的步道|步道、店面與海岸全景/洛杉磯海岸街景
los-angeles-downtown-la-highrise-corner|玻璃與水泥高樓下的街角/高樓前的斑馬線邊|寬馬路與高樓街谷/現代商業中心
los-angeles-griffith-observatory-city-view|俯瞰城市的天文台欄杆/天文台旁的山坡步道|望向城市燈火全景/好萊塢山城市全景
special-ruins-school|教室門旁的雜亂走廊/雜草入侵的教室窗邊|走廊與中庭邊緣全景/荒廢校舍外觀
special-ruins-hospital|病房門旁的昏暗走廊/破損的護理站旁|成排病房門的長廊/植物入侵的院內
special-ruins-hotel|破損接待櫃台旁/客房長廊|大廳與樓梯全景/層疊走廊與客房門
special-ruins-city|拉下鐵門的店面旁/老舊公寓樓下|空蕩的荒廢街區/植物覆蓋的水泥建築
special-ruins-amusement-park|空售票亭旁/摩天輪下的裂縫步道|荒廢遊樂設施全景/褪色的園區廣場
special-old-apartment|老公寓樓梯間入口/陽台下的信箱與管線旁|陽台與樓梯的老住宅全景/老公寓中庭
special-japanese-residential-alley|平視窄巷深處/單車與電線桿旁的家門口|矮房與電線的安靜街道/小門與日常物件的巷弄`;
export const POSITION_ZH = Object.fromEntries(POSITION_TEXT.trim().split('\n').map(line => {
  const [id, street, city] = line.split('|');
  return [id, { 'street-only': street.split('/'), cityscape: city.split('/') }];
}));

export const NEW_FIELDS = {
  weather: ['天氣', [
    { id: 'drizzle', zh: '小雨', en: 'light drizzle with fine rain in the air and damp surfaces' },
    { id: 'heavy-rain', zh: '大雨', en: 'heavy rain with visible rain streaks and water running over the ground' },
    { id: 'after-rain', zh: '雨後', en: 'just after rain, with wet ground and scattered puddles' },
    { id: 'mist', zh: '薄霧', en: 'thin mist softening the distant layers' },
    { id: 'snow', zh: '下雪', en: 'falling snow with a light layer settled on the ground' },
    { id: 'wind', zh: '強風', en: 'strong wind visible in leaves, branches, and loose fabric' }]],
  season: ['季節', [
    { id: 'spring', zh: '春櫻', en: 'spring with cherry blossoms in bloom' },
    { id: 'summer', zh: '盛夏', en: 'high summer with full green foliage' },
    { id: 'autumn', zh: '秋楓', en: 'autumn with red and golden leaves' },
    { id: 'winter', zh: '寒冬', en: 'midwinter with bare branches and cold air' }]],
  crowd: ['人潮', [
    { id: 'empty', zh: '空無一人', en: 'no people in view', withPerson: 'no other people in view' },
    { id: 'few', zh: '零星路人', en: 'a few passersby in the distance' },
    { id: 'everyday', zh: '日常人流', en: 'an everyday flow of people through the space' },
    { id: 'packed', zh: '擁擠人潮', en: 'a dense crowd filling the space' }]],
};

const FOCUS = ['free-framing', 'signs-storefronts', 'windows-reflections', 'alley-corner-depth', 'ground-rain-texture', 'sky-building-slice', 'landmark-fragment'];
const place = (id, zh, name, image, indoors, cues, street, city, aerial, zhStreet, zhCity, guard, glass, focus) => ({
  image, zhStreet, zhCity,
  data: { id, city: 'Special Location', country: '', district: name[0].toUpperCase() + name.slice(1), locationName: name, labelZh: '特殊地點｜' + zh,
    landmarkCues: cues, streetPositions: street, cityscapePositions: city, aerialPositions: [aerial], realismGuards: [guard], generic: true,
    framing: { ...(indoors && { indoors: true }), capture: { 'through-window': glass }, focus: Object.fromEntries(FOCUS.map((key, i) => [key, focus[i]])) } },
});
const URBAN = 'locations:城市與社群感-urban-social-snapshots:', INDOOR = 'locations:生活感室內-indoor-lifestyle:';
export const NEW_PLACES = [
  place('special-subway-platform', '地鐵月台', 'subway platform', URBAN + '室內-無人月台長椅區:4', true,
    ['worn plastic bench seating', 'tiled wall panels and metal columns', 'platform edge markings'],
    ['beside the bench looking along the platform edge', 'next to a metal column facing the tiled wall'],
    ['from one end of the platform toward the far tunnel', 'across the empty tracks toward the opposite wall'],
    'from a raised camera inside the station, looking down along the platform edge',
    ['長椅旁沿月台邊看', '金屬柱旁面向磁磚牆'], ['從月台一端看向隧道', '隔著軌道看對面牆'],
    'keep the platform underground with its tiled walls', 'shot through a train window toward the platform bench',
    ['Frame the worn edge of the plastic bench', 'Frame the small station sign plate on the tiled wall', 'Catch the platform lights reflected in the tiles', 'Follow the platform edge toward the tunnel', 'Pick out the platform edge markings and scuffed floor', 'Crop the ceiling line where it meets the columns', 'Isolate a metal column against the tiled wall']),
  place('special-commuter-train', '電車車廂', 'Japanese commuter train car', URBAN + '室內-電車車廂側面走道視角:9', true,
    ['overhead hand straps and vertical grab poles', 'side bench seats', 'sliding doors, train windows, and route map panels'],
    ['beside the sliding doors looking along the bench seats', 'from the aisle beneath the hand straps'],
    ['down the full length of the car from the end door', 'across the aisle toward the opposite windows'],
    'from a raised camera inside the car, looking down along the aisle and bench seats',
    ['車門旁沿座椅看', '吊環下方的走道'], ['從車廂尾端看整節車廂', '隔著走道看對面車窗'],
    'keep the view inside a single commuter train car', 'shot through the train window with the interior reflected in the glass',
    ['Frame a row of hanging hand straps', 'Frame the route map panel above the doors', 'Catch the seats reflected in the train windows', 'Follow the aisle toward the end door', 'Pick out the floor texture beside the sliding doors', 'Crop the overhead rail where it meets the ceiling', 'Isolate a grab pole against the window light']),
  place('special-wooden-library', '木造圖書館', 'historic wooden library', INDOOR + '室內-木造圖書館閱讀桌旁:13', true,
    ['aged wood reading tables', 'desk lamps and stacked books', 'rows of tall shelves'],
    ['beside a reading table looking past the desk lamp', 'between two shelf rows at the edge of the reading area'],
    ['across the reading room toward the tall shelves', 'along the central row of reading tables'],
    'from a raised camera inside the reading room, looking down across the tables and lamps',
    ['閱讀桌旁越過檯燈看', '閱讀區旁的書架之間'], ['橫跨閱覽室看高書架', '沿著中央閱讀桌看'],
    'keep the aged wood and the working order of a library in use', 'shot through a window pane into the reading room, with shelves visible beyond',
    ['Frame a stack of books beside the desk lamp', 'Frame the end panel of a bookshelf', 'Catch the desk lamp reflected in the window pane', 'Follow the gap between two shelf rows', 'Pick out the worn wooden floor beneath the tables', 'Crop the top of the shelves where they meet the ceiling', 'Isolate the wood grain at the corner of a reading table']),
  place('special-american-diner', '復古美式餐廳', 'retro American diner', INDOOR + '室內-復古美式-diner:12', true,
    ['red leather booth seating', 'chrome-edged tables and counter stools', 'a jukebox in the corner'],
    ['from the booth edge across the chrome table', 'beside the counter stools facing the jukebox corner'],
    ['from the entrance across the booths and counter', 'along the counter toward the jukebox corner'],
    'from a raised camera inside the diner, looking down over the booths and tiled floor',
    ['卡座旁越過鍍鉻桌看', '吧檯椅旁面向點唱機'], ['從入口看整間店', '沿吧檯看向點唱機'],
    'keep the booths, counter, and floor tiles at the scale of a real diner', 'shot through the front window with the red booths visible inside',
    ['Frame the chrome edge of a table', 'Frame the jukebox and its lit panel', 'Catch the red booths reflected in the front window', 'Follow the row of counter stools', 'Pick out the checkered floor beside the booths', 'Crop the top of the booth backrest against the window', 'Isolate the curve of a red leather booth']),
  place('special-rooftop-skyline', '高樓頂樓天際線', 'high-rise rooftop overlooking a modern city', URBAN + '戶外-高樓頂樓城市天際線:54', false,
    ['rooftop guardrail and concrete parapet', 'layered urban towers in the distance', 'a broad rooftop ledge'],
    ['beside the parapet looking along the guardrail', 'from the middle of the roof toward the skyline'],
    ['across the rooftop with the full skyline beyond', 'from the rooftop corner where two sides of the city are visible'],
    'from a raised camera above the roof, looking down over the parapet and city blocks',
    ['矮牆旁沿欄杆看', '屋頂中央面向天際線'], ['整片屋頂與天際線', '看得到兩側城市的屋頂角落'],
    'keep the rooftop surface and guardrail visible in front of the city', 'shot through a stairwell window toward the rooftop and skyline',
    ['Frame a section of the guardrail against the city', 'Frame the rooftop access door', 'Catch the skyline reflected in a rooftop window', 'Follow the parapet toward the far corner', 'Pick out the weathered concrete roof surface', 'Frame the strip of sky above the distant towers', 'Isolate one distant tower beyond the parapet']),
  place('special-resort-pool', '度假村泳池露台', 'resort poolside terrace', URBAN + '戶外-飯店度假村泳池露台:55', false,
    ['swimming pool edge and wet stone deck', 'lounge chairs and palm planters', 'balcony facade with wall lamps'],
    ['at the pool edge looking across the water', 'beside a lounge chair facing the palm planters'],
    ['from the far end of the pool toward the balcony facade', 'across the terrace with the pool and lounge chairs in view'],
    'from a raised balcony, looking down over the pool and stone deck',
    ['池邊越過水面看', '躺椅旁面向棕櫚盆栽'], ['從泳池盡頭看建築立面', '泳池與躺椅的露台全景'],
    'keep the pool, deck, and facade at the scale of a single resort terrace', 'shot through a glass terrace door toward the pool',
    ['Frame a lounge chair corner beside the water', 'Frame the wall lamps on the balcony facade', 'Catch the facade reflected in the pool', 'Follow the pool edge toward the planters', 'Pick out the wet stone deck', 'Frame the strip of sky above the balcony facade', 'Isolate palm leaves against the balcony wall']),
  place('special-opera-house', '歌劇院', 'opulent opera house interior', INDOOR + '室內-宮廷音樂廳-歌劇院:37', true,
    ['rows of velvet seats', 'chandelier fixtures', 'ornate balcony rails and carved wall panels'],
    ['from the side aisle beside the velvet seats', 'beneath the balcony looking toward the chandelier'],
    ['from the rear of the hall across the seat rows toward the stage', 'from one side balcony across the auditorium'],
    'from an upper balcony, looking down over the seat rows and aisles',
    ['絲絨座椅旁的側走道', '包廂下方看向吊燈'], ['從後排看向舞台', '從側邊包廂看整個廳'],
    'keep the carved decoration and seat rows at believable scale', 'shot through a glass box-door panel into the auditorium',
    ['Frame the curve of a velvet seat row', 'Frame a carved doorway at the side aisle', 'Catch the chandelier reflected in a polished surface', 'Follow the side aisle toward the stage', 'Pick out the aisle carpet beside the seats', 'Crop the ornate ceiling around the chandelier', 'Isolate a section of the balcony rail']),
  place('special-live-house-backstage', 'Live House 後台', 'underground live house backstage', INDOOR + '室內-地下-live-house-後台:23', true,
    ['stacked road cases and a guitar amp', 'black curtain and worn posters', 'cables and taped floor marks'],
    ['beside the road cases facing the black curtain', 'next to the poster wall looking across the cables'],
    ['from the back wall across the equipment toward the stage curtain', 'along the narrow backstage passage'],
    'from a raised camera inside the backstage area, looking down over the cases and cables',
    ['器材箱旁面向黑幕', '海報牆旁越過線材看'], ['從後牆看向舞台布幕', '沿著狹窄後台通道'],
    'keep the working clutter of a small music venue', 'shot through a small door window into the backstage area',
    ['Frame the metal corner of a road case', 'Frame the layered posters on the wall', 'Catch a work light reflected in a guitar amp panel', 'Follow the passage beside the black curtain', 'Pick out the taped marks and cables on the floor', 'Crop the lighting pipe where it meets the ceiling', 'Isolate the guitar amp against the curtain']),
];
for (const { data, zhStreet, zhCity } of NEW_PLACES) POSITION_ZH[data.id] = { 'street-only': zhStreet, cityscape: zhCity };
