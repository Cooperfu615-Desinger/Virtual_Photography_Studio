"""改完 template.html 或 gallery.js 後執行，重組 gallery-sketch.html。
左欄與生成區來自 product.json（產品原樣），產品改版後先跑 node capture.mjs 重新擷取。
圖片取自 webapp/public 既有的角色卡、攝影風格與世界地點圖；Prompt 是配合圖片內容寫的示範文字，不是真實紀錄。"""
import base64, io, json, pathlib, re
from datetime import datetime, timedelta
from PIL import Image
here = pathlib.Path(__file__).parent.resolve(); web = here / '../../../webapp'
PEOPLE = {
 'amy': 'young woman in a red hoodie and black beanie sitting on a quiet winter street', 'bora': 'woman in a black lace top and wide trousers inside a dim bar',
 'chihiro': 'woman in a black velvet dress beside antique mirrors and candles', 'eleanor': 'fantasy portrait of a horned woman in dark gothic costume, forest smoke',
 'hina': 'woman with lavender short hair in a green dress sitting on wooden steps, garden leaves in the foreground', 'hinata': 'woman in a navy cable knit turtleneck on a sunny shopping street',
 'jiyoo': 'woman in an embroidered kimono at a lantern festival at night', 'kaori': 'woman in a leather jacket reading on a chair in a small recording studio',
 'koto': 'woman in black lace gothic dress inside an old stone hall with a chandelier', 'miku': 'commuter in a navy cardigan checking her phone by the train door',
 'minji': 'close portrait of a short haired woman under neon lights at night', 'nana': 'smiling close portrait of a woman in a white shirt and striped tie',
 'philippa': 'woman in black lace beside a candelabra and stained glass window', 'rin': 'woman with glasses in a white shirt, soft window light',
 'sakura': 'woman with long pink hair wearing a fluffy white bunny hood', 'shiori': 'woman looking back on a neon city street at night',
 'sui': 'woman in a mustard knit cardigan, hard window light and shadow', 'yuri': 'woman with round glasses in a warm izakaya, evening lamp light',
}
STYLES = ['crimson crystal portrait with hard red light', 'woman standing in a dark cedar forest', 'five women in pale blue dresses on a grass hill, white sky', 'woman drinking a glass of water, soft morning light',
 'laughing woman beside a train window', 'woman peeling fruit at a wooden table by the window', 'woman in a blue shirt beside a white wall, hard sunlight and blue sky', 'dark studio portrait with a white ruffled collar',
 'laughing woman in a sequin dress in a dressing room', 'woman resting on a bed beside a small lamp, grainy film', 'woman in a lime satin gown in a small shop, direct flash', 'black and white studio portrait, black suit and white shirt',
 'woman with a red suitcase beside a blue motel', 'antique wet plate portrait on a wooden porch, white dress', 'breakfast table with plates and orange juice', 'black and white night street, leather jacket, strong grain',
 'woman in a pink plaid shirt, direct flash', 'woman in a white dress on a seaside balcony, blue ocean', 'woman walking with coffee past parked bicycles', 'woman in a white shirt sitting beside a green fence',
 'woman in a yellow dress at a railway crossing, passing train', 'silver evening gown with orange fabric, blue studio background', 'black and white dancer under a spotlight', 'woman in a yellow and red corridor with red heels',
 'woman in a pink dress on a vintage telephone, mint green kitchen', 'lonely figure under a pink neon sign at night, empty street']
PLACES = ['tokyo-meguro-river-cherry-tunnel', 'taipei-xiangshan-city-night-overlook', 'paris-seine-bridge-railing', 'hallstatt-lakeside-village-overlook', 'tokyo-shibuya-scramble-crossing', 'new-york-brooklyn-bridge-view',
 'hong-kong-mong-kok-neon-dense-signs', 'london-westminster-big-ben-riverbank', 'rome-trevi-fountain-street-corner', 'los-angeles-venice-beach-boardwalk', 'seoul-bukchon-hanok-stone-wall-alley', 'osaka-dotonbori-ebisubashi-canal',
 'taipei-dihua-arcade-red-brick', 'paris-montmartre-steps-cafe-corner', 'tokyo-tokyo-tower-zojoji-street-corner', 'london-notting-hill-colorful-terrace', 'osaka-castle-park-fortress-view', 'rome-spanish-steps',
 'new-york-times-square-neon-plaza', 'seoul-han-river-bridge-cityscape', 'hong-kong-victoria-harbour-star-ferry', 'los-angeles-griffith-observatory-city-view']
