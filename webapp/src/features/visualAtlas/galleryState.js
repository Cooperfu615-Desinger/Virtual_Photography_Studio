// What a gallery shows when its choices are unavailable.
// `waiting` looks at every item, never at the current filter: an incompatible
// category must keep its filters so the user can leave it again.
export function galleryState({ field, items, matches, value, none, reason }) {
  const unavailable = matches.length > 0 && matches.every(item => item.disabled);
  const waiting = field === 'gesture' && items.length > 0 && items.every(item => item.disabled);
  // Hide the item's own buttons only when there is nothing to release.
  return { unavailable, waiting, idle: waiting && value === none && !reason };
}
