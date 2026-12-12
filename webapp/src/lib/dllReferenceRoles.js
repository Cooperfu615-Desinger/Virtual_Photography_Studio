// The user opts in per image. Only the positions in the current array determine the indices.
export const REFERENCE_ROLES = {
  '': ['依原稿', ''],
  subject: ['人物與服裝', 'preserve the person’s identity and outfit. Ignore the original scene and pose.'],
  person: ['人物', 'preserve facial identity and proportions. Ignore clothing, background and pose.'],
  wardrobe: ['服裝', 'use only the clothing, materials, colors and accessories. Ignore the wearer and background.'],
  scene: ['場景', 'use only the scene and spatial layout. Ignore people, poses and clothing.'],
};

export function orderReferences(settings, from, to) {
  const referenceImages = [...settings.referenceImages];
  const referenceRoles = referenceImages.map((_, i) => settings.referenceRoles?.[i] || '');
  for (const list of [referenceImages, referenceRoles]) {
    const [item] = list.splice(from, 1);
    if (to !== undefined) list.splice(to, 0, item);
  }
  return { referenceImages, referenceRoles };
}

export function referenceInstructions(roles = []) {
  return roles.flatMap((role, i) => role && Object.hasOwn(REFERENCE_ROLES, role)
    ? [`Reference image ${i + 1} — ${REFERENCE_ROLES[role][1]}`] : []).join('\n');
}

export function seedreamPrompt(prompt, roles) {
  const instructions = referenceInstructions(roles);
  return instructions ? `${prompt}\n\n${instructions}` : prompt;
}
