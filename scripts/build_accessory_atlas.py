"""把 13 張核准原圖做成三種尺寸:12 項配件互動放進 prop-v1,「走路」放進 action-v1。

用法:python3 scripts/build_accessory_atlas.py Docs/projects/accessory-atlas-v1/originals
"""
import argparse
import io
import json
from pathlib import Path

from visual_atlas import ROOT, digest, encode, require

ATLAS = ROOT / 'webapp/src/features/visualAtlas'
PUBLIC = ROOT / 'webapp/public/visual-atlas'
ACCESSORIES = ('acc-carry', 'acc-strap', 'acc-front', 'acc-sling', 'acc-lap', 'acc-floor',
               'acc-glasses', 'acc-pushup', 'acc-brim', 'acc-hathold', 'acc-baghat', 'acc-shoulder')
TIERS = (
    ('thumb', 'WEBP', 84, 10),
    ('preview', 'AVIF', 68, 35),
    ('hd', 'AVIF', 76, 180),
)


def render(image, widths, bundle):
    from PIL import Image

    row = {}
    for (tier, fmt, quality, target), width in zip(TIERS, widths):
        for q in range(quality, quality - 31, -2):
            data = encode(image, width, q, fmt)
            if len(data) <= target * 1024:
                break
        else:
            raise ValueError(f'{tier} 超過 {target} KiB')
        with Image.open(io.BytesIO(data)) as result:
            result.load()
            require(result.format == fmt and max(result.size) == width, f'{tier} 編碼不符')
        row[tier] = f'{tier}/{digest(data)[:24]}.{fmt.lower()}'
        (PUBLIC / bundle / row[tier]).write_bytes(data)
    return row


def load(source, key):
    from PIL import Image

    with Image.open(source / (key + '.png')) as src:
        image = src.convert('RGB')
    image.info.clear()
    return image


def write(path, data):
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n', encoding='utf8')


def build(source):
    rows = {}
    for key in ACCESSORIES:
        image = load(source, key)
        require(image.size == (1024, 1024), f'{key} 原圖尺寸不符')
        rows[key] = render(image, (256, 512, 1024), 'prop-v1')
    write(ATLAS / 'accessoryImages.json', rows)

    # 走路:置中裁成和其他動作圖相同的 864×1152。
    image = load(source, 'specified-walking')
    left, top = (image.width - 864) // 2, (image.height - 1152) // 2
    require(left >= 0 and top >= 0, '走路原圖過小')
    actions = json.loads((ATLAS / 'actionImages.json').read_text(encoding='utf8'))
    actions['specified-walking'] = render(image.crop((left, top, left + 864, top + 1152)), (256, 512, 1152), 'action-v1')
    write(ATLAS / 'actionImages.json', actions)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source', type=Path, help='13 張原始 PNG 所在資料夾')
    build(parser.parse_args().source)
