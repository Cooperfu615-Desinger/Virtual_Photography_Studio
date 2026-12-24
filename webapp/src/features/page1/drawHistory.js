// The last draws of the workbench. Every group keeps its own settings and its own
// result, so going back never draws again. Plain data in, plain data out.
export const HISTORY_LIMIT = 10;
export const current = history => history.groups[history.at];

// A group that is being looked at is never the one that falls out: undo needs it.
function append(history, group) {
  const groups = [...history.groups, { ...group, no: history.serial + 1 }];
  if (groups.length > HISTORY_LIMIT) groups.splice(history.at === 0 ? 1 : 0, 1);
  return { ...history, groups, at: groups.length - 1, serial: history.serial + 1 };
}
const replace = (history, group) => ({ ...history, groups: history.groups.map((old, index) => index === history.at ? { ...old, ...group } : old) });

export const startHistory = (locks, prompt) => append({ groups: [], at: 0, serial: 0, moves: 0, origins: {} }, { locks, prompt, why: '' });

// One visit to the editor counts as one group, however many choices are made in it.
export function addDraw(history, { locks, prompt, why = '', edit = 0 }) {
  const group = { locks, prompt, why, edit };
  return edit && current(history).edit === edit ? replace(history, group) : append(history, group);
}

// Pinning and releasing change what the next draw may touch, not this result.
export const setLocks = (history, locks) => replace(history, { locks });

// Remember what pinning closed, so that releasing opens exactly that again.
export function noteOrigins(origins, before, after) {
  const next = { ...origins };
  for (const key of Object.keys(after)) if (before[key] !== after[key] && ['', 'random'].includes(before[key])) next[key] = before[key];
  return next;
}

// An edit replaces a choice for good: what was open before no longer matters.
const dropOrigins = (origins, before, after) => Object.fromEntries(Object.entries(origins).filter(([key]) => before[key] === after[key]));
export const pinLocks = (history, locks) => ({ ...setLocks(history, locks), origins: noteOrigins(history.origins, current(history).locks, locks) });
export const editDraw = (history, group) => ({ ...addDraw(history, group), origins: dropOrigins(history.origins, current(history).locks, group.locks) });

// Settings that never take part in a draw follow the person, not the group.
export function goTo(history, no, carry = (locks) => locks) {
  const at = history.groups.findIndex(group => group.no === no);
  if (at < 0 || at === history.at) return history;
  const locks = carry(history.groups[at].locks, current(history).locks);
  return setLocks({ ...history, at, moves: history.moves + 1 }, locks);
}
