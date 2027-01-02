import copy
import hashlib
import json
import subprocess
import unittest
from scripts import check_authoring_lengths as c
from scripts.lib.c2_rendering_history import historical_policy_context
from scripts.lib.prompt_copy_history import pre_copy_report

BASE = '2fa8fe65226903141597ab74b044a0102a6f8ca7'
CATEGORY = 'CameraLighting/底片與相機模擬 (Camera & Film Simulation)'
NEW_OUTFIT = 'wardrobe:套裝-outfit-presets:mai-shiranui-kunoichi'
COMPANION_ORBIT = 'camera:拍攝方位-orbit-angle:companion-view'


def before_new_outfit(result):
    result = pre_copy_report(result, c.ROOT)
    # The C2 report seals an older catalog; keep its original rows and counts.
    result = copy.deepcopy(result)
    # Approved 2026-11-17 wording revision. Preserve the frozen C2 report;
    # reverse only these exact reviewed sources in this historical comparison.
    for row in result['rows']:
        sources = {
            'wardrobe:褲裝-pants:丹寧吊帶長褲:25': (
                'denim overalls worn low on the hips, one shoulder strap fastened and the other unfastened and hanging down naturally',
                'denim overalls worn low on the hips, one strap unfastened',
                'denim overalls, full-length wide-legged silhouette, casual utility straps, relaxed vintage styling'),
            'wardrobe:褲裝-pants:丹寧吊帶短褲:26': (
                'denim short overalls worn low on the hips, one shoulder strap fastened and the other unfastened and hanging down naturally',
                'denim short overalls worn low on the hips, one strap unfastened',
                'denim short overalls, casual bib-front silhouette, youthful utility styling, relaxed summer mood'),
        }.get(row['id'])
        if sources:
            current, previous, historical = sources
            assert row['sourceSha256'] in tuple(c.digest(source) for source in sources)
            if row['sourceSha256'] != c.digest(historical):
                effective = current if row['sourceSha256'] == c.digest(current) else previous
                assert row['words'] == c.word_count(effective)
                assert row['status'] == 'within'
                row.update(words=c.word_count(historical), sourceSha256=c.digest(historical))
    # 2026-12-29 print wording: the previous English is kept as an alias, so
    # map exactly these four rows back before comparing with the frozen report.
    prints = json.loads((c.ROOT/'knowledge_base/catalog/Wardrobe/上身圖案-top-surface-design.json').read_text())
    rewritten = {item['id']: item for item in prints['entries'] if item.get('legacyPromptAliases')}
    for row in result['rows']:
        item = rewritten.get(row['id'])
        if item and row['sourceSha256'] == c.digest(item['en']):
            previous = item['legacyPromptAliases'][-1]
            row.update(words=c.word_count(previous), sourceSha256=c.digest(previous))
    shirts = json.loads((c.ROOT/'scripts/lib/openButtonShirtTopsHistory.json').read_text())['reportRows']
    shirts.update(json.loads((c.ROOT/"scripts/lib/jewelryCatalogHistory.json").read_text()))
    for added_id in [NEW_OUTFIT, COMPANION_ORBIT, 'locations:生活感室內-indoor-lifestyle:indoor-lawson-store', 'locations:城市與社群感-urban-social-snapshots:outdoor-lawson-storefront', *shirts]:
        added = [row for row in result['rows'] if row['id'] == added_id]
        if added:
            assert len(added) == 1
            if added_id in shirts:
                assert added[0]['sourceSha256'] == shirts[added_id]
            result['rows'] = [row for row in result['rows'] if row['id'] != added_id]
            result['summary'][added[0]['status']] -= 1
    special = [row for row in result['rows'] if row['id'].startswith('wardrobe:特殊穿搭-special-outfits:') and not row['id'].rsplit(':', 1)[1].isdigit()]
    assert len(special) in (0, 13)
    for row in special:
        result['rows'].remove(row)
        result['summary'][row['status']] -= 1
    embroidery = [row for row in result['rows'] if ':embroidery-' in row['id']]
    assert len(embroidery) in (0, 16)
    for row in embroidery:
        result['rows'].remove(row)
        result['summary'][row['status']] -= 1
    return result


