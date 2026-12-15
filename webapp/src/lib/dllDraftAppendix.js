import { parseMidjourneyParameterTail } from './engine/midjourneyParameterTail.js';

// A pasted prompt may have only the ratio and stylize flags. Keep all
// whitespace, and never interpret a transferred note as a short MJ tail.
function parameterSuffix(value, origin) {
  const parsed = parseMidjourneyParameterTail(value);
  if (parsed.matched && parsed.content) {
    const start = value.lastIndexOf(parsed.tail);
    if (start > 0) return value.slice(start - 1);
  }
  if (origin?.customLength) return '';
  return value.match(/\s--ar[ \t]+\d+:\d+(?:[ \t]+--stylize[ \t]+\d+)?\s*$/)?.[0] || '';
}

// Undefined follows the transferred source. An empty override explicitly clears it.
export function composeDraftAppendix(value, origin, override) {
  const suffix = parameterSuffix(value, origin);
  const body = value.slice(0, value.length - suffix.length);
  const length = origin?.customLength;
  const end = body.length - length;
  const trusted = Number.isSafeInteger(length) && length > 0 && end > 2 && body.slice(end - 2, end) === '\n\n';
  const base = trusted ? body.slice(0, end - 2) : body;
  const note = override ?? (trusted ? body.slice(end) : '');
  const active = Boolean(base.trim() && note.trim());
  return { note, active, suffix, base: base + suffix, text: active ? base + '\n\n' + note + suffix : base + suffix };
}
