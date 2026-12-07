// Exact inverse for output hashes and published prompts that predate the shared lead.
export const SINGLE_SUBJECT_LEAD = 'A 20s seductive stunning adult Japanese or Korean woman';

export function restorePreviousSingleSubjectLead(text, field, japanese = false) {
  if (typeof text !== 'string' || !text.includes(SINGLE_SUBJECT_LEAD)) return text;
  const subject = japanese ? 'adult Japanese woman' : 'adult woman';
  let lead = 'The subject is one 20-year-old ';
  if (field === 'zImagePrompt' || field === 'grok') lead = 'A 20-year-old seductive stunning ';
  if (field === 'midjourneyPrompt' || field === 'ai') lead = 'A 20-year-old ';
  return text.replace(SINGLE_SUBJECT_LEAD, lead + subject);
}

/** Project just the approved identity change before comparing frozen prompt hashes. */
export function previousIdentityPrompt(prompt) {
  const japanese = !prompt.selection.facialFeaturesId || prompt.selection.facialFeaturesId.includes(':全無:');
  const restored = { ...prompt };
  for (const field of ['grokPrompt', 'zImagePrompt', 'midjourneyPrompt', 'nanoBananaPrompt']) {
    restored[field] = restorePreviousSingleSubjectLead(prompt[field], field, japanese);
  }
  restored.extraPrompts = prompt.extraPrompts.map(entry => ({
    ...entry, text: restorePreviousSingleSubjectLead(entry.text, entry.id, japanese),
  }));
  return restored;
}

export function previousIdentityFixture(result) {
  const prompt = previousIdentityPrompt(result.prompt);
  const japanese = !prompt.selection.facialFeaturesId || prompt.selection.facialFeaturesId.includes(':全無:');
  const cards = result.cards.map(card => ({
    ...card, value: restorePreviousSingleSubjectLead(card.value, card.id, japanese),
  }));
  return { ...result, prompt, cards };
}
