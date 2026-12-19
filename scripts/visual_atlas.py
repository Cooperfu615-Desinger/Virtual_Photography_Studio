"""Build a versioned Visual Atlas bundle locally, or verify published assets without originals."""
import argparse
import hashlib
import io
import json
import subprocess
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / 'webapp/public'
VERSION = 'v2.0.0'
BUNDLE = PUBLIC / 'visual-atlas' / VERSION
BATCHES = {'wardrobe-215': 215, 'natural-adult-197': 197, 'scene-atlas-356': 356, 'photography-134': 134}
VIEWS = {'街拍': 'street-only', '城市': 'cityscape', '高視角': 'aerial-high-view'}
STRENGTHS = {'subtle', 'natural', 'pronounced'}
SHIRT = 'wardrobe:上身-tops:襯衫:1'
SKIRT = 'wardrobe:裙裝-skirts:開衩長裙:19'
PILOT = {SHIRT, 'character:表情-facial-expression:柔和微笑:1', 'gaze-mood-001', 'taipei-ximending-red-house-pedestrian'}
LIMIT = 512 * 1024


def require(value, message):
    if not value:
        raise ValueError(message)


def unique(pairs):
    obj = {}
    for key, value in pairs:
        require(key not in obj, f'duplicate key {key}')
        obj[key] = value
    return obj


def load(path):
    return json.loads(path.read_text(encoding='utf8'), object_pairs_hook=unique)


def digest(data):
    return hashlib.sha256(data).hexdigest()


def owners():
    source = """
      import { WORLD_SCENE_LOCATIONS as world, SPECIAL_SCENE_LOCATIONS as special } from './webapp/src/data/page3WorldScenes.js';
      import { FIXED_COMPOSITION_SET_OPTIONS as fixed } from './webapp/src/lib/engine/fixedCompositionOptions.js';
      import { moods } from './webapp/src/lib/engine/headGaze.js';
      console.log(JSON.stringify({world:world.map(x=>x.id),special:special.map(x=>x.id),fixed:fixed.map(x=>x.id),moods}));
    """
    data = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', source], cwd=ROOT))
    catalog = ROOT / 'knowledge_base/catalog'
    data['catalog'] = {item['id'] for section in load(catalog / 'index.json')['sections']
                       for category in section['categories'] for item in load(catalog / category['path'])['entries']}
    data['old'] = {key: f'performance-atlas/{sheet}{j:02}.webp'
                   for sheet, keys in load(ROOT / 'webapp/src/components/performanceAtlas.json').items()
                   for j, key in enumerate(keys, 1)}
    data['old'].update({x['id']: 'head-gaze/' + x['code'] + '.webp' for x in data['moods']})
    return data


def validate_keys(records, data):
    counts = Counter()
    variants = {}
    for key, row in records.items():
        group = row['group']
        item, variant = row['id'], row['variant']
        require(key == item + ('/' + variant if variant else ''), key)
        allowed = {'特殊地點': data['special'], '固定': data['fixed'], '世界地點': data['world'],
                   '眼神氛圍': [m['id'] for m in data['moods']]}.get(group, data['catalog'])
        require(item in allowed, f'unknown ID {key}')
        expected = {'世界地點': set(VIEWS.values()), '表情': STRENGTHS}.get(group, {''})
        require(variant in expected, f'unknown variant {key}')
        variants.setdefault((item, group), set()).add(variant)
        counts[group] += 1
        old = data['old'].get(key)
        require(row.get('old') == old and (not old or (PUBLIC / old).is_file()), f'fallback {key}')
    for (item, group), found in variants.items():
        if group in ('世界地點', '表情'):
            require(found == (STRENGTHS if group == '表情' else set(VIEWS.values())), item)
    require(len(records) == 902 and [counts[g] for g in ('表情', '眼神氛圍', '世界地點', '特殊地點')]
            == [132, 48, 162, 19], counts)
    require(sum(bool(r.get('old')) for r in records.values()) == 180, 'expected 180 fallbacks')
    require(sum(r['id'] in PILOT for r in records.values()) == 8, 'pilot coverage')


def sources(data):
    records, inputs, used = {}, {}, set()
    for batch, count in BATCHES.items():
        directory = ROOT / '.catalog-thumbnails.local' / batch
        manifest = load(directory / 'manifest.json')
        require(len(manifest) == count, batch)
        rows = manifest if isinstance(manifest, list) else [dict(x, id=x.get('id', k)) for k, x in manifest.items()]
        for j, row in enumerate(rows, 1):
            item, group = row['id'], row['group']
            variant = ''
            if item == SHIRT:
                row.update(row['alternate'])
                require(row['preview'].endswith('/R01-1.jpg'), 'shirt version')
            if item == SKIRT:
                require(row['preview'].endswith('/B-4.jpg'), 'skirt version')
            if group == '表情':
                item, variant = item.rsplit('/', 1)
            if group in VIEWS:
                group, variant = '世界地點', VIEWS[group]
            key = item + ('/' + variant if variant else '')
            path = (directory / row['path']).resolve()
            q = row.get('quadrant')
            require(path.is_relative_to(directory.resolve()) and path.is_file(), path)
            require((q in (1, 2, 3, 4)) if batch == 'wardrobe-215' else q is None, key)
            require(key not in records and (path, q) not in used, f'duplicate {key}')
            used.add((path, q))
            record = dict(id=item, group=group, variant=variant, code=row.get('code', f'{j:03}'))
            if key in data['old']:
                record['old'] = data['old'][key]
            records[key] = record
            inputs[key] = (path, q, row['sha'], batch)
    validate_keys(records, data)
    return records, inputs


