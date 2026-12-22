// Only PAGE1 changes its order and labels. DLL and saved-card sources keep theirs.
const slots = [
  ['gpt', 'GPT Image'],
  ['grok', 'Z-Image'],
  ['ai', 'Midjourney'],
  ['grok-imagine', 'Grok Imagine'],
  ['nano-banana-2.1', 'NanoBanana'],
  ['chest-up-portrait', '胸上特寫照'],
  ['full-body-character', '全身照'],
];

export function presentOutputs(cards, selectedId) {
  const available = slots.flatMap(([id, title], index) => {
    const card = cards.find(item => item.id === id);
    return card?.value?.trim() ? [{ ...card, title, row: index < 5 ? 1 : 2 }] : [];
  });
  const selected = available.find(item => item.id === selectedId) ?? available[0];
  return { available, selected };
}

export function quickSourceId(choice, reading, sources) {
  const target = choice === 'follow' ? reading : choice;
  return sources.find(source => source.id === target)?.id ?? sources[0]?.id ?? '';
}
