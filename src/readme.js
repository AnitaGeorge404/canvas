// Writes the wall into the README between two markers.
import { COLS, ROWS, PALETTE, slug } from './tiles.js';

export const START = '<!-- canvas:start -->';
export const END = '<!-- canvas:end -->';

const user = (u) => `<a href="https://github.com/${u}">${u}</a>`;

export function renderBlock(state, { owner, repo, dir }) {
  const hexToName = Object.fromEntries(PALETTE.map((p) => [p.name, slug(p.name)]));
  const rows = [];
  for (let r = 1; r <= ROWS; r++) {
    const row = COLS.map((c) => {
      const cell = `${c}${r}`;
      const painted = state.cells[cell];
      const src = `${dir}/tiles/${painted ? hexToName[painted.c] : 'empty'}.svg`;
      const title = painted ? `${cell} · ${painted.c} by @${painted.by}` : `${cell} · click to paint`;
      const href = `https://github.com/${owner}/${repo}/issues/new?template=paint.yml&title=${encodeURIComponent(`🎨 Paint ${cell}`)}&cell=${cell}`;
      // Percentage width keeps all 20 columns on one line at any screen size.
      return `<a href="${href}"><img src="${src}" width="4.9%" alt="${cell}" title="${title}"></a>`;
    }).join('');
    rows.push(row);
  }

  const people = Object.keys(state.painters).length;
  const top = Object.entries(state.painters).sort((a, b) => b[1] - a[1]).slice(0, 3);
  const latest = state.log[0];
  const history = `https://github.com/${owner}/${repo}/issues?q=label%3Acanvas`;

  const stats = state.total
    ? [
        `<b>${state.total}</b> ${state.total === 1 ? 'pixel' : 'pixels'} painted by <b>${people}</b> ${people === 1 ? 'person' : 'people'}`,
        latest ? `latest: ${user(latest.by)} → ${latest.cell}` : '',
        top.length > 1 ? `most strokes: ${top.map(([u, n]) => `${user(u)} (${n})`).join(', ')}` : '',
        `<a href="${history}">history</a>`,
      ].filter(Boolean).join(' · ')
    : `The wall is empty. <b>Be the first to paint.</b>`;

  return `${START}
<p align="center"><b>Paint a pixel on my wall.</b><br><sub>Click any square, pick a colour, submit. Your pixel appears here in about 30 seconds, signed with your name.</sub></p>
<p align="center">
${rows.join('<br>\n')}
</p>
<p align="center"><sub>${stats}</sub></p>
${END}`;
}

export function injectBlock(readme, block) {
  const s = readme.indexOf(START), e = readme.indexOf(END);
  if (s !== -1 && e > s) return readme.slice(0, s) + block + readme.slice(e + END.length);
  return `${readme.trimEnd()}\n\n${block}\n`;
}
