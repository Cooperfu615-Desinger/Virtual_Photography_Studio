// Screen order never changes identity or wardrobe. 1 and 2 in action data
// denote initiator and partner, resolved before any prompt is rendered.
export const positions = {
  left: ['人物 1 在左', 'Woman 1 on the left, Woman 2 on the right'],
  right: ['人物 2 在左', 'Woman 2 on the left, Woman 1 on the right'],
  front: ['人物 1 在前', 'Woman 1 closer to the camera than Woman 2'],
  behind: ['人物 2 在前', 'Woman 2 closer to the camera than Woman 1'],
};
export function directPair(settings, action) {
  const roles = settings.lead === 'B' ? ['B','A'] : ['A','B'];
  const bind = text => text.replace(/\$([12])/g, (_, n) => roles[n-1] === 'A' ? 'Woman 1' : 'Woman 2');
  const owned = (action?.owns || []).map(key => key.replace(/[12]$/, n => roles[n-1]));
  if (action?.fixed) owned.push('position');
  const position = !action?.fixed && Object.hasOwn(positions, settings.position) && positions[settings.position][1];
  const clauses = [action && bind(action.en), position].filter(Boolean);
  return { text: clauses.map(line => line + '.').join(' '), owned, paused: owned.filter(key => settings[key]), bind };
}
