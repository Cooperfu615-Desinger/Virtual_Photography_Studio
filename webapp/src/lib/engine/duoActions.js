// Explicit permanent keys, independent of the display order. Flags describe
// occupied limbs, gaze and placement in initiator/partner order.
function group(group, rows) {
  return rows.trim().split('\n').map(row => {
    const [id, zh, en, flags = ''] = row.split('|');
    const owns = Object.entries({a:'hand1',b:'hand2',x:'gaze1',y:'gaze2',h:'head1',i:'head2'})
      .filter(([flag]) => flags.includes(flag)).map(([,key]) => key);
    return {group, id, zh, en, owns, fixed:flags.includes('f')};
  });
}
export const variations = {
  precise:['精準指定','precisely held poses'],
  slight:['輕微變化','subtle differences in shoulder height'],
  natural:['自然互動','relaxed asymmetry, slightly staggered reactions'],
  candid:['即興抓拍','an unposed split second between gestures'],
};
export const actions = [
  ...group('自然合照', `
stand|並肩站立|Standing side by side
lean|微微靠近|$1 leans slightly toward $2
touch|肩膀輕碰|Standing with shoulders brushing
pocket|單人插袋|$1 slips a hand into a pocket beside $2|a
cross|抱胸相伴|$1 folds her arms beside $2|a
backs|背靠背|Standing back to back
ahead|前後錯位|$1 stands a step ahead of $2|f
side|側身相靠|$1 rests her side against $2
inward|向內傾靠|Both lean gently inward
weight|單腳重心|$1 shifts her weight onto one leg beside $2
heels|踮腳合照|$1 rises on tiptoe beside $2
elbows|手肘輕碰|Standing elbow to elbow|ab`),
  ...group('閨蜜互動', `
shoulder|單手搭肩|$1 drapes an arm over the shoulders of $2|a
arms|互相搭肩|Arms around each other's shoulders|ab
link|挽著手臂|$1 links arms with $2|ab
hug|側面環抱|$1 hugs $2 from the side|a
rest|頭靠肩膀|$1 rests her head on the shoulder of $2|h
cheek|臉頰相貼|Cheek to cheek|hi
whisper|耳邊悄悄話|$1 leans close to whisper in the ear of $2|h
push|輕推玩笑|$1 playfully nudges $2|a
hair|整理頭髮|$1 smooths the hair of $2|a
collar|整理衣領|$1 straightens the collar of $2|a
surprise|背後搭肩|$1 reaches from behind to tap the shoulder of $2|af
hold|牽手前行|Walking hand in hand|ab
pull|拉著往前|$1 leads $2 forward by the hand|ab
phone|共看手機|$1 holds a phone and both look down at its screen|axyhi
share|分享照片|$1 shows $2 a photo on her phone|ay
pinky|勾小指|Linking little fingers|ab
five|擊掌|Palms meeting in a high five|ab
heart|合比愛心|Each contributes half a heart with one hand|ab`),
  ...group('日常抓拍', `
chat|邊走邊聊|Walking side by side in conversation
follow|一前一後|$1 walks a pace behind $2
wait|回頭等待|$1 turns back to wait for $2|h
stop|停下腳步|$1 pauses while $2 keeps walking
far|一起遠眺|Both look into the distance|xy
point|指向遠方|$1 points and $2 follows her gesture with her eyes|ay
bag|整理包包|$1 checks her bag while $2 waits|ax
browse|各自分心|$1 reads her phone while $2 looks around|axy
listen|專心聆聽|$1 speaks while $2 listens
laugh|邊走邊笑|Walking mid-laugh
pass|擦肩而過|Passing one another in opposite directions
wave|揮手招呼|$1 waves to $2|a
gift|遞出禮物|$1 hands a small gift to $2|ab
map|討論方向|$1 unfolds a map for $2|a
steps|扶下階梯|$1 offers $2 a steady hand down a step|ab
umbrella|共撐雨傘|$1 holds an umbrella over both|a
toast|舉杯相碰|Clinking glasses together|ab
read|共讀一本書|$1 holds a book open for $2|a
shop|櫥窗前駐足|Both pause to study a shop window|xy
race|小跑追上|$1 jogs to catch up with $2`),
  ...group('坐姿休息', `
bench|長椅並坐|Seated together on a bench
across|相對而坐|Seated facing each other
chair|一坐一站|$1 sits while $2 stands beside her
over|從後方靠近|$1 leans over seated $2 from behind|f
squat|坐姿與蹲姿|$1 crouches beside seated $2
seated-rest|坐著靠肩|Seated $1 rests her head on the shoulder of $2|h
floor|地面背靠背|Sitting back to back on the floor
stairs|階梯高低坐|$1 sits one step above $2
legs|盤腿與伸腿|$1 sits cross-legged while $2 stretches her legs out
chair-back|倚靠椅背|$1 leans on the back of the chair occupied by $2
sofa|沙發兩端|Sitting at opposite ends of a sofa
wall|靠牆席坐|Sitting against a wall together
edge|並坐垂腿|Seated on a ledge with legs dangling
kneel|坐姿與跪姿|$1 kneels next to seated $2
table|隔桌交談|Seated in conversation across a table`),
  ...group('時尚寫真', `
parallel|平行正面|Standing parallel facing the camera
profile|正面與側面|$1 faces the camera, $2 in profile
reverse|正面與背面|$1 faces the camera, $2 has her back to it
offset|交錯站位|Staggered editorial stances
levels|高低層次|$1 strikes a low pose beside upright $2
apart|背靠背遠望|Back to back looking in opposite directions|xy
near|前後景人像|$1 close to the lens, $2 further back|f
stool|高腳凳造型|$1 perches on a stool beside standing $2
mirror|對稱造型|Mirrored fashion poses
contrast|非對稱造型|Contrasting angular and fluid poses
sweep|撥髮與凝視|$1 sweeps her hair back as $2 meets the lens|ay
turn|背面回眸|$1 glances over her shoulder beside front-facing $2|xh
runway|交錯走秀|Crossing paths in long runway strides
studio|倚牆站姿|$1 leans against a wall beside upright $2
silhouette|相反側影|Opposing profiles with a narrow gap`),
  ...group('情感互動', `
close|面對面靠近|Leaning close face to face
forehead|額頭輕靠|Foreheads gently touching|hi
embrace|側身相擁|Arms around each other's waists|ab
behind|背後環抱|$1 embraces $2 from behind|af
face|輕捧臉頰|$1 cups the cheek of $2|a
strand|撥開髮絲|$1 tucks a strand behind the ear of $2|a
eyes|牽手對望|Holding hands with eyes locked|abxy
nest|倚在懷中|$1 nestles in the arms of $2|b
return|相擁回望|Embracing and looking back at the camera|abxyhi
kiss|輕吻臉頰|$1 kisses the cheek of $2|h
palm|掌心相貼|Palms resting against one another|ab
nose|鼻尖輕碰|Noses barely touching|hi`),
  ...group('自拍互動', `
self|伸手自拍|$1 extends an arm for a selfie with $2|a
peek|後方探頭|$2 peeks from behind $1 during a selfie|afi
tight|貼臉自拍|$1 takes a cheek-to-cheek selfie with $2|ahi
peace|自拍比耶|$1 takes a selfie while $2 flashes a peace sign|ab
reflection|鏡面自拍|$1 holds a phone toward a mirror beside $2|a
photo|替對方拍照|$1 photographs $2 with a phone|ax
jump|突然入鏡|$2 jumps into the selfie taken by $1|a
review|檢查照片|Both review the last selfie on a phone held by $1|axy
adjust|調整角度|$2 guides the selfie arm of $1|ab
high|高舉自拍|$1 holds the selfie camera overhead|a
low|低位自拍|$1 holds the selfie camera near waist level|a
timer|倒數合照|Both hurry into position for a timed photo`),
  ...group('躺姿放鬆', `
supine|並肩仰躺|Lying side by side face up
opposite|頭靠頭反向躺|Lying head to head with bodies extending opposite ways
recline|仰躺與側躺|$1 lies face up beside side-lying $2
talk|側躺聊天|Lying on their sides facing each other
beside|一坐一躺|$1 sits beside reclining $2
lap|膝上休息|$1 rests her head in the lap of seated $2|h
prone|趴著看手機|Lying prone sharing a phone held by $1|axy
lounge|沙發放鬆|Reclining together on a sofa
grass|草地望天|Lying on grass gazing skyward|xy
nap|閉眼小憩|$1 rests with eyes closed while $2 watches her|xy
prop|手肘撐起|$1 props herself on an elbow beside reclining $2|a
pillow|共枕側躺|Sharing a pillow lying on their sides|hi`),
  // Added 2026-12-25. New actions go below this line, so earlier ones keep their order.
  ...group('日常抓拍', `
menu|一起看菜單|$1 holds a menu open and $2 leans in to read it|axy
dessert|分享甜點|$1 offers $2 a forkful of dessert|a
earbuds|共用耳機|$1 and $2 share one pair of wired earphones, one earbud each
scarf|幫忙圍圍巾|$1 wraps a scarf around the neck of $2|ab
earring|幫忙戴耳環|$1 carefully fastens an earring for $2|ax
cook|一起做菜|$1 stirs a pan while $2 chops vegetables beside her|ab
taste|試吃一口|$1 holds out a spoon for $2 to taste|a
fold|一起摺衣服|$1 and $2 fold a bedsheet together, each holding two corners|ab
snack|挑選零食|$1 holds up two snack packets for $2 to choose from|ab
timetable|一起等車|$1 checks the time while $2 watches for the train|xy
rain|雨中快跑|$1 and $2 run through the rain under one jacket held overhead|ab`),
  ...group('閨蜜互動', `
twirl|牽手轉圈|$1 twirls $2 under a raised arm|ab
polish|幫忙擦指甲油|$1 paints the nails of $2, both seated close|axy
braid|幫忙編頭髮|$1 sits behind $2 and braids her hair|ax
cake|一起吹蠟燭|$1 holds a small cake and both blow out the candle|axy`),
  ...group('坐姿休息', `
picnic|野餐|$1 and $2 sit on a picnic blanket sharing fruit
movie|窩著看電影|$1 and $2 sit under one blanket watching a screen off frame|xy
doze|靠著睡著|$1 dozes on the shoulder of $2, who stays awake|hx`),
  ...group('時尚寫真', `
sitback|一坐一站回望|$1 sits facing away and looks back while $2 stands facing the camera|xh
coat|披著同一件外套|$1 and $2 stand wrapped in one oversized coat|ab`),
];