def pack(path):
    image = Image.open(path).convert('RGB'); image.thumbnail((640, 640)); out = io.BytesIO(); image.save(out, 'WEBP', quality=70, method=6)
    return 'data:image/webp;base64,' + base64.b64encode(out.getvalue()).decode(), round(image.width / image.height, 3)
index = json.loads((web / 'public/visual-atlas/v2.0.0/index.json').read_text()); styles = json.loads((web / 'src/features/visualAtlas/styleImages.json').read_text())
people = [(next((web / 'public/character-cards' / name).glob('*.avif')), text) for name, text in PEOPLE.items()]
looks = [(web / 'public/visual-atlas/photography-v1' / v['preview'], text) for v, text in zip(styles.values(), STYLES)]
places = [(web / 'public/visual-atlas/v2.0.0' / index[name + '/cityscape']['preview'], name.replace('-', ' ') + ', wide city view') for name in PLACES]
mixed = []
while people or looks or places:
    for source, take in ((looks, 1), (people, 1), (looks, 1), (places, 2)):
        for _ in range(take):
            if source: mixed.append((source.pop(0), source is places))
MODELS = ['Seedream 5.0 Pro', 'GPT Image 2.6 Flare', 'Seedream 5.5', 'Gemini Nano Banana 2 Lite', 'FLUX 3.1 Image']
# 每天張數與間隔（天前，張數）：仿照密集幾天、空幾天的使用方式
DAYS = [(0, 7), (1, 9), (2, 5), (4, 8), (6, 3), (7, 10), (11, 6), (15, 8), (21, 5), (34, 5)]
now = datetime(2026, 12, 24, 21, 30); images = []; run = 0
for ago, count in DAYS:
    at = now - timedelta(days=ago, minutes=13)
    for n in range(count):
        if not mixed: break
        (path, text), place = mixed.pop(0)
        # 同一次生成 2 張：相鄰兩張街景視為一組
        pair = place and images and images[-1]['place'] and images[-1]['day'] == ago and not images[-1]['second']
        if not pair: run += 1; at -= timedelta(minutes=17 + n * 9)
        src, ratio = pack(path)
        images.append({'id': len(images), 'run': run, 'day': ago, 'at': at.strftime('%Y-%m-%dT%H:%M'), 'src': src, 'r': ratio, 'place': place, 'second': bool(pair), 'model': MODELS[(run * 7 + ago) % 5], 'prompt': f'A realistic photograph of {text}, natural skin texture and true color, 35mm lens.' if not place else f'A realistic street photograph of {text}, natural color, 28mm lens.', 'seed': 40210 + run * 137, 'star': len(images) in (3, 12, 25, 40, 58)})
product = json.loads((here / 'product.json').read_text())
# 產品樣式搬進草圖：頁面寬度條件改成看草圖框的寬度，色彩變數放到外層
rules = product['css']; tokens = '\n'.join(re.findall(r'^:root(?:\[data-theme="dark"\])? \{[^}]*\}', rules, re.M))
rules = re.sub(r'^:root(?:\[data-theme="dark"\])? \{[^}]*\}', '', rules, flags=re.M).replace('html[data-theme', '[data-theme').replace(':root[data-theme', '[data-theme')
rules = re.sub(r'@media (?=[^{]*width)', '@container ', rules); rules = re.sub(r'^body \{', '#root {', rules, flags=re.M); rules = re.sub(r'^html \{', ':host {', rules, flags=re.M)
product['css'] = rules; safe = lambda value: json.dumps(value, ensure_ascii=False).replace('</', '<\\/')
page = (here / 'template.html').read_text()
for mark, text in {'/*TOKENS*/': tokens, '/*DATA*/': safe(images), '/*PRODUCT*/': safe(product), '/*CODE*/': (here / 'gallery.js').read_text()}.items(): page = page.replace(mark, text, 1)
(here / 'gallery-sketch.html').write_text(page); print(len(images), '張', run, '次生成', round(len(page) / 1e6, 1), 'MB', '剩', len(mixed))