def encode(image, width, quality, fmt):
    from PIL import Image
    size = tuple(round(v * width / max(image.size)) for v in image.size)
    resized = image.resize(size, Image.Resampling.LANCZOS)
    options = dict(method=4) if fmt == 'WEBP' else dict(speed=6, max_threads=1, subsampling='4:2:0')
    buf = io.BytesIO()
    resized.save(buf, format=fmt, quality=quality, **options)
    return buf.getvalue()


def render(record, source, extended):
    from PIL import Image
    path, q, sha, batch = source
    raw = path.read_bytes()
    require(digest(raw) == sha, f'source hash {path}')
    image = Image.open(io.BytesIO(raw))
    group = record['group']
    if q:
        require(image.size == (2048, 2048), path)
        x, y = (q - 1) % 2 * 1024, (q - 1) // 2 * 1024
        image = image.crop((x, y, x + 1024, y + 1024))
    if group == '眼神氛圍':
        expected, sizes = (2048, 1024), (192, 480, 1536)
    elif batch == 'scene-atlas-356' or group == '環境光':
        expected, sizes = (3840, 2160), (192, 480, 1600)
    elif batch == 'photography-134':
        expected, sizes = (1536, 2048), (192, 420, 1200)
    else:
        expected, sizes = ((1024, 1024) if q else (1536, 1536)), (160, 320, 1024)
    require(image.size == expected, f'wrong size {path}')
    image = image.convert('RGB')
    result = {'thumb': encode(image, sizes[0], 78, 'WEBP')}
    if extended or record['id'] in PILOT:
        result['preview'] = encode(image, sizes[1], 55, 'AVIF')
        width = sizes[2]
        if not extended and group == '世界地點':
            width = 1200
        for quality in (72, 66):
            result['hd'] = encode(image, width, quality, 'AVIF')
            if len(result['hd']) <= LIMIT:
                break
    return result


def build(directory, extended=False):
    require(not directory.exists() or not any(directory.iterdir()), 'use a new, empty version directory')
    records, inputs = sources(owners())
    directory.mkdir(parents=True, exist_ok=True)
    with ThreadPoolExecutor(4) as pool:
        for key, files in zip(records, pool.map(lambda k: render(records[k], inputs[k], extended), records)):
            for level, content in files.items():
                require(0 < len(content) <= LIMIT, f'{key} {level}')
                filename = digest(content)[:24] + ('.webp' if level == 'thumb' else '.avif')
                records[key][level] = filename
                (directory / filename).write_bytes(content)
    lines = [json.dumps(k, ensure_ascii=False) + ':' + json.dumps(v, ensure_ascii=False, separators=(',', ':'))
             for k, v in sorted(records.items())]
    (directory / 'index.json').write_text('{\n' + ',\n'.join(lines) + '\n}\n', encoding='utf8')
    check(directory, extended)


def check(directory, extended=False):
    records = load(directory / 'index.json')
    validate_keys(records, owners())
    expected, totals = {'index.json'}, Counter()
    for key, record in records.items():
        for level in ('thumb', 'preview', 'hd'):
            if level != 'thumb' and not extended and record['id'] not in PILOT:
                require(level not in record, key)
                continue
            name = record[level]
            require(Path(name).name == name, key)
            content = (directory / name).read_bytes()
            ext = '.webp' if level == 'thumb' else '.avif'
            require(name == digest(content)[:24] + ext and 0 < len(content) <= LIMIT, key)
            expected.add(name)
            totals[level] += len(content)
    require(expected == {p.name for p in directory.iterdir()}, 'orphan files in atlas')
    print(directory, len(records), dict(totals), 'index', (directory / 'index.json').stat().st_size)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--trace', metavar='KEY', help='show the local source, crop and checksum for an ID/variant')
    parser.add_argument('--build', action='store_true', help='default is read-only verification')
    parser.add_argument('--output', type=Path, default=BUNDLE)
    parser.add_argument('--extended', action='store_true', help='full offline preview/HD pack outside public')
    args = parser.parse_args()
    if args.extended:
        require(not args.output.resolve().is_relative_to(PUBLIC.resolve()), 'extended bundle outside public only')
    if args.trace:
        records, inputs = sources(owners())
        path, quadrant, sha, batch = inputs[args.trace]
        require(digest(path.read_bytes()) == sha, path)
        print(records[args.trace], path.relative_to(ROOT), 'quadrant', quadrant, sha)
    else:
        (build if args.build else check)(args.output, args.extended)
