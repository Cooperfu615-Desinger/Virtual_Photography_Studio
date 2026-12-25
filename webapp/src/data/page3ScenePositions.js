// 拍攝位置的中文名稱。順序與 page3WorldScenes.js 的 streetPositions、cityscapePositions 相同；
// 只列有兩個以上位置的地點。選值存的是序號，所以兩邊都只能往後加，不能重排。
export const SCENE_POSITION_LABELS = {
  'taipei-ximending-red-house-pedestrian': {
    'street-only': ['徒步街旁', '潮流招牌旁的店角', '紅樓廣場邊'],
    cityscape: ['隔著徒步區望向紅樓', '店面密集的寬街'],
  },
  'taipei-xinyi-taipei101-street-corner': {
    'street-only': ['看得到 101 的街角', '精品店前的斑馬線邊'],
    cityscape: ['信義大道正對 101', '玻璃商場間的廣場'],
  },
  'taipei-dihua-arcade-red-brick': {
    'street-only': ['騎樓下的貨堆旁', '紅磚店面與窄人行道'],
    cityscape: ['沿街長景看騎樓與老屋', '連續騎樓的老街'],
  },
  'taipei-huashan-red-brick-warehouse': {
    'street-only': ['紅磚倉庫牆邊', '工業大門旁的中庭步道'],
    cityscape: ['紅磚倉庫圍繞的中庭', '市中心的老廠房'],
  },
  'taipei-xiangshan-city-night-overlook': {
    'street-only': ['觀景欄杆前俯瞰 101', '石砌觀景步道邊'],
    cityscape: ['經典象山觀景點', '山腳下展開的燈海'],
  },
  'tokyo-shibuya-scramble-crossing': {
    'street-only': ['站前看板旁的路緣', '面向十字路口的街角'],
    cityscape: ['橫跨整個十字路口', '站前廣場與層疊螢幕'],
  },
  'tokyo-kabukicho-signboard-street': {
    'street-only': ['層疊招牌下方', '潮濕的小酒吧門口'],
    cityscape: ['招牌與店面密集的街景', '發光招牌的路口'],
  },
  'tokyo-omotesando-glass-boutique-street': {
    'street-only': ['精品櫥窗邊', '玻璃立面旁的林蔭人行道'],
    cityscape: ['表參道大道全景', '林蔭與玻璃建築大道'],
  },
  'tokyo-shimokitazawa-vintage-alley': {
    'street-only': ['古著店窄巷轉角', '衣架與海報旁的店面'],
    cityscape: ['古著店與矮房的後街', '小巧的在地商店街'],
  },
  'tokyo-tokyo-tower-zojoji-street-corner': {
    'street-only': ['鐵塔從矮房後升起的街角', '看得到鐵塔的參道邊'],
    cityscape: ['增上寺境內與背後鐵塔', '街道框住東京鐵塔'],
  },
  'osaka-dotonbori-ebisubashi-canal': {
    'street-only': ['人潮擁擠的橋上', '潮濕的河邊步道', '層疊的餐廳招牌前'],
    cityscape: ['戎橋上正對運河', '河邊步道看橋與看板'],
  },
  'osaka-shinsekai-tsutenkaku-shopping-street': {
    'street-only': ['通天閣下的商店街', '燈籠與招牌旁的老餐廳'],
    cityscape: ['街道盡頭的通天閣', '復古娛樂街街景'],
  },
  'osaka-shinsaibashi-suji-shopping-arcade': {
    'street-only': ['拱廊內的店面旁', '頂棚連續的步行道'],
    cityscape: ['沿拱廊往深處看', '有頂棚的商店街'],
  },
  'osaka-umeda-underpass-elevated-street': {
    'street-only': ['鐵道柱旁的小店前', '高架軌道下的暗處'],
    cityscape: ['高架橋下的寬街', '高架結構框住的商業街'],
  },
  'osaka-castle-park-fortress-view': {
    'street-only': ['石牆外看得到天守的步道', '面向大阪城的護城河欄杆'],
    cityscape: ['護城河、石牆與天守全景', '現代城市中的城郭'],
  },
  'seoul-hongdae-youth-culture-street': {
    'street-only': ['熱鬧街邊的店面旁', '海報與小服飾店的步行道'],
    cityscape: ['韓文招牌層疊的寬街', '青年商圈街景'],
  },
  'seoul-seongsu-industrial-cafe-district': {
    'street-only': ['水泥牆咖啡館入口', '倉庫改造店面轉角'],
    cityscape: ['改造廠房與咖啡館街', '當代設計街區'],
  },
  'seoul-myeongdong-neon-commercial-street': {
    'street-only': ['明亮招牌下的美妝店前', '霓虹層疊的步行街'],
    cityscape: ['招牌與人潮密集的寬街', '兩側店面夾出的街谷'],
  },
  'seoul-bukchon-hanok-stone-wall-alley': {
    'street-only': ['韓屋門旁的石牆巷', '傳統屋簷夾著的坡道'],
    cityscape: ['韓屋屋頂與遠方城市', '歷史住宅街景'],
  },
  'seoul-han-river-bridge-cityscape': {
    'street-only': ['橋邊的河岸步道', '漢江欄杆旁的觀景處'],
    cityscape: ['橋樑與天際線全景', '河岸與公寓大樓全景'],
  },
  'hong-kong-central-pottinger-street-signs': {
    'street-only': ['舊招牌旁的石階', '陡斜巷口與層疊店面'],
    cityscape: ['往上看石板街全景', '中環的山坡老街'],
  },
  'hong-kong-mong-kok-neon-dense-signs': {
    'street-only': ['伸出式招牌下的店面旁', '小巴與直式招牌旁的濕路邊'],
    cityscape: ['招牌與車流的街谷', '九龍密集商業街'],
  },
  'hong-kong-temple-street-night-market': {
    'street-only': ['塑膠凳旁的路邊桌', '帆布與招牌下的攤位旁'],
    cityscape: ['餐桌與店面全景', '夜市街道縱深'],
  },
  'hong-kong-causeway-bay-tram-street': {
    'street-only': ['店面旁的電車站', '雙層電車駛過的路邊'],
    cityscape: ['電車軌道與商場街景', '高樓間的電車道'],
  },
  'hong-kong-victoria-harbour-star-ferry': {
    'street-only': ['天星碼頭招牌旁的欄杆', '面向天際線的尖沙咀海濱'],
    cityscape: ['碼頭與港島天際線全景', '海濱長廊街景'],
  },
  'paris-trocadero-eiffel-steps': {
    'street-only': ['石階平台與背後鐵塔', '面向鐵塔的露台欄杆'],
    cityscape: ['廣場望向鐵塔全景', '石階與鐵塔中軸線'],
  },
  'paris-marais-stone-corner-boutique': {
    'street-only': ['精品店門旁的石牆角', '鑄鐵裝飾旁的窄人行道'],
    cityscape: ['老石牆與精品店街角', '精緻的住商立面'],
  },
  'paris-seine-bridge-railing': {
    'street-only': ['塞納河上的橋欄邊', '石堤旁的河岸步道'],
    cityscape: ['橋欄與歷史立面全景', '河岸旅行攝影構圖'],
  },
  'paris-place-des-vosges-arcade': {
    'street-only': ['拱廊內的住宅門旁', '連續拱門的石廊'],
    cityscape: ['草地、拱廊與紅磚全景', '對稱的巴黎廣場'],
  },
  'paris-montmartre-steps-cafe-corner': {
    'street-only': ['咖啡桌旁的石階平台', '老牆旁的斜坡街角'],
    cityscape: ['石階與咖啡館的山坡街', '山坡社區街景'],
  },
  'london-soho-pub-signboard-street': {
    'street-only': ['濕地反光的酒吧門口', '懸掛招牌下的店面旁'],
    cityscape: ['酒吧與窄街全景', '娛樂區街景'],
  },
  'london-shoreditch-red-brick-graffiti': {
    'street-only': ['潮濕人行道旁的塗鴉牆', '貼滿貼紙的紅磚店角'],
    cityscape: ['街頭藝術與紅磚街區', '東倫敦創意後街'],
  },
  'london-camden-punk-corner': {
    'street-only': ['龐克店旁貼滿貼紙的柱子', '海報與塗鴉的市集轉角'],
    cityscape: ['另類店面與市集招牌', '龐克風街角'],
  },
  'london-westminster-big-ben-riverbank': {
    'street-only': ['西敏橋欄杆與背後大笨鐘', '面向國會的河岸步道'],
    cityscape: ['大笨鐘、國會與橋全景', '經典泰晤士河景'],
  },
  'london-notting-hill-colorful-terrace': {
    'street-only': ['粉彩排屋的門前台階', '鐵欄杆旁的人行道'],
    cityscape: ['彩色排屋全景', '安靜的排屋街'],
  },
  'new-york-times-square-neon-plaza': {
    'street-only': ['巨型 LED 看板下的路邊', '計程車與螢幕旁的廣場角'],
    cityscape: ['層疊螢幕與劇院招牌', '看板夾出的曼哈頓街谷'],
  },
  'new-york-soho-cast-iron-boutique': {
    'street-only': ['鑄鐵柱下的精品櫥窗', '玻璃反光的街角'],
    cityscape: ['鑄鐵建築街區全景', '下城時尚街景'],
  },
  'new-york-brooklyn-bridge-view': {
    'street-only': ['鋼索旁的橋上步道', '橋下的石板路邊'],
    cityscape: ['鋼索、石塔與天際線', '東河橋樑城市景'],
  },
  'new-york-chinatown-narrow-shop-signs': {
    'street-only': ['雙語招牌下的蔬果店旁', '防火梯與遮棚的窄街角'],
    cityscape: ['招牌、防火梯與人行道全景', '下曼哈頓社區街'],
  },
  'new-york-dumbo-manhattan-bridge-street': {
    'street-only': ['倉庫間框住大橋的石板路', '看得到橋的磚牆角'],
    cityscape: ['經典 DUMBO 街道中軸', '布魯克林濱水倉庫街'],
  },
  'rome-spanish-steps': {
    'street-only': ['西班牙階梯的平台', '面向階梯的廣場邊'],
    cityscape: ['階梯與上方教堂全景', '廣場與石階構圖'],
  },
  'rome-trevi-fountain-street-corner': {
    'street-only': ['通往噴泉的小街角', '噴泉廣場旁的石牆邊'],
    cityscape: ['噴泉與巴洛克立面全景', '噴泉周邊街景'],
  },
  'rome-trastevere-cobblestone-alley': {
    'street-only': ['赭色牆旁的石板巷角', '窄巷小餐館桌邊'],
    cityscape: ['暖牆與百葉窗老巷', '石板路社區街'],
  },
  'rome-colosseum-stone-wall-view': {
    'street-only': ['石牆邊與背後拱門', '古老石砌旁的遺址步道'],
    cityscape: ['競技場外觀全景', '遺址區城市景'],
  },
  'rome-old-town-cafe-warm-wall': {
    'street-only': ['暖色灰泥牆旁的咖啡桌', '咖啡椅旁的石門邊'],
    cityscape: ['暖牆與戶外座位街', '親密的社區街景'],
  },
  'los-angeles-hollywood-boulevard-signs': {
    'street-only': ['劇院看板與星光大道旁', '好萊塢招牌的店角'],
    cityscape: ['劇院、棕櫚與商店全景', '娛樂大道街景'],
  },
  'los-angeles-sunset-boulevard-palms-billboards': {
    'street-only': ['棕櫚與看板下的人行道', '矮店面旁的路邊'],
    cityscape: ['棕櫚、看板與矮房全景', '電影感大道'],
  },
  'los-angeles-venice-beach-boardwalk': {
    'street-only': ['店面旁看得到海灘', '滑板場旁的步道'],
    cityscape: ['步道、店面與海岸全景', '洛杉磯海岸街景'],
  },
  'los-angeles-downtown-la-highrise-corner': {
    'street-only': ['玻璃與水泥高樓下的街角', '高樓前的斑馬線邊'],
    cityscape: ['寬馬路與高樓街谷', '現代商業中心'],
  },
  'los-angeles-griffith-observatory-city-view': {
    'street-only': ['俯瞰城市的天文台欄杆', '天文台旁的山坡步道'],
    cityscape: ['望向城市燈火全景', '好萊塢山城市全景'],
  },
  'special-ruins-school': {
    'street-only': ['教室門旁的雜亂走廊', '雜草入侵的教室窗邊'],
    cityscape: ['走廊與中庭邊緣全景', '荒廢校舍外觀'],
  },
  'special-ruins-hospital': {
    'street-only': ['病房門旁的昏暗走廊', '破損的護理站旁'],
    cityscape: ['成排病房門的長廊', '植物入侵的院內'],
  },
  'special-ruins-hotel': {
    'street-only': ['破損接待櫃台旁', '客房長廊'],
    cityscape: ['大廳與樓梯全景', '層疊走廊與客房門'],
  },
  'special-ruins-city': {
    'street-only': ['拉下鐵門的店面旁', '老舊公寓樓下'],
    cityscape: ['空蕩的荒廢街區', '植物覆蓋的水泥建築'],
  },
  'special-ruins-amusement-park': {
    'street-only': ['空售票亭旁', '摩天輪下的裂縫步道'],
    cityscape: ['荒廢遊樂設施全景', '褪色的園區廣場'],
  },
  'special-old-apartment': {
    'street-only': ['老公寓樓梯間入口', '陽台下的信箱與管線旁'],
    cityscape: ['陽台與樓梯的老住宅全景', '老公寓中庭'],
  },
  'special-japanese-residential-alley': {
    'street-only': ['平視窄巷深處', '單車與電線桿旁的家門口'],
    cityscape: ['矮房與電線的安靜街道', '小門與日常物件的巷弄'],
  },
  'special-subway-platform': {
    'street-only': ['長椅旁沿月台邊看', '金屬柱旁面向磁磚牆'],
    cityscape: ['從月台一端看向隧道', '隔著軌道看對面牆'],
  },
  'special-commuter-train': {
    'street-only': ['車門旁沿座椅看', '吊環下方的走道'],
    cityscape: ['從車廂尾端看整節車廂', '隔著走道看對面車窗'],
  },
  'special-wooden-library': {
    'street-only': ['閱讀桌旁越過檯燈看', '閱讀區旁的書架之間'],
    cityscape: ['橫跨閱覽室看高書架', '沿著中央閱讀桌看'],
  },
  'special-american-diner': {
    'street-only': ['卡座旁越過鍍鉻桌看', '吧檯椅旁面向點唱機'],
    cityscape: ['從入口看整間店', '沿吧檯看向點唱機'],
  },
  'special-rooftop-skyline': {
    'street-only': ['矮牆旁沿欄杆看', '屋頂中央面向天際線'],
    cityscape: ['整片屋頂與天際線', '看得到兩側城市的屋頂角落'],
  },
  'special-resort-pool': {
    'street-only': ['池邊越過水面看', '躺椅旁面向棕櫚盆栽'],
    cityscape: ['從泳池盡頭看建築立面', '泳池與躺椅的露台全景'],
  },
  'special-opera-house': {
    'street-only': ['絲絨座椅旁的側走道', '包廂下方看向吊燈'],
    cityscape: ['從後排看向舞台', '從側邊包廂看整個廳'],
  },
  'special-live-house-backstage': {
    'street-only': ['器材箱旁面向黑幕', '海報牆旁越過線材看'],
    cityscape: ['從後牆看向舞台布幕', '沿著狹窄後台通道'],
  },
};
