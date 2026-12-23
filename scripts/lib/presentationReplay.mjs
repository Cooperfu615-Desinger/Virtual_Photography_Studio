// Historical replay protects engine output, not today's interface markup.
// The interface file that is checked out right now is replaced by its last
// revision reviewed under the old per-edit rule; the existing chain continues
// from there. Tampered, mixed or unknown bytes are never replaced, so every
// earlier rejection still applies. See Docs/specs/ui-presentation-replay-v1.md.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../', import.meta.url));
export const PRESENTATION_BASE = 'cbde46befed9019d19c2c9e82933c703d5f3a0fa';
const git = (...args) => execFileSync('git', ['-C', root, ...args], { maxBuffer: 16 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'] });

// Rendering only. Selection rules, prompt text and data never belong here.
export function isPresentationPath(path) {
  return /^webapp\/src\/(?:App\.jsx|index\.css|App\.css|(?:components|features|styles)\/[\w./-]+\.(?:jsx|css))$/.test(path)
    && !path.includes('..');
}

// Three non-interface files changed once with this rule: display labels moved to
// uiText.js, and the interface check was added to package.json. Only these exact
// bytes map to the base; any later edit still needs its own reviewed inverse.
export const REVIEWED_ONCE = new Map([
  ['webapp/package.json', '0d5a24db66f202e93a3e35d616ab8d1a5069d921761065da1453c08bbdb7bb08'],
  ['webapp/src/features/page1/page1Schema.js', 'f7d597371eee9e65ef01a40c3db43945de248b19b97d31849730d5428899da5f'],
  ['webapp/src/lib/page1SectionRandom.js', 'f44c2a53939f31496f9fb367c6203c3cd5f7c22a3f64e80e0d5e4a49715ba58e'],
]);

const reviewedBase = new Map();
const states = new Map();
function state(path) {
  if (states.has(path)) return states.get(path);
  let value = null;
  if (existsSync(root + path)) {
    const current = readFileSync(root + path);
    let pinned = null;
    try { pinned = git('show', PRESENTATION_BASE + ':' + path); } catch { /* Added after the base: no replay layer knows it. */ }
    if (pinned && !pinned.equals(current)) {
      const id = createHash('sha1').update(`blob ${current.length}\0`).update(current).digest('hex');
      // An isolated copy may already hold an older reviewed revision; leave it.
      const past = git('log', '--format=', '--raw', '--no-abbrev', '--no-renames', PRESENTATION_BASE, '--', path).toString();
      if (!past.includes(id)) value = { current, pinned };
    }
  }
  states.set(path, value);
  return value;
}

// A retired interface file still belongs to the old revisions a replay rebuilds.
// Put its base bytes back into the isolated copy, never into the checkout. A
// missing engine or data file is still an error for the caller to report.
export function restoreRetiredPresentation(directory, paths) {
  for (const path of paths) {
    if (!isPresentationPath(path) || existsSync(root + path) || existsSync(join(directory, path))) continue;
    const base = git('show', PRESENTATION_BASE + ':' + path);
    mkdirSync(dirname(join(directory, path)), { recursive: true });
    writeFileSync(join(directory, path), base);
  }
}

export function pinPresentationSource(path, source) {
  const reviewed = REVIEWED_ONCE.get(path);
  if (reviewed) {
    if (createHash('sha256').update(source).digest('hex') !== reviewed) return source;
    if (!reviewedBase.has(path)) reviewedBase.set(path, git('show', PRESENTATION_BASE + ':' + path));
    const base = reviewedBase.get(path);
    return Buffer.isBuffer(source) ? Buffer.from(base) : base.toString();
  }
  if (!isPresentationPath(path)) return source;
  const entry = state(path);
  if (!entry) return source;
  const bytes = Buffer.isBuffer(source) ? source : Buffer.from(source);
  if (!bytes.equals(entry.current)) return source;
  return Buffer.isBuffer(source) ? Buffer.from(entry.pinned) : entry.pinned.toString();
}
