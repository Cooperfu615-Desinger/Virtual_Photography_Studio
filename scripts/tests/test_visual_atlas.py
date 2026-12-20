import json
import unittest
from pathlib import Path
from tempfile import TemporaryDirectory
from scripts import visual_atlas as atlas


class AtlasTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.rows = atlas.load(atlas.BUNDLE / 'index.json')
        cls.data = atlas.owners()

    def test_published_assets(self):
        atlas.check(atlas.BUNDLE)
        self.assertEqual(len({r['thumb'] for r in self.rows.values()}), 902)
        self.assertEqual(len({r['preview'] for r in self.rows.values()}), 902)
        self.assertEqual(sum('hd' in r for r in self.rows.values()), 8)

    def test_duplicate_and_unknown(self):
        with self.assertRaises(ValueError):
            json.loads('{"a":1,"a":2}', object_pairs_hook=atlas.unique)
        for delta in ({'variant': 'unknown'}, {'id': 'wrong'}, {'old': 'stale.webp'}):
            rows = self.rows.copy()
            rows[atlas.SHIRT] = {**rows[atlas.SHIRT], **delta}
            with self.assertRaises(ValueError):
                atlas.validate_keys(rows, self.data)

    def test_incomplete_variant(self):
        rows = self.rows.copy()
        rows.pop('taipei-ximending-red-house-pedestrian/cityscape')
        with self.assertRaises(ValueError):
            atlas.validate_keys(rows, self.data)

    def test_no_overwrite(self):
        with TemporaryDirectory() as directory:
            marker = Path(directory) / 'keep.txt'
            marker.write_text('unchanged')
            with self.assertRaises(ValueError):
                atlas.build(Path(directory))
            self.assertEqual(marker.read_text(), 'unchanged')
