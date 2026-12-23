import copy
import json
import os
from pathlib import Path
import re
import subprocess
import tempfile
import unittest

from scripts import ci_docs as ci
from scripts import ci_interface as ui

ROOT = Path(__file__).resolve().parents[2]
STYLE = 'webapp/src/features/page1/workbenchV5.css'
PICTURE = 'webapp/public/visual-atlas/v2/a.webp'


class InterfaceTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name)
        self.git('init', '-q', '-b', 'main')
        self.git('config', 'user.name', 'Interface fixture')
        self.git('config', 'user.email', 'fixture@example.invalid')
        self.policy = {'version': 1, 'documents': ['README.md']}
        self.write(ui.POLICY, (ROOT / ui.POLICY).read_text())
        self.write(ci.POLICY_PATH, json.dumps(self.policy))
        self.write('README.md', '# Fixture\n')
        for path in [STYLE, PICTURE, 'webapp/src/components/Panel.jsx', 'webapp/src/lib/engine/model.js',
                     'webapp/src/components/logic.js', 'webapp/src/main.jsx', 'webapp/package.json']:
            self.write(path, 'original\n')
        self.base = self.commit()
        self.repo = ci.Repository(self.root)

    def git(self, *args):
        return subprocess.check_output(['git', '-C', str(self.root), *args], stderr=subprocess.PIPE).decode().strip()

    def write(self, path, text):
        target = self.root / path
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(text)

    def commit(self):
        # Disposable fixture repo only, never the user's index.
        self.git('add', '.')
        self.git('commit', '-qm', 'fixture')
        return self.git('rev-parse', 'HEAD')

    def plan(self, head, base=None, evidence=None, event='push'):
        return ci.make_plan(self.repo, self.policy, event, base or self.base, head, evidence or {'sha': self.base})

    def test_styles_components_pictures_and_documents_use_the_interface_route(self):
        self.write(STYLE, 'changed\n')
        self.write('webapp/src/components/Panel.jsx', 'changed\n')
        self.write('webapp/public/visual-atlas/v2/b.avif', 'new picture\n')
        (self.root / PICTURE).unlink()
        self.write('README.md', '# Updated\n')
        plan = self.plan(self.commit())
        self.assertEqual((plan['mode'], plan['reason'], plan['deploy']), ('interface', 'verified_scoped_interface', True))
        self.assertEqual(plan['checked_documents'], ['README.md'])

    def test_every_other_file_takes_the_complete_route(self):
        for path in ['webapp/src/lib/engine/model.js', 'webapp/src/components/logic.js', 'webapp/src/main.jsx',
                     'webapp/package.json', 'webapp/src/components/panel.test.js', 'functions/src/index.js',
                     '.github/workflows/deploy.yml', 'knowledge_base/catalog/a.json', 'webapp/public/config.json', 'webapp/src/features/visualAtlas/catalog.js',
                     'webapp/src/features/page1/page1Schema.js', 'scripts/anything.py', ui.POLICY]:
            with self.subTest(path=path):
                self.git('reset', '-q', '--hard', self.base)
                self.write(STYLE, 'changed\n')
                policy = (ROOT / ui.POLICY).read_text().replace('".webp", ', '')
                self.write(path, policy if path == ui.POLICY else 'changed\n')
                self.assertEqual(self.plan(self.commit())['mode'], 'full')

    def test_deleted_component_symlink_and_mode_change_take_the_complete_route(self):
        def remove(): (self.root / STYLE).unlink()
        def link():
            (self.root / STYLE).unlink()
            os.symlink('../../main.jsx', self.root / STYLE)
        def executable(): os.chmod(self.root / STYLE, 0o755)
        for change in (remove, link, executable):
            with self.subTest(change=change.__name__):
                self.git('reset', '-q', '--hard', self.base)
                change()
                self.assertEqual(self.plan(self.commit())['mode'], 'full')

    def test_untested_product_change_cannot_hide_behind_an_interface_push(self):
        self.write('webapp/src/lib/engine/model.js', 'changed\n')
        product = self.commit()
        self.write(STYLE, 'changed\n')
        head = self.commit()
        self.assertEqual(self.plan(head, base=product)['mode'], 'full')
        # An earlier reduced deployment is still compared with the last full run.
        self.assertEqual(self.plan(head, base=product, evidence={'sha': product, 'full_base': self.base})['mode'], 'full')
        self.assertEqual(self.plan(head, base=product, evidence={'sha': product})['mode'], 'interface')

    def test_missing_deployment_and_manual_run_take_the_complete_route(self):
        self.write(STYLE, 'changed\n')
        head = self.commit()
        self.assertEqual(ci.make_plan(self.repo, self.policy, 'push', self.base, head)['reason'], 'unverified_deployment')
        self.assertEqual(self.plan(head, event='workflow_dispatch')['mode'], 'full')

    def test_policy_rejects_behavior_files(self):
        policy = json.loads((ROOT / ui.POLICY).read_text())
        for path in ['webapp/src/lib/engine/a.js', 'webapp/package.json', '../x.css', '/etc/a.css', 'webapp/src/main.jsx']:
            self.write(ui.POLICY, json.dumps({**policy, 'files': [*policy['files'], path]}))
            with self.assertRaises(ui.InterfaceIneligible):
                ui.load_policy(self.repo, self.commit())
        for tree in [{'root': 'webapp/src/', 'extensions': ['.css']}, {'root': 'webapp/src/components/', 'extensions': ['.js']}]:
            self.write(ui.POLICY, json.dumps({**policy, 'trees': [tree]}))
            with self.assertRaises(ui.InterfaceIneligible):
                ui.load_policy(self.repo, self.commit())

    def test_reduced_run_is_only_evidence_with_a_full_ancestor(self):
        self.write(STYLE, 'changed\n')
        head = self.commit()
        def job(name, steps, state='success'):
            return {'name': name, 'status': 'completed', 'conclusion': 'success',
                    'steps': [{'name': s, 'conclusion': state} for s in steps]}
        full = [job(n, s) for n, s in ci.REQUIRED_PRODUCT_STEPS.items()]
        scoped = [job(n, s, 'skipped' if n in ci.SHARD_STEPS else 'success') for n, s in ci.REQUIRED_PRODUCT_STEPS.items()
                  if n != 'webapp-quality']
        scoped += [job('webapp-quality', ci.SCOPED_QUALITY_STEPS['interface']),
                   job('scope', ['Test CI routing', 'Classify changes and validate documentation']),
                   job('ci-result', ['Summarize required results'])]
        self.assertFalse(ci.successful_product_run(scoped))
        self.assertFalse(ci.successful_product_run(scoped, 'copy'))
        self.assertTrue(ci.successful_product_run(scoped, 'interface'))
        prefix = 'repos/owner/project/'
        run = {'head_sha': head, 'head_branch': 'main', 'event': 'push', 'path': '.github/workflows/deploy.yml',
               'status': 'completed', 'conclusion': 'success', 'id': 10}
        data = {
            prefix + 'deployments?environment=github-pages&per_page=1': [{'id': 20, 'sha': head, 'environment': 'github-pages'}],
            prefix + 'deployments/20/statuses?per_page=1': [{'state': 'success', 'log_url': 'https://github.com/owner/project/actions/runs/10'}],
            prefix + 'actions/runs/10': run,
            prefix + 'actions/runs/10/jobs?filter=latest&per_page=100': {'total_count': len(scoped), 'jobs': scoped},
            prefix + 'actions/workflows/deploy.yml/runs?branch=main&status=success&per_page=30':
                {'workflow_runs': [{**run, 'head_sha': self.base, 'id': 9}]},
            prefix + 'actions/runs/9/jobs?filter=latest&per_page=100': {'total_count': len(full), 'jobs': full},
        }
        proof = lambda: ci.deployment_evidence('owner/project', data.__getitem__, self.repo, self.policy)
        self.assertEqual((proof()['mode'], proof()['full_base']), ('interface', self.base))
        full[0]['steps'][0]['conclusion'] = 'skipped'
        self.assertIsNone(proof())

    def test_result_requires_every_job(self):
        needs = {'scope': {'result': 'success', 'outputs': {'mode': 'interface'}},
                 **{name: {'result': 'success'} for name in ci.PRODUCT_JOBS}}
        self.assertTrue(ci.result_ok(needs, 'push'))
        self.assertFalse(ci.result_ok(needs, 'workflow_dispatch'))
        for name in ci.PRODUCT_JOBS:
            for status in ['skipped', 'failure', 'cancelled']:
                bad = copy.deepcopy(needs)
                bad[name]['result'] = status
                self.assertFalse(ci.result_ok(bad, 'push'))

    def test_workflow_names_every_required_step_and_never_skips_the_shard_job(self):
        workflow = (ROOT / '.github/workflows/deploy.yml').read_text()
        for step in {s for steps in ci.SCOPED_QUALITY_STEPS.values() for s in steps}:
            self.assertEqual(len(re.findall(r'^      - name: ' + re.escape(step) + r'$', workflow, re.M)) >= 1, True, step)
        shards = workflow.split('\n  webapp-tests:\n')[1].split('\n  webapp-quality:\n')[0]
        self.assertIn('contains(fromJSON(\'["full", "copy", "interface"]\'), needs.scope.outputs.mode)', shards.split('steps:')[0])
        self.assertEqual(shards.count("        if: needs.scope.outputs.mode == 'full'\n"), shards.count('      - name: '))


if __name__ == '__main__':
    unittest.main()
