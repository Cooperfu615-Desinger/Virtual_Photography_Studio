// One shared stack for full-screen dialogs. Several can be open, and several can
// close together, so each dialog must not restore the page state on its own.
const layers = [];
const before = new Map();
let overflow = '';

function apply(body) {
  // React removes the nodes first, so a dialog that is closing no longer counts.
  const top = layers.filter(layer => layer.isConnected).at(-1);
  if (!top) {
    for (const [element, inert] of before) element.inert = inert;
    before.clear();
    body.style.overflow = overflow;
    return;
  }
  for (const element of body.children) {
    if (!before.has(element)) before.set(element, element.inert);
    element.inert = before.get(element) || !element.contains(top);
  }
}

export function openModalLayer(element, document = globalThis.document) {
  const { body } = document;
  const previous = document.activeElement;
  if (!before.size) { overflow = body.style.overflow; body.style.overflow = 'hidden'; }
  layers.push(element);
  apply(body);
  element.focus();
  return () => {
    layers.splice(layers.indexOf(element), 1);
    apply(body);
    previous?.focus();
  };
}
export const isTopLayer = element => layers.filter(layer => layer.isConnected).at(-1) === element;
