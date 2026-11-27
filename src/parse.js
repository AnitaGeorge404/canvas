// Reads a paint request from the issue-form body. The body is untrusted input:
// only a strict square pattern and an exact palette name are accepted.
import { ERASE, findColour } from './tiles.js';

/** Body looks like "### Square\n\nC7\n\n### Colour\n\nCoral". */
export function parseIssue(body = '') {
  const field = (label) => {
    const m = String(body).match(new RegExp(`###\\s*${label}\\s*\\n+([^\\n]+)`, 'i'));
    return m ? m[1].trim() : '';
  };
  const raw = field('Square').toUpperCase().replace(/\s+/g, '').slice(0, 12);
  const m = raw.match(/^([A-T])(10|[1-9])$/);
  if (!m) return { ok: false, why: "I couldn't read that square. Use a column A–T and a row 1–10, like `C7`." };
  const cell = `${m[1]}${m[2]}`;
  const colourName = field('Colour');
  if (colourName.toLowerCase() === ERASE.toLowerCase()) return { ok: true, cell, colour: ERASE };
  const colour = findColour(colourName);
  if (!colour) return { ok: false, why: "That colour isn't on the palette." };
  return { ok: true, cell, colour: colour.name };
}
