// 草圖新增內容。英文為草稿，尚未實際出圖驗證；做進產品前要逐條審閱。
const A=(id,zh,scenes,en,chestEn,more={})=>({id,zh,scenes,en,chestEn,...more});
const focus={focused:true},move={moving:true},sit={seated:true};
export const ACTIONS=[
 A('cafe-stirring-coffee','坐著攪拌咖啡',['cafe-corner'],'she sits at a small cafe table and slowly stirs her coffee with a spoon, looking down at the cup','She looks down with a calm face while stirring her coffee below the chest-up frame.',{...focus,...sit}),
 A('cafe-looking-outside','坐著看窗外',['cafe-corner'],'she sits at a small cafe table with her chin resting lightly on one hand and looks toward the window','She rests her chin lightly on one hand and looks toward the window.',{...focus,...sit}),
 A('cafe-using-laptop','坐著用筆電',['cafe-corner'],'she sits at a small cafe table and types on an open laptop, her attention on the screen','She looks down toward a laptop screen just below the chest-up frame.',{...focus,...sit}),
 A('mall-window-shopping','停下來看櫥窗',['shopping-mall','commercial-street'],'she has stopped in front of a shop window and looks at the items on display','She looks at a nearby shop window display.',focus),
 A('mall-carrying-bags','提著購物袋走',['shopping-mall','commercial-street'],'she walks at an easy pace with a paper shopping bag hanging from one hand','She walks at an easy pace; the shopping bag is below the chest-up frame.',move),
 A('mall-checking-directory','看樓層導覽',['shopping-mall'],'she stands at a floor directory and traces one line with her finger','She studies a floor directory in front of her.',focus),
 A('store-leaving','推門走出來',['convenience-store'],'she steps out through the glass door with one hand still on the handle','She steps out through the glass door, already looking ahead.',move),
 A('store-checking-receipt','低頭看收據',['convenience-store'],'she stands just outside the door and looks down at a short receipt in her hand','She looks down at a receipt held just below the chest-up frame.',focus),
 A('store-opening-drink','打開剛買的飲料',['convenience-store','neighborhood-vending'],'she stands to one side and twists open the cap of a bottled drink','She looks down while opening a bottled drink below the chest-up frame.',focus),
 A('book-pulling-out','從架上抽出一本書',['bookstore-aisle'],'she tilts one book out of the row with two fingers and looks at its spine','She looks at the spine of a book on the nearby shelf.',focus),
 A('book-standing-reading','站著翻書',['bookstore-aisle'],'she stands beside the shelf and reads an open book held in both hands','She looks down at an open book held just below the chest-up frame.',focus),
 A('book-carrying-stack','抱著幾本書走',['bookstore-aisle'],'she walks along the aisle with three books held against her side','She walks along the aisle; the books are below the chest-up frame.',move),
 A('station-departure-board','抬頭看時刻表',['train-station'],'she stands still in the concourse and looks up at the departure board','She looks up at a departure board above her.',focus),
 A('station-pulling-suitcase','拉著行李箱走',['train-station'],'she walks through the concourse pulling a small wheeled suitcase behind her','She walks through the concourse; the suitcase is below the chest-up frame.',move),
 A('station-buying-ticket','操作售票機',['train-station'],'she stands at a ticket machine and presses a button on its screen','She looks at a ticket machine screen in front of her.',focus),
 A('corner-waiting-signal','等紅燈',['street-corner','hachiko-waiting-area'],'she waits at the curb for the signal to change, looking across the road','She waits for the signal to change, looking across the road.',focus),
 A('corner-raising-hand','抬手招車',['street-corner','commercial-street'],'she stands near the curb with one arm raised toward the road','She looks toward the road with one arm raised at the edge of the frame.',focus),
 A('corner-holding-umbrella','撐傘站著',['street-corner','park-path','commercial-street','hachiko-waiting-area','neighborhood-vending'],'she stands under an open umbrella held in one hand','She stands under an open umbrella, its edge visible above her.',{lights:['rainy-daylight','after-rain-reflections']}),
 A('park-bench-reading','坐在長椅看書',['park-path'],'she sits on a park bench and reads a paperback held in both hands','She looks down at a book held just below the chest-up frame.',{...focus,...sit}),
 A('park-bench-sandwich','坐在長椅吃三明治',['park-path'],'she sits on a park bench holding a half-wrapped sandwich in both hands during a break','She takes a break, a sandwich held just below the chest-up frame.',sit),
 A('park-looking-up','抬頭看樹梢',['park-path','lakeside-deck'],'she has stopped walking and looks up toward the tree branches','She looks up toward the tree branches.',focus),
 A('street-looking-at-sign','抬頭看招牌',['commercial-street','street-corner'],'she stands in front of a shop and looks up at its sign','She looks up at a shop sign above her.',focus),
 A('street-peeking-in-shop','在店門口往裡看',['commercial-street'],'she pauses at an open shop entrance and looks inside','She pauses and looks into a shop entrance.',focus),
 A('street-eating-snack','邊走邊吃',['commercial-street'],'she walks slowly while holding a small street snack in one hand','She walks slowly; the snack is just below the chest-up frame.',move),
];
const OUT=['street-corner','park-path','neighborhood-vending','hachiko-waiting-area'];
export const LIGHTS=[
 ['early-morning-light','清晨柔光',[...OUT,'lakeside-deck','ryokan-engawa'],'pale early-morning daylight from a low sun with long soft shadows'],
 ['late-afternoon-sun','午後斜陽',[...OUT,'lakeside-deck','ryokan-engawa'],'low late-afternoon sunlight from one side with warm highlights and long shadows'],
 ['night-street-lamps','夜晚街燈',[...OUT,'convenience-store'],'night light from nearby street lamps and lit windows, with deep surrounding shadows'],
 ['rainy-daylight','雨天散射光',[...OUT,'convenience-store','lakeside-deck','ryokan-engawa'],'dim rainy daylight with soft reflections on wet surfaces'],
 ['window-side-daylight','窗邊自然光',['cafe-corner','bookstore-aisle','laundromat-washer','laundromat-folding','office-pantry','library-reading-table','retro-diner','train-side-aisle','train-bench'],'soft daylight entering from nearby windows on one side and fading into the interior'],
 ['night-interior-lamps','夜晚室內燈',['cafe-corner','laundromat-washer','laundromat-folding','office-pantry','library-reading-table','retro-diner','train-side-aisle','train-bench'],'interior lamps after dark, with the windows reflecting the room'],
 ['skylight-daylight','天窗日光',['shopping-mall','train-station'],'soft daylight falling from a high skylight, mixed with weaker interior lamps'],
 ['small-spot-lamps','局部投射燈',['shopping-mall','bookstore-aisle'],'small warm spot lamps lighting nearby surfaces, with darker space between them'],
 ['late-night-dim','深夜微暗',['train-station','platform-signboard'],'dim late-night light with several overhead lamps switched off'],
 ['arriving-train-light','列車進站光',['platform-signboard'],'headlights from an arriving train brushing one side of the platform, with dim fluorescent light elsewhere'],
 ['signage-glow','招牌光為主',['commercial-street'],'nearby shop signs acting as the main light, with colored spill and dark space behind her'],
 ['after-rain-reflections','雨後反光',['commercial-street'],'dusk light just after rain, with shop signs mirrored in the wet pavement'],
].map(([id,zh,scenes,en])=>({id,zh,scenes,en}));
export const POSITIONS=[
 {id:'across-the-street',zh:'從對街看過去',scenes:['street-corner','commercial-street','hachiko-waiting-area','neighborhood-vending','convenience-store'],lenses:['human-scale-35mm','short-telephoto-85mm','long-telephoto-135mm'],en:'the camera observes at eye level from across the street'},
 {id:'upper-floor-view',zh:'從樓上往下看',scenes:['shopping-mall','train-station','street-corner','commercial-street','hachiko-waiting-area'],lenses:['human-scale-35mm','short-telephoto-85mm','long-telephoto-135mm'],foregrounds:['none','passing-silhouette','pillar-edge'],en:'the camera observes from an upper-floor walkway, looking down over the public space'},
 {id:'walking-alongside',zh:'並肩同行的側面',scenes:['street-corner','park-path','shopping-mall','train-station','commercial-street','lakeside-deck','hachiko-waiting-area'],moving:true,lenses:['phone-wide','human-scale-35mm'],en:'the camera keeps pace beside her at eye level'},
 {id:'across-the-table',zh:'同桌對面',scenes:['cafe-corner','retro-diner','library-reading-table'],seated:true,lenses:['phone-wide','human-scale-35mm','short-telephoto-85mm'],foregrounds:['none','table-edge','railing-edge'],en:'the camera observes from the seat across the table at seated eye level'},
];
export const DISCOVERIES=[
 {id:'laughing-after-noticing',zh:'發現後笑出來',en:'she has just noticed the camera and breaks into an easy, unposed smile'},
 {id:'meeting-the-lens-by-chance',zh:'剛好對上視線',en:'she happens to look up and meet the camera, her expression still mid-thought'},
];
// 選了人潮時，先拿掉場景原文裡描述路人的片段，避免互相矛盾。
export const PEOPLE_TEXT={'cafe-corner':[', and ordinary customers moving naturally in the background'],'shopping-mall':[', and everyday foot traffic'],'convenience-store':[', and passing customers'],'bookstore-aisle':[', and quiet everyday movement'],'train-station':[', and commuters in the distance'],'park-path':[', and ordinary visitors in the middle distance'],'commercial-street':[', and people moving through the scene'],'train-side-aisle':[', nearby commuters as background context',' and nearby commuters'],'hachiko-waiting-area':[', clustered meeting crowds',', waiting crowds']};
// 拍法組合全部由現有的位置、前景、鏡頭、質感組成，沒有新文字。
export const SHOTS=[
 {id:'phone',zh:'手機隨手拍',note:'廣角、直出、角度不正',set:{position:'casual-phone-angle',foreground:'none',lens:'phone-wide',texture:'phone-processing'}},
 {id:'far',zh:'遠遠長焦',note:'距離遠、背景壓縮',set:{position:'distant-telephoto',foreground:'none',lens:'long-telephoto-135mm',texture:'compact-camera-grain'}},
 {id:'glass',zh:'隔著玻璃',note:'反光疊在畫面上',set:{position:'through-storefront-glass',foreground:'glass-reflection',lens:'human-scale-35mm',texture:'reflection-interference'}},
 {id:'door',zh:'門邊一瞥',note:'一側被牆角擋住',set:{position:'behind-architecture-edge',foreground:'soft-doorframe',lens:'short-telephoto-85mm',texture:'compact-camera-grain'}},
 {id:'shelf',zh:'貨架之間',note:'從縫隙看過去',set:{position:'through-shelf-gap',foreground:'shelf-edge',lens:'human-scale-35mm',texture:'compact-camera-grain'}},
 {id:'crowd',zh:'路人經過',note:'有人從鏡頭前走過',set:{position:'distant-telephoto',foreground:'passing-silhouette',lens:'short-telephoto-85mm',texture:'focus-imperfection'}},
];
const V='locations:城市與社群感-urban-social-snapshots:';
export const BORROW={'cafe-corner':V+'室內-法租界咖啡館靠窗座位:44','shopping-mall':'osaka-shinsaibashi-suji-shopping-arcade/street-only','convenience-store':V+'outdoor-lawson-storefront','bookstore-aisle':'special-secondhand-bookshop','train-station':V+'室內-無人月台長椅區:4','street-corner':V+'戶外-曼哈頓街角玻璃反射牆面:24','park-path':'osaka-castle-park-fortress-view/street-only','commercial-street':'seoul-myeongdong-neon-commercial-street/street-only'};
