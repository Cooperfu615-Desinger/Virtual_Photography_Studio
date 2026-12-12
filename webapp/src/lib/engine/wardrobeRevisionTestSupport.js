import assert from 'node:assert/strict';

// Reproduce the exact older clauses only after requiring the complete new
// clause at its known fixture. All other bytes still face the original hash.
export function originalWardrobeDescription(text, fixture) {
  const revision = {
    'duo-balanced': [
      'The second woman wears a bucket hat, a jacket, cargo or painter pants and low-top sneakers.',
      'The second woman wears a bucket hat, a jacket, pants and low-top sneakers.',
    ],
    'half-face-boundary': ['She wears a collared shirt.', 'She wears a collared shirt and necktie.'],
  }[fixture];
  if (!revision) return text;
  const [current, prior] = revision;
  assert.equal(text.split(current).length, 2, fixture);
  assert.ok(!text.includes(prior), fixture);
  return text.replace(current, prior);
}
