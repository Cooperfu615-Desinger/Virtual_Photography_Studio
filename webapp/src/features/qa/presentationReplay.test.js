import { Buffer } from 'node:buffer';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { appendFileSync, copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { REVIEWED_ONCE, PRESENTATION_BASE, isPresentationPath, pinPresentationSource, restoreRetiredPresentation } from '../../../../scripts/lib/presentationReplay.mjs';

const root = fileURLToPath(new URL('../../../../', import.meta.url));
const git = (cwd, ...args) => execFileSync('git', ['-C', cwd, ...args], { maxBuffer: 16 * 1024 * 1024 });

test('only rendered components and styles can leave the historical byte chain', () => {
  for (const path of ['webapp/src/App.jsx', 'webapp/src/components/Page1Workspace.jsx',
    'webapp/src/features/page1/workbenchV5.css', 'webapp/src/styles/generation.css']) assert.equal(isPresentationPath(path), true, path);
  for (const path of ['webapp/src/main.jsx', 'webapp/src/lib/engine.js', 'webapp/src/lib/engine/gazeGesture.js',
    'webapp/src/features/page1/page1Schema.js', 'webapp/src/lib/page1SectionRandom.js', 'webapp/src/data/database.json',
    'knowledge_base/catalog/index.json', 'functions/src/index.js', 'webapp/src/components/../lib/engine.jsx',
    'webapp/src/lib/engine/view.jsx']) assert.equal(isPresentationPath(path), false, path);
});

test('the pinned base is the exact revision that closed the per-edit interface chain', () => {
  assert.match(PRESENTATION_BASE, /^[a-f0-9]{40}$/);
  assert.doesNotThrow(() => git(root, 'merge-base', '--is-ancestor', PRESENTATION_BASE, 'HEAD'));
});

test('an interface edit is pinned while tampered, historical and engine bytes pass through', async () => {
  const directory = mkdtempSync(join(tmpdir(), 'presentation-replay-'));
  try {
    git(root, 'clone', '-q', '--shared', '--no-checkout', '.', directory);
    const ui = 'webapp/src/components/Page1Workspace.jsx', engine = 'webapp/src/lib/engine.js';
    for (const path of [ui, engine]) {
      mkdirSync(dirname(join(directory, path)), { recursive: true });
      writeFileSync(join(directory, path), git(root, 'show', PRESENTATION_BASE + ':' + path));
      appendFileSync(join(directory, path), '\n// interface edit\n');
    }
    const script = join(directory, 'scripts/lib/presentationReplay.mjs');
    mkdirSync(dirname(script), { recursive: true });
    copyFileSync(join(root, 'scripts/lib/presentationReplay.mjs'), script);
    const { pinPresentationSource: pin } = await import(pathToFileURL(script));
    const base = git(root, 'show', PRESENTATION_BASE + ':' + ui), current = readFileSync(join(directory, ui));
    assert.deepEqual(pin(ui, current), base);
    assert.equal(pin(ui, current.toString()), base.toString());
    const tampered = Buffer.concat([current, Buffer.from('// unknown')]);
    assert.equal(pin(ui, tampered), tampered, 'only the checked-out file is accepted');
    const older = git(root, 'show', PRESENTATION_BASE + '~1:' + ui);
    assert.equal(pin(ui, older), older, 'an earlier revision keeps its own replay step');
    const changedEngine = readFileSync(join(directory, engine));
    assert.equal(pin(engine, changedEngine), changedEngine, 'engine edits still need a reviewed inverse');
  } finally { rmSync(directory, { recursive: true, force: true }); }
});

test('a retired interface file returns to its base bytes only inside the isolated copy', () => {
  const directory = mkdtempSync(join(tmpdir(), 'presentation-retired-'));
  const retired = 'webapp/src/components/SceneEnvironmentControls.jsx', live = 'webapp/src/components/Page1Workspace.jsx';
  const engine = 'webapp/src/lib/engine/removed.js';
  try {
    assert.equal(existsSync(join(root, retired)), false);
    restoreRetiredPresentation(directory, [retired, live, engine]);
    const base = git(root, 'show', PRESENTATION_BASE + ':' + retired);
    assert.deepEqual(readFileSync(join(directory, retired)), base);
    assert.equal(existsSync(join(root, retired)), false, 'the checkout stays untouched');
    assert.equal(existsSync(join(directory, live)), false, 'a file still in use is never substituted');
    assert.equal(existsSync(join(directory, engine)), false, 'a missing engine file stays missing');
    writeFileSync(join(directory, retired), 'kept');
    restoreRetiredPresentation(directory, [retired]);
    assert.equal(readFileSync(join(directory, retired), 'utf8'), 'kept');
    assert.throws(() => restoreRetiredPresentation(directory, ['webapp/src/components/NeverExisted.jsx']));
  } finally { rmSync(directory, { recursive: true, force: true }); }
});

test('one-time label and tooling edits map to the base only at their exact bytes', () => {
  assert.equal(REVIEWED_ONCE.size, 3);
  for (const path of REVIEWED_ONCE.keys()) {
    const current = readFileSync(root + path);
    const base = execFileSync('git', ['-C', root, 'show', PRESENTATION_BASE + ':' + path], { maxBuffer: 16 * 1024 * 1024 });
    assert.deepEqual(pinPresentationSource(path, current), base, path);
    assert.equal(pinPresentationSource(path, current.toString()), base.toString(), path);
    const changed = Buffer.concat([current, Buffer.from('\n')]);
    assert.equal(pinPresentationSource(path, changed), changed, path);
    assert.equal(pinPresentationSource(path, base), base, path);
  }
});