class RenderingClassificationTests(unittest.TestCase):
    def test_only_one_rule_and_all_38_exceptions_unchanged(self):
        old = json.loads(subprocess.check_output(['git','show',BASE+':scripts/lib/authoringLengthPolicy.json'],cwd=c.ROOT))
        now = json.loads((c.ROOT/'scripts/lib/authoringLengthPolicy.json').read_text())
        self.assertEqual(now['rules'].pop(CATEGORY),{'min':10,'max':24,'spec':'Docs/specs/photography-section-d-authoring-guide.md'})
        self.assertEqual(now,old)

    def test_exact_25_row_delta_and_no_source_writes(self):
        paths=list((c.ROOT/'knowledge_base/catalog').rglob('*.json'))+[c.ROOT/'webapp/src/data/database.json']
        before={p:hashlib.sha256(p.read_bytes()).hexdigest() for p in paths}
        old=json.loads((c.ROOT/'Docs/reports/c2-rendering-classification-2026-10-30/before.json').read_text())
        expected=copy.deepcopy(old);changed=[]
        for row in expected['rows']:
            if row['category']==CATEGORY:
                changed.append(row['id']);self.assertEqual(row['status'],'unclassified')
                self.assertTrue(15<=row['words']<=24)
                row.update(status='within',range=[10,24])
        expected['summary'].update(within=685,unclassified=81)
        self.assertEqual(len(changed),25);self.assertEqual(before_new_outfit(c.inspect()),expected)
        self.assertEqual(before,{p:hashlib.sha256(p.read_bytes()).hexdigest() for p in paths})

    def test_historical_assertion_bodies_and_policy_are_preserved(self):
        for path,method in [('scripts/tests/test_authoring_lengths.py','test_waist_specific_range_and_reviewed_retentions'),('scripts/tests/test_c2_scene_optics.py','test_review_set_matches_fixed_prechange_diagnostics_and_28_new_exceptions')]:
            old=subprocess.check_output(['git','show',BASE+':'+path],cwd=c.ROOT,text=True)
            now=(c.ROOT/path).read_text().replace('from scripts.lib.c2_rendering_history import historical_policy_test\n','').replace('    @historical_policy_test\n','').replace("        schema['sections']['Wardrobe']['categories']['套裝 (Outfit Presets)']['properties']['meta']['properties'].pop('referenceImageOptional')\n",'').replace("        mapping['paths'].pop('meta.referenceImageOptional')\n",'')
            self.assertEqual(now,old)
        root=c.ROOT;inspect=c.inspect
        with historical_policy_context():
            self.assertNotEqual(c.ROOT,root)
            self.assertEqual(before_new_outfit(c.inspect())['summary'],{'under':22,'over':70,'within':660,'unclassified':106})
        self.assertIs(c.ROOT,root);self.assertIs(c.inspect,inspect)

    def test_ledger_covers_every_remaining_diagnostic(self):
        ledger=json.loads((c.ROOT/'scripts/lib/c2ClosureInventory.json').read_text())
        result=before_new_outfit(c.inspect());self.assertEqual(ledger['base'],BASE)
        expected={r['id'] for r in result['rows'] if r['status'] in ['under','over','unclassified']}
        self.assertEqual({r['id'] for r in ledger['rows']},expected)
        self.assertEqual(len(ledger['rows']),len(expected))
        rows={r['id']:r for r in result['rows']}
        for item in ledger['rows']:
            self.assertTrue(item['reason'].strip());self.assertEqual(item['sourceSha256'],rows[item['id']]['sourceSha256'])
            self.assertEqual(item['status'],rows[item['id']]['status'])
        self.assertEqual(sum(r['decision']=='diagnostic-followup' for r in ledger['rows']),50)
