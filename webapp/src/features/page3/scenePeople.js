// 場景建模的人物來源。只帶人物與穿搭；動作與視線在場景頁選。
import { buildCharacterCardScenePerson } from '../../lib/characterCardLab.js';
import { readScenePersonSnapshot } from '../../lib/page3Person.js';
import { composeCharacter, lookOf, switchCharacter } from '../page2/characterStudio.js';

export function sceneWorkbenchPerson(prompt) {
  const snapshot = readScenePersonSnapshot(prompt);
  if (!snapshot) return null;
  const { source, label, text } = snapshot;
  return { source, label, text };
}

// 直接用指定的角色卡，沿用角色建模記住的設定與造型；不改角色建模目前選的人。
export function sceneCardPerson({ cards, studio, profile, expressions }, cardId = profile.characterProfileId) {
  const own = switchCharacter(studio, profile, cardId, cards).profile;
  const { bundle } = composeCharacter(cards, own, lookOf(studio, own.characterProfileId));
  const person = buildCharacterCardScenePerson(bundle, expressions);
  return person && { ...person, cardId: own.characterProfileId };
}
