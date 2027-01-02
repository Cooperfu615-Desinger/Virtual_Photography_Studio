#!/usr/bin/env python3
"""逐款標記特殊穿搭裡可拿在手上的配件字句,產生 webapp/src/data/outfitAccessories.json。
索引為目錄 entries 的順序;每個片語必須一字不差出現在該款英文中。重跑:python3 mark.py"""
import json, pathlib
root = pathlib.Path(__file__).resolve().parents[3]
src = json.loads((root / 'knowledge_base/catalog/Wardrobe/特殊穿搭-special-outfits.json').read_text())
items = src['entries'] if isinstance(src, dict) else src
H, S, C, B = 'hand', 'shoulder', 'cross', 'backpack'  # 另有 'clutch'(手拿包)
def m(glasses=None, hat=None, coat=None, *bags): return dict(glasses=glasses, hat=hat, coat=coat, bags=list(bags))
MARK = {
 1: m(None,None,None,(S,'black thin-strap shoulder bag')),
 2: m('round gold statement sunglasses',None,'oversized blue-gray long coat worn open',(H,'pale blue sticker-patch handbag')),
 3: m(coat='black-and-white vertical striped long coat'),
 4: m('black rectangular sunglasses','black wide-brim felt hat',None,(B,'tan tactical backpack'),(C,'black crossbody sling bag')),
 5: m('clear amber rectangular sunglasses',None,None,(H,'light textured handbag')),
 7: m(coat='black open-knit cardigan or shrug'),
 8: m(None,None,None,(S,'black slouchy shoulder bag')),
 9: m(None,None,None,(S,'black compact shoulder bag')),
 10: m(None,None,'dark indigo cropped denim jacket',(C,'off-white canvas crossbody bag')),
 11: m(None,None,'pale blue cropped denim jacket',(S,'black compact shoulder bag')),
 12: m(None,None,'matching black sheer floral sequin jacket',(H,'black quilted structured handbag')),
 13: m(coat='cropped ivory jacket with red rose and gold floral embroidery'),
 14: m('rectangular eyeglasses',None,None,(H,'small black quilted handbag')),
 15: m('teal rectangular sunglasses',None,'tan-brown plaid single-breasted blazer',(H,'small brown monogram mini trunk handbag')),
 16: m('pale lavender rectangular eyeglasses',None,None,(S,'cream chain-strap shoulder bag')),
 17: m('white rectangular sunglasses',None,None,(S,'small black shoulder bag')),
 18: m('slim black oval sunglasses',None,'oversized red varsity jacket with white stripe trim',(C,'gray canvas crossbody messenger bag')),
 19: m('black square sunglasses with amber lenses','brown embroidered baseball cap','brown distressed leather bomber jacket'),
 20: m(None,None,None,(H,'hot pink structured clutch')),
 21: m(None,'fuzzy multicolor frayed bucket hat','oversized beige paint-splattered canvas work jacket with torn edges'),
 22: m(coat='cropped pink-and-white fuzzy houndstooth cardigan jacket'),
 24: m('thin round blue-tinted glasses',None,None,(S,'black graphic shoulder bag')),
 25: m('clear brown rectangular eyeglasses',None,'long olive-green glossy leather or vinyl trench coat'),
 26: m(None,'ivory wide-brim felt hat',None,(S,'large brown leather shoulder tote')),
 27: m('clear oversized aviator glasses','black embroidered baseball cap',None,(H,'large gray tote bag with off-white diagonal stripe')),
 28: m(None,None,None,(S,'gray metallic slouchy shoulder bag')),
 29: m(None,'gold embellished knitted beret','cropped tan-brown faux-fur jacket',(S,'small brown leather shoulder bag')),
 30: m('black narrow oval sunglasses',None,'dark brown open knit cardigan'),
 31: m(hat='black knit beanie'),
 33: m(None,None,None,(H,'small black fuzzy charm bag')),
 34: m(None,None,None,(S,'black fluffy shoulder bag')),
 36: m(None,'pale blue embroidered baseball cap',None,(H,'bright red mesh tote bag')),
 37: m('black narrow oval sunglasses',None,'cropped black leather jacket',(S,'beige monogram shoulder bag with black trim')),
 38: m(None,None,None,(S,'black patent chain-strap shoulder bag')),
 39: m(coat='fitted black leather moto jacket with asymmetrical zipper'),
 40: m(None,None,'cropped black leather zip jacket',(S,'black monogram shoulder bag with chain strap')),
 41: m(coat='oversized bright yellow leather jacket worn loose'),
 42: m(glasses='vintage rimless translucent blue sunglasses'),
 44: m(None,None,None,(S,'brown shoulder bag with dangling charms')),
 45: m(None,None,None,(S,'brown monogram shoulder bag')),
 47: m(None,None,None,(S,'olive-gray oversized shoulder tote')),
 49: m(None,None,None,(S,'olive-gray oversized shoulder tote with hanging fabric ties')),
 52: m('white narrow rectangular sunglasses','fluffy pale-blue bucket hat','intentionally oversized lime-green short-sleeve camp shirt worn open'),
 54: m('oversized black sunglasses',None,None,(H,'metallic silver clutch bag')),
 55: m('oversized black wrap sunglasses',None,None,(H,'long black leather fringe bag')),
 56: m('round dark sunglasses','woven straw wide-brim hat',None,(H,'woven bucket handbag with rope handles and blue tassel charms')),
 57: m(None,'beige embroidered baseball cap',None,(H,'cream canvas tote bag with printed patch detail')),
 58: m(None,'beige baseball cap',None,(S,'small cream round shoulder bag with thin strap')),
 59: m(hat='dark navy baseball cap with brown brim and front logo patch'),
 60: m(None,'black baseball cap with white front logo',None,(S,'brown shoulder bag')),
 61: m('slim yellow-tinted oval sunglasses','red crochet skullcap',None,(S,'black shoulder bag')),
 62: m('semi-transparent brown sunglasses',None,None,(S,'large cobalt blue nylon shoulder bag')),
 63: m('semi-transparent brown sunglasses',None,None,(H,'tan structured handbag')),
 64: m('black rectangular sunglasses',None,'oversized purple paisley button-down shirt worn open over a white tank top'),
 65: m('oval eyeglasses',None,None,(S,'navy shoulder bag')),
 66: m(None,None,None,(S,'red quilted chain-strap shoulder bag held at the side')),
 67: m('black sunglasses','red baseball cap',None,(H,'black handbag with a dangling white star charm')),
 68: m(None,None,None,(S,'black shoulder bag with chain strap')),
 69: m(None,None,None,(H,'oversized red tote bag with white polka dots')),
 70: m('blue oval sunglasses',None,'oversized semi-sheer white button-up shirt worn open over a black bandeau crop top'),
 73: m('slim black cat-eye sunglasses',None,'cropped black textured jacket with gold buttons'),
 74: m(hat='denim cowboy hat'),
 76: m(glasses='blue mirrored sunglasses'),
 79: m('sunglasses',None,'oversized black leather blazer'),
 80: m(hat='red baseball cap'),
 81: m(hat='red baseball cap'),
 84: m(None,None,None,(C,'black crossbody bag')),
 85: m(None,None,None,(C,'tan crossbody saddle bag with tassel charms')),
 86: m('red round eyeglasses',None,'oversized olive blazer with rolled cuffs',(S,'burlap coffee-sack shoulder tote')),
 87: m('red narrow oval sunglasses',None,None,(S,'patterned white shoulder bag with gold chain-and-floral print')),
 88: m(glasses='round eyeglasses'),
 89: m(None,None,None,(S,'black soft shoulder tote')),
 91: m(None,None,None,(S,'black shoulder bag')),
 92: m('black square sunglasses',None,None,(S,'dark brown leather shoulder bag with handcuff charms')),
 93: m(None,None,None,('clutch','small beaded clutch bag')),
 94: m(coat='fitted black leather racer jacket with ivory side stripes and black diamond harlequin panels'),
 95: m(None,None,None,(C,'dark crossbody bag with a wide strap'),(H,'cream string net tote')),
 96: m('gold-frame yellow-tinted square sunglasses',None,'tan suede button jacket with long fringe across the chest and pockets',(H,'cream canvas bag')),
 97: m('black shield sunglasses',None,None,(S,'patent black charm shoulder bag')),
 98: m(hat='gray felt beret with cream ribbons'),
 99: m('mirrored blue sport sunglasses','faded striped cap',None,(B,'cream canvas backpack')),
 100: m(None,None,None,(S,'black shoulder bag')),
 101: m('yellow round sunglasses',None,'long cream shaggy faux-fur coat slipping off both shoulders',(S,'silver leather chain shoulder bag')),
 102: m(None,None,'black leather moto jacket',(H,'green plaid handbag')),
 103: m('black-frame dark sunglasses',None,'black leather biker jacket with studded epaulettes and silver zippers'),
}
# 手拿包沒有提把與肩帶。
MARK[20]['bags'] = [('clutch', 'hot pink structured clutch')]
MARK[54]['bags'] = [('clutch', 'metallic silver clutch bag')]
# 印花寫在外套後面,要和外套一起移走。
MARK[52]['coat'] = 'intentionally oversized lime-green short-sleeve camp shirt worn open, blue palm-tree island print'
COAT_NAME = {52: 'lime-green blue palm-tree island print camp shirt', 101: 'long cream shaggy faux-fur coat'}
# 名稱不帶的附註:移走時一起拿掉,寫互動句時不用。
BAG_NAME = {'red quilted chain-strap shoulder bag held at the side': 'red quilted chain-strap shoulder bag'}
# 帽簷上夾著墨鏡,不能摘下來。
HAT_FIXED = {60}
# 改寫時不能照原句取名的外套(「worn open over …」裡的內搭要留下)。
KEEP = {64: ('oversized purple paisley button-down shirt', ' worn open over a '), 70: ('oversized semi-sheer white button-up shirt', ' worn open over a ')}
out = {}
for i, mark in sorted(MARK.items()):
    en = items[i]['en']
    if i in KEEP:
        name = KEEP[i][0]; mark['coat'] = name + KEEP[i][1]
        mark['coatName'] = name
    elif mark['coat']:
        mark['coatName'] = COAT_NAME.get(i) or mark['coat'].replace(' worn open', '').replace(' worn loose', '')
    for part in [mark['glasses'], mark['hat'], mark['coat'], *[b[1] for b in mark['bags']]]:
        if part and part not in en: raise SystemExit(f'{i} 找不到:{part}')
    entry = {k: v for k, v in mark.items() if v and k != 'bags'}
    if mark['bags']: entry['bags'] = [{'type': t, 'en': b, **({'name': BAG_NAME[b]} if b in BAG_NAME else {})} for t, b in mark['bags']]
    if i in HAT_FIXED: entry['hatFixed'] = True
    out[items[i]['id']] = entry
(root / 'webapp/src/data/outfitAccessories.json').write_text(json.dumps(out, ensure_ascii=False, indent=1) + '\n')
count = lambda k: sum(k in v for v in out.values())
print(len(out), '款;眼鏡', count('glasses'), '帽子', count('hat'), '外套', count('coat'), '包', count('bags'))
