// The palette and the tiny SVG tiles the wall is made of.

export const PALETTE = [
  { name: 'Coral', hex: '#ff6b6b' },
  { name: 'Tangerine', hex: '#ff9f43' },
  { name: 'Sun', hex: '#feca57' },
  { name: 'Lime', hex: '#a3e635' },
  { name: 'Mint', hex: '#1dd1a1' },
  { name: 'Sky', hex: '#48dbfb' },
  { name: 'Ocean', hex: '#2e86de' },
  { name: 'Violet', hex: '#8b5cf6' },
  { name: 'Bubblegum', hex: '#ff6fb5' },
  { name: 'Cocoa', hex: '#8d5b4c' },
  { name: 'Ink', hex: '#1f2328' },
  { name: 'Snow', hex: '#f6f8fa' },
];

export const ERASE = 'Erase';

export const COLS = 'ABCDEFGHIJKLMNOPQRST'.split(''); // 20 columns
export const ROWS = 10;

export const TILE_W = 30;
export const TILE_H = 26;

export const findColour = (name) => PALETTE.find((p) => p.name.toLowerCase() === String(name).trim().toLowerCase());
export const slug = (name) => name.toLowerCase();

/** A painted square, inset horizontally so the inline line-gap below matches the gap between columns. */
export function tileSvg(hex) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${TILE_W}" height="${TILE_H}" viewBox="0 0 ${TILE_W} ${TILE_H}"><rect x="2" y="0" width="26" height="26" rx="6" fill="${hex}"/><rect x="2.5" y=".5" width="25" height="25" rx="5.5" fill="none" stroke="#000" stroke-opacity=".08"/></svg>\n`;
}

/** An empty square: a quiet slot with a dot, readable on light and dark GitHub. */
export function emptySvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${TILE_W}" height="${TILE_H}" viewBox="0 0 ${TILE_W} ${TILE_H}"><rect x="2" y="0" width="26" height="26" rx="6" fill="#8b949e" fill-opacity=".13"/><circle cx="15" cy="13" r="1.4" fill="#8b949e" fill-opacity=".45"/></svg>\n`;
}

/** Swatches shown at the top of the paint form. */
export function paletteSvg() {
  const sw = 56, gap = 10, cols = 6;
  const w = cols * sw + (cols - 1) * gap;
  const rows = Math.ceil(PALETTE.length / cols);
  const h = rows * (sw + 26) - 6;
  const cells = PALETTE.map((p, i) => {
    const x = (i % cols) * (sw + gap), y = Math.floor(i / cols) * (sw + 26);
    return `<rect x="${x}" y="${y}" width="${sw}" height="${sw - 16}" rx="9" fill="${p.hex}"/><rect x="${x + 0.5}" y="${y + 0.5}" width="${sw - 1}" height="${sw - 17}" rx="8.5" fill="none" stroke="#000" stroke-opacity=".08"/><text x="${x + sw / 2}" y="${y + sw}" text-anchor="middle">${p.name}</text>`;
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><style>text{font:500 11px ui-sans-serif,-apple-system,'Segoe UI',Helvetica,Arial,sans-serif;fill:#8b949e}</style>${cells}</svg>\n`;
}
