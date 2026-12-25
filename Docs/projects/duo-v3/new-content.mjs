// 雙人草圖的建議內容。英文都是草稿，出圖效果 not_stated。
// 新動作：欄位與正式的 duoActions.js 相同。$1 是主動的人，$2 是配合的人。
export const NEW_ACTIONS=[
 ['日常抓拍','menu','一起看菜單','$1 holds a menu open and $2 leans in to read it','axy'],
 ['日常抓拍','dessert','分享甜點','$1 offers $2 a forkful of dessert','a'],
 ['日常抓拍','earbuds','共用耳機','$1 and $2 share one pair of wired earphones, one earbud each',''],
 ['日常抓拍','scarf','幫忙圍圍巾','$1 wraps a scarf around the neck of $2','ab'],
 ['日常抓拍','earring','幫忙戴耳環','$1 carefully fastens an earring for $2','ax'],
 ['日常抓拍','cook','一起做菜','$1 stirs a pan while $2 chops vegetables beside her','ab'],
 ['日常抓拍','taste','試吃一口','$1 holds out a spoon for $2 to taste','a'],
 ['日常抓拍','fold','一起摺衣服','$1 and $2 fold a bedsheet together, each holding two corners','ab'],
 ['日常抓拍','snack','挑選零食','$1 holds up two snack packets for $2 to choose from','ab'],
 ['日常抓拍','timetable','一起等車','$1 checks the time while $2 watches for the train','xy'],
 ['日常抓拍','rain','雨中快跑','$1 and $2 run through the rain under one jacket held overhead','ab'],
 ['閨蜜互動','twirl','牽手轉圈','$1 twirls $2 under a raised arm','ab'],
 ['閨蜜互動','polish','幫忙擦指甲油','$1 paints the nails of $2, both seated close','axy'],
 ['閨蜜互動','braid','幫忙編頭髮','$1 sits behind $2 and braids her hair','ax'],
 ['閨蜜互動','cake','一起吹蠟燭','$1 holds a small cake and both blow out the candle','axy'],
 ['坐姿休息','picnic','野餐','$1 and $2 sit on a picnic blanket sharing fruit',''],
 ['坐姿休息','movie','窩著看電影','$1 and $2 sit under one blanket watching a screen off frame','xy'],
 ['坐姿休息','doze','靠著睡著','$1 dozes on the shoulder of $2, who stays awake','hx'],
 ['時尚寫真','sitback','一坐一站回望','$1 sits facing away and looks back while $2 stands facing the camera','xh'],
 ['時尚寫真','coat','披著同一件外套','$1 and $2 stand wrapped in one oversized coat','ab'],
];
// 每個動作的示意圖：左邊是主動的人。格式：姿勢＋朝向（> < o 正面 x 背面）＋手，兩人間距，最小景別，場地，道具。
// 最小景別：1 大頭照、2 半身、3 膝上、4 全身。場地空白代表哪裡都可以。
export const FIG=`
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
coat|stando|stando|15|2||`.trim().split('\n').map(l=>{const [id,l1,r1,gap,crop,need,prop]=l.split('|');return [id,{l:l1,r:r1,gap:+gap,crop:+crop,need,prop}]});
// 人物的新神情、視線、頭部與手部。
export const NEW_FACE={shy:['害羞地笑','smiles shyly'],closed:['閉眼微笑','smiles with her eyes closed'],focus:['專注','looks fully concentrated'],sleepy:['剛睡醒','looks drowsy']};
export const NEW_GAZE={same:['看同一個方向','looks toward the same off-camera point as $other'],held:['看手上的東西','looks down at what she is holding']};
export const NEW_HEAD={near:['頭靠向對方','leans her head toward $other']};
export const NEW_HAND={chin:['托腮','rests her chin on one hand'],drink:['拿著飲料','holds a drink'],strap:['抓著背帶','holds her bag strap'],pocket:['插口袋','keeps one hand in her pocket']};
export const NEW_LAYOUT={glass:['隔著玻璃','framed through a window with faint reflections'],overhead:['由上往下','seen from directly above, the two figures forming one shape']};
// 兩人的神情組合。前五組是現有的。
export const LOOKS=[
 ['together','相視而笑','smile laugh other other'],['talk','說話與聆聽','speak smile other other'],['onecam','只有人物 1 看鏡頭','smile grin camera other'],['apart','各自望向畫外','serious serious away away'],['camera','一起笑看鏡頭','grin laugh camera camera'],
 ['cool','一起冷冷看鏡頭','serious serious camera camera',1],['hotcold','一個笑、一個冷','laugh serious camera camera',1],['same','看向同一個方向','smile smile same same',1],['steal','偷看對方一眼','grin serious glance away',1],['shy','害羞地低頭笑','shy shy down down',1],['surprise','一個驚訝、一個忍笑','surprise grin other camera',1],['quiet','閉眼享受片刻','closed closed  ',1],
].map(([id,zh,v,fresh])=>{const [faceA,faceB,gazeA,gazeB]=v.split(' ');return {id,zh,fresh:!!fresh,set:Object.fromEntries(Object.entries({faceA,faceB,gazeA,gazeB}).filter(([,x])=>x))}});
// 拍法：把景別、方位、鏡頭、構圖與拍攝來源配好。framing 1–4 同上；orbit 是方位編號。
export const SHOTS=[
 {id:'classic',zh:'標準合照',note:'半身、正面、兩人一樣大',set:{framing:2,orbit:1,lens:4,layout:'equal',source:'photographer',moment:''}},
 {id:'friend',zh:'朋友幫忙拍',note:'膝上、左前、抓在動作中間',set:{framing:3,orbit:2,lens:3,layout:'offset',source:'friend',moment:'mid'}},
 {id:'magazine',zh:'雜誌跨頁',note:'全身、對角線、中長焦',set:{framing:4,orbit:1,lens:6,layout:'diagonal',source:'photographer',moment:''}},
 {id:'faces',zh:'雙人特寫',note:'大頭照、兩張臉靠近',set:{framing:1,orbit:1,lens:6,layout:'faces',source:'photographer',moment:''}},
 {id:'selfie',zh:'手機自拍',note:'大頭照、廣角、手臂距離',set:{framing:1,orbit:1,lens:3,layout:'center',source:'self',moment:''}},
 {id:'side',zh:'側面對話',note:'半身、側面、面對面',set:{framing:2,orbit:3,lens:6,layout:'side',source:'observer',moment:'mid'}},
 {id:'shoulder',zh:'越過肩膀看',note:'半身、從一人肩後看另一人',set:{framing:2,orbit:2,lens:6,layout:'shoulder',source:'',moment:''}},
 {id:'wide',zh:'小小的兩個人',note:'全身、環境占大部分畫面',set:{framing:4,orbit:1,lens:3,layout:'wide',source:'',moment:''}},
 {id:'back',zh:'並肩背影',note:'全身、從背後拍',set:{framing:4,orbit:5,lens:4,layout:'back',source:'',moment:''}},
];
// 情境：一次配好動作、神情、場景、光線、拍法與穿搭搭配。
export const STORIES=[
 {id:'outing',zh:'閨蜜出遊',note:'挽著手逛街，朋友幫忙拍',set:{action:'link',look:'together',scene:'cherry',light:2,shot:'friend',match:'tone'}},
 {id:'cafe',zh:'咖啡聊天',note:'同桌分享甜點',set:{action:'dessert',look:'together',scene:'cafe',light:21,shot:'classic',match:'own'}},
 {id:'home',zh:'在家放鬆',note:'窩在沙發看電影',set:{action:'movie',look:'quiet',scene:'living',light:25,shot:'friend',match:'tone'}},
 {id:'editorial',zh:'雜誌大片',note:'乾淨背景、高低層次',set:{action:'levels',look:'cool',scene:'grey',light:34,shot:'magazine',match:'bw'}},
 {id:'mirror',zh:'鏡前合照',note:'對著鏡子拍',set:{action:'reflection',look:'camera',scene:'fitting',light:30,shot:'classic',match:'style'}},
 {id:'rain',zh:'雨天共傘',note:'撐一把傘走在街上',set:{action:'umbrella',look:'talk',scene:'street',light:15,shot:'friend',match:'own'}},
 {id:'picnic',zh:'草地野餐',note:'坐在野餐墊上',set:{action:'picnic',look:'together',scene:'grass',light:1,shot:'wide',match:'tone'}},
 {id:'train',zh:'末班電車',note:'一人靠著睡著',set:{action:'doze',look:'apart',scene:'train',light:29,shot:'friend',match:'own'}},
 {id:'birthday',zh:'生日小驚喜',note:'一起吹蠟燭',set:{action:'cake',look:'shy',scene:'living',light:25,shot:'classic',match:'own'}},
 {id:'cook',zh:'一起做菜',note:'廚房裡忙碌的兩人',set:{action:'cook',look:'talk',scene:'kitchen',light:20,shot:'friend',match:'own'}},
];
// 草圖示範用的場景：id、清單編號、類型、可以做什麼。
export const SCENES=`
white|2|studio|chair floor wall
grey|4|studio|chair floor wall
hotel|15|in|bed sofa chair mirror lie floor window
living|16|in|sofa chair floor window lie
books|18|in|walk
bedroom|21|in|bed lie floor
bath|23|in|mirror
kitchen|24|in|kitchen table chair
fitting|25|in|mirror
diner|27|in|cafe table sofa chair
library|28|in|table chair
cafe|32|in|cafe table chair
vinyl|36|in|chair sofa floor
washitsu|40|in|floor lie table
laundry|44|in|laundry chair
store|54|in|store walk
platform|86|in|bench chair station walk
train|90|in|bench chair station
vending|49|out|walk wall
veranda|51|out|ledge floor view
steps|48|out|stairs ledge
shibuya|93|out|walk
cherry|96|out|walk view ledge
boutique|105|out|walk window
street|123|out|walk stairs wall
terrace|127|out|cafe table chair walk
rome|130|out|wall walk
skyline|136|out|view ledge floor
beach|145|out|walk view floor lie
grass|148|out|grass floor lie walk view
concrete|140|out|wall floor`.trim().split('\n').map(l=>{const [id,at,kind,tags]=l.split('|');return {id,at:+at,kind,tags:[...tags.split(' '),kind]}});
export const LIGHTS={out:[1,2,6,7,9,10,11,15,16],in:[19,20,21,23,25,26,29,30],studio:[34,35]};
export const NEED={walk:'可以走動的場景',view:'有遠景的場景',stairs:'有階梯的場景',out:'戶外場景',window:'有櫥窗或大窗的場景',bench:'有長椅的場景',chair:'有座位的場景',floor:'可以坐地上的場景',sofa:'有沙發的場景',ledge:'有平台可坐的場景',table:'有桌子的場景',wall:'有牆面的場景',mirror:'有鏡子的場景',lie:'可以躺下的場景',grass:'草地',bed:'有床的場景',cafe:'餐廳或咖啡館',kitchen:'廚房',laundry:'洗衣店',store:'便利商店',station:'車站或電車'};
// 示範用的穿搭：[控制項, 清單編號]。
export const COLORS=['black','white','off-white','beige','light-grey','light-blue','dark-blue','pink','lavender','mint-green','goose-yellow','burgundy','dark-green','light-brown'];
export const TONES=[['大地色','beige','light-brown'],['粉色系','pink','burgundy'],['藍色系','light-blue','dark-blue'],['灰階','light-grey','dark-grey'],['綠色系','mint-green','dark-green']];
export const MATCH=[['own','各穿各的','兩套不同的衣服與顏色'],['tone','同一色系','不同衣服，顏色一深一淺'],['bw','黑白對比','人物 1 黑、人物 2 白'],['style','同款不同色','同一套衣服，換顏色'],['same','完全一樣','同一套、同一個顏色']].map(([id,zh,note])=>({id,zh,note}));
