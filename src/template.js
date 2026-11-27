// The issue form visitors fill in. The square is pre-filled from the link they clicked.
import { PALETTE, ERASE } from './tiles.js';

export function issueTemplate({ owner, repo, branch, dir }) {
  const palette = `https://raw.githubusercontent.com/${owner}/${repo}/${branch}/${dir}/palette.svg`;
  const options = [...PALETTE.map((p) => p.name), ERASE].map((o) => `        - ${o}`).join('\n');
  return `name: 🎨 Paint a pixel
description: Add one pixel to the wall on ${owner}'s profile.
title: "🎨 Paint"
labels: ["canvas"]
body:
  - type: markdown
    attributes:
      value: |
        ![Palette](${palette})

        Pick a colour and press **Submit**. Your pixel shows up on the wall in about 30 seconds, and this issue closes itself.
  - type: input
    id: cell
    attributes:
      label: Square
      description: Column A–T and row 1–10. Already filled in from the square you clicked.
      placeholder: C7
    validations:
      required: true
  - type: dropdown
    id: colour
    attributes:
      label: Colour
      options:
${options}
    validations:
      required: true
`;
}
