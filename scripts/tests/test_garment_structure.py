"""Wardrobe surface annotations stay anchored to their own catalog record."""
import copy
import json
from pathlib import Path
import unittest

from scripts import sync_to_json as sync

ROOT = Path(__file__).resolve().parents[2] / 'knowledge_base' / 'catalog'


class GarmentStructureTests(unittest.TestCase):
    def setUp(self):
        self.schema = json.loads((ROOT / 'schema.json').read_text(encoding='utf-8'))
        data = json.loads((ROOT / 'Wardrobe/外套-outerwear.json').read_text(encoding='utf-8'))
        self.category = data['category']
        self.row = next(x for x in data['entries'] if x['zh'] == '龐克風皮衣')
        self.detail = {'type': 'fastener', 'location': 'front', 'text': 'and prominent zipper hardware'}

    def validate(self, **changes):
        record = copy.deepcopy(self.row)
        record['garmentStructure'] = {
            'region': 'torso', 'layer': 'outerwear', 'features': [self.detail], **changes,
        }
        sync.validate_catalog_records(self.schema, 'Wardrobe', self.category, [record])

    def test_construction_is_layer_specific(self):
        self.validate(construction='solid-long-sleeves')
        for value in ('tank', 'unknown'):
            with self.assertRaisesRegex(sync.SyncValidationError, 'construction'):
                self.validate(construction=value)
        self.row['outerwear']['closedInnerLayerVisibility'] = 'through-fabric'
        with self.assertRaisesRegex(sync.SyncValidationError, 'construction'):
            self.validate(construction='solid-long-sleeves')

    def test_annotated_source_and_single_unique_fragment(self):
        self.validate()
        self.assertEqual(self.row['garmentStructure']['features'][-1], self.detail)

    def test_unrecognized_keys_values_and_wrong_layer_are_invalid(self):
        for case in [{'region': 'camera'}, {'layer': 'footwear'}, {'locaton': 'back'},
                     {'features': [dict(self.detail, location='behind')]},
                     {'features': [dict(self.detail, negative='no zipper')]}]:
            with self.subTest(case=case), self.assertRaisesRegex(sync.SyncValidationError, 'garmentStructure'):
                self.validate(**case)

    def test_no_unmatched_overlapping_reordered_or_ambiguous_spans(self):
        for fields in [[], [self.detail, self.detail], [dict(self.detail, text='buttons')],
                       [dict(self.detail, text='metal studs and'), self.detail],
                       [self.detail, dict(self.detail, text='metal studs')],
                       [dict(self.detail, text='a')]]:
            with self.subTest(fields=fields), self.assertRaisesRegex(sync.SyncValidationError, 'garmentStructure'):
                self.validate(features=fields)

    def test_whole_garment_cannot_be_hidden_as_a_feature(self):
        for changes in [{'location': 'front'}, {'features': [dict(self.detail, text=self.row['en'])]}]:
            with self.subTest(changes=changes), self.assertRaisesRegex(sync.SyncValidationError, 'garmentStructure'):
                self.validate(**changes)

    def test_hidden_variant_can_only_keep_words_in_source_order(self):
        self.validate(features=[dict(self.detail, whenHidden='and hardware')])
        for value in ['back panel', 'hardware and', 'zipper zipper', 'and|hardware', 'and\nhardware', '...']:
            with self.subTest(value=value), self.assertRaisesRegex(sync.SyncValidationError, 'garmentStructure'):
                self.validate(features=[dict(self.detail, whenHidden=value)])

    def test_empty_and_retired_records_cannot_acquire_features(self):
        for patch in [{'zh': '全無'}, {'outerwear': {'retired': True}}]:
            record = {**self.row, **patch}
            with self.subTest(patch=patch), self.assertRaisesRegex(sync.SyncValidationError, 'garmentStructure'):
                sync.validate_garment_structure(self.category, record, 'test')

    def test_accessory_with_one_surface_has_no_nested_spans(self):
        structure = {'region': 'pelvis', 'layer': 'accessory', 'location': 'front'}
        data = json.loads((ROOT / 'Wardrobe/腰部配件-waist-accessories.json').read_text(encoding='utf-8'))
        row = next(x for x in data['entries'] if x['zh'] == '肚臍環')
        self.assertEqual(row['garmentStructure'], structure)
        sync.validate_catalog_records(self.schema, 'Wardrobe', data['category'], [row])
        row['garmentStructure']['features'] = [dict(self.detail, text='clear circular gemstone')]
        with self.assertRaisesRegex(sync.SyncValidationError, 'garmentStructure.location'):
            sync.validate_catalog_records(self.schema, 'Wardrobe', data['category'], [row])

    def test_bundle_roles_are_unique_source_spans_and_alternatives_are_explicit(self):
        data = json.loads((ROOT / 'Wardrobe/套裝-outfit-presets.json').read_text(encoding='utf-8'))
        row = next(x for x in data['entries'] if x['zh'] == '短版運動T熱褲套裝')
        self.assertEqual(row['garmentStructure']['layer'], 'outfit')
        details = row['garmentStructure']['features']
        shoe = next(x for x in details if x['type'] == 'footwear')
        for patch in [
            [dict(shoe, location='front')], [dict(shoe, region='torso')], [dict(shoe, whenHidden='sneakers')],
            [dict(shoe, text='ringer T-shirt'), shoe], [dict(shoe, type='alternative')],
        ]:
            row['garmentStructure']['features'] = patch
            with self.subTest(patch=patch), self.assertRaisesRegex(sync.SyncValidationError, 'garmentStructure'):
                sync.validate_catalog_records(self.schema, 'Wardrobe', data['category'], [row])
