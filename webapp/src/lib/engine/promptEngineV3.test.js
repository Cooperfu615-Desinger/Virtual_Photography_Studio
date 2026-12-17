import test from 'node:test';

test('effective performance survives public writing versions, role reversal and card handoff', async () => {
  await import('../../../../scripts/prompt_v3_matrix.mjs');
});
