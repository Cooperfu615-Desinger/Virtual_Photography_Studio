// 場景建模的背景路人庫。每筆:[中文說明, 英文片語]。
// near 只寫邊緣的模糊局部:出圖實測,前景寫成完整人物會搶走主角。
export const BYSTANDER_TYPES = {
  street: { zh: '街道商圈',
    near: [['白襯衫上班族的肩膀', 'the shoulder of a passing office worker in a white shirt'], ['路人的帆布包與手臂', 'the arm and canvas tote of a passer-by'], ['一把收起的傘與衣袖', 'the sleeve and folded umbrella of a pedestrian']],
    mid: [['兩個學生在店門口聊天', 'two students talk beside a storefront'], ['提帆布袋的長者走過', 'an older shopper with canvas bags walks by'], ['店員在門口整理貨架', 'a shop clerk in an apron restocks a rack outside a doorway'], ['外送員邊走邊看手機', 'a delivery rider in a windbreaker checks a phone beside a parked scooter'], ['牽著小孩的媽媽', 'a mother in a linen shirt leads a small child by the hand'], ['西裝男子邊走邊講電話', 'a man in a rumpled suit walks while talking on the phone']],
    far: [['過馬路的幾個人', 'a few people cross the street in the distance'], ['在店家前排隊的人', 'a short line waits outside a shop farther down'], ['撐傘或揹包的行人剪影', 'small figures with backpacks move farther down the street']] },
  night: { zh: '夜市夜生活',
    near: [['舉著小吃的手', 'a hand holding a paper tray of street food'], ['黑色外套的肩膀', 'the shoulder of someone in a black jacket'], ['晃過的背包', 'a swinging backpack of a passer-by']],
    mid: [['攤主在熱氣裡翻鍋', 'a stall owner works a pan through rising steam'], ['兩個朋友坐在矮凳上吃麵', 'two friends eat noodles on low stools'], ['下班族站著喝飲料', 'an office worker with a loosened tie drinks beside a stall'], ['情侶看著菜單招牌', 'a couple reads a lit menu board together'], ['端盤子的店員', 'a server in a stained apron carries bowls between tables'], ['靠牆滑手機的年輕人', 'a young man in a hoodie leans on a wall scrolling a phone']],
    far: [['招牌下的人群', 'a loose crowd gathers under the signs farther back'], ['排隊的攤位人龍', 'a queue forms at a distant stall'], ['走向深處的背影', 'several backs recede down the lane']] },
  landmark: { zh: '地標觀光',
    near: [['遊客舉起手機的手', 'a raised phone and forearm of a tourist'], ['背包與肩帶', 'the backpack strap and shoulder of a visitor'], ['被風吹起的圍巾一角', 'the corner of a passing scarf and coat']],
    mid: [['情侶互相拍照', 'a couple takes photos of each other'], ['拿地圖的旅人', 'a traveler in a sun hat studies a folded map'], ['坐在階梯休息的人', 'an older couple rests on a low step'], ['追鴿子的小孩', 'a child in a bright jacket chases pigeons'], ['街頭藝人調樂器', 'a street musician tunes a guitar'], ['導覽員舉著小旗', 'a tour guide holds up a small flag']],
    far: [['遠處的旅行團', 'a tour group clusters in the distance'], ['沿欄杆散步的人', 'small figures stroll along the far railing'], ['地標前拍照的人', 'visitors pose far off near the landmark']] },
  station: { zh: '車站月台',
    near: [['通勤者的背包與手臂', 'the backpack and arm of a passing commuter'], ['風衣下襬', 'the hem of a passing trench coat'], ['行李箱拉桿與手', 'a hand on a rolling suitcase handle']],
    mid: [['米色外套女子看手機', 'a woman in a beige coat checks her phone'], ['戴耳機的學生靠柱子', 'a student with headphones leans against a column'], ['西裝男子看手錶', 'a man in a grey suit glances at his watch'], ['提便當袋的長者', 'an older woman holds a lunch bag near the platform marking'], ['兩個同事低聲說話', 'two coworkers talk quietly'], ['拖行李箱的旅客', 'a traveler with a suitcase reads the departure sign']],
    far: [['月台排隊人群', 'a small group in mixed work clothes queues farther along'], ['下車走動的人', 'commuters step off farther down'], ['樓梯口的人影', 'figures climb a distant stairway']] },
  carriage: { zh: '電車車廂',
    near: [['握著吊環的手臂', 'a forearm holding a hanging strap'], ['鄰座乘客的肩膀', 'the shoulder of a neighboring passenger'], ['背在胸前的背包', 'the edge of a backpack worn in front']],
    mid: [['打瞌睡的上班族', 'an office worker dozes with arms folded'], ['看文庫本的學生', 'a student reads a small paperback'], ['抱著購物袋的長者', 'an older man holds a shopping bag on his lap'], ['扶著扶手看手機的人', 'a woman in a knit cardigan holds a pole and checks her phone'], ['兩個制服學生說笑', 'two students share a laugh by the doors'], ['戴口罩閉目的男子', 'a man with a face mask rests with eyes closed']],
    far: [['車廂另一端站著的人', 'standing riders fill the far end of the carriage'], ['車門旁的剪影', 'a few silhouettes stand by the far doors'], ['隔壁車廂的乘客', 'passengers are visible through the connecting door']] },
  shop: { zh: '室內店鋪',
    near: [['另一位客人的毛衣袖子', 'the cardigan sleeve of another customer'], ['購物籃與手', 'a hand holding a shopping basket'], ['客人的肩膀', 'the shoulder of a browsing customer']],
    mid: [['蹲著看商品的學生', 'a student crouches to read a label near a low shelf'], ['背心老闆整理東西', 'the elderly owner in a knit vest sorts items'], ['店員在櫃台後忙', 'a clerk works quietly behind the counter'], ['等待中的客人滑手機', 'a customer in a loose tee waits and scrolls a phone'], ['朋友兩人挑東西', 'two friends compare items in low voices'], ['獨自坐著喝咖啡的人', 'a man in shirtsleeves sits alone with a cup']],
    far: [['店深處挑東西的人', 'another customer browses deep in the back'], ['門口剛進來的人', 'someone steps in through the distant doorway'], ['窗外走過的行人', 'passers-by move outside the window']] },
  study: { zh: '校園圖書館',
    near: [['抱書的手臂', 'an arm carrying a stack of books'], ['背包一角', 'the corner of a school bag'], ['前座同學的肩膀', 'the shoulder of a person at the next desk']],
    mid: [['伏案寫字的學生', 'a student bends over a notebook'], ['兩人小聲討論', 'two students whisper over an open book'], ['踮腳拿書的人', 'someone on tiptoe returns a book to a shelf'], ['趴著睡覺的學生', 'a student naps with a head on folded arms'], ['館員推書車', 'a librarian pushes a book cart'], ['戴眼鏡的老師翻講義', 'a teacher with glasses leafs through handouts']],
    far: [['遠桌看書的人', 'readers sit at distant tables'], ['走廊經過的人', 'a few figures pass in the corridor'], ['窗邊的剪影', 'a silhouette stands by a far window']] },
  nature: { zh: '自然戶外',
    near: [['健行背包與肩膀', 'the pack and shoulder of a passing hiker'], ['登山杖與手', 'a hand gripping a trekking pole'], ['薄外套衣袖', 'the sleeve of a windbreaker']],
    mid: [['停下喝水的健行者', 'a hiker in a windbreaker pauses to drink water'], ['遛狗的人', 'a local walks a dog on a loose leash'], ['蹲著拍照的人', 'someone crouches to photograph the view'], ['並肩散步的老夫婦', 'an older couple walks side by side'], ['坐著休息的旅人', 'a traveler sits on a rock retying a shoe'], ['背相機的年輕人', 'a young man with a camera checks the screen']],
    far: [['遠處小小的人影', 'two tiny figures walk far ahead'], ['地平線上的剪影', 'a lone silhouette stands in the far distance'], ['遠方一小群人', 'a small group is barely visible farther on']] },
  leisure: { zh: '休閒海岸泳池',
    near: [['披著毛巾的肩膀', 'a towel-draped shoulder'], ['拿冷飲的手', 'a hand holding an iced drink'], ['草帽帽沿', 'the brim of a passing straw hat']],
    mid: [['躺椅上看書的人', 'a guest reads on a lounge chair'], ['滑板經過的青年', 'a skater in a faded tee rolls past'], ['買冰的情侶', 'a couple buys shaved ice at a small stand'], ['服務生端飲料', 'a waiter carries a tray of drinks'], ['坐欄杆聊天的朋友', 'two friends chat sitting on a low wall'], ['騎單車的人', 'a cyclist in a loose shirt rides by slowly']],
    far: [['遠處戲水或散步的人', 'small figures wade and stroll far off'], ['攤位前的人群', 'people mill around distant stalls'], ['遠方騎車的人', 'a few cyclists move along the far path']] },
  venue: { zh: '展演場館',
    near: [['觀眾的肩膀', 'the shoulder of an audience member'], ['掛著通行證的衣襟', 'a lanyard pass against a black shirt'], ['拿節目冊的手', 'a hand holding a folded program']],
    mid: [['調音的樂手', 'a musician tunes an instrument'], ['整理線材的工作人員', 'a crew member in black coils a cable'], ['入座中的觀眾', 'an older couple in evening clothes finds their seats'], ['低頭看節目冊的人', 'a guest reads a program'], ['靠牆聊天的團員', 'two band members talk against the wall'], ['引導員', 'an usher in uniform points the way']],
    far: [['遠處座席的觀眾', 'seated guests fill distant rows'], ['後場忙碌的人影', 'figures move in the dim back area'], ['包廂裡的剪影', 'silhouettes sit in far boxes']] },
};
// 私人房間不放路人;廢墟固定沒有人。
export const PRIVATE_PLACES = { 'special-japanese-washitsu': '私人房間', 'special-boutique-hotel-room': '私人房間' };
export function bystanderType(id) {
  if (id.startsWith('special-ruins-') || PRIVATE_PLACES[id]) return null;
  const rules = [['carriage', /commuter-train/], ['station', /subway-platform/], ['night', /kabukicho|dotonbori|night-market|claypot|soho-pub|hongdae|mong-kok|myeongdong|live-house$/],
    ['venue', /opera|live-house/], ['study', /classroom|library/], ['shop', /bookshop|lawson|laundry|diner/],
    ['nature', /forest|lakeside-boardwalk|rocky-shore|dunes|salt-lake/], ['leisure', /venice|resort-pool|rooftop/],
    ['landmark', /xiangshan|tokyo-tower|castle|victoria|trocadero|seine|westminster|brooklyn-bridge|times-square|spanish|trevi|colosseum|griffith|hallstatt|han-river|meguro/]];
  return rules.find(([, re]) => re.test(id))?.[0] || 'street';
}
