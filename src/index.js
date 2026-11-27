#!/usr/bin/env node
// canvas: a pixel wall on your GitHub profile that visitors paint through issues.
//
// Runs inside GitHub Actions:
//   issues.opened      -> paint the requested pixel, comment, close the issue
//   workflow_dispatch  -> set up / re-render the wall
//
// Local preview:  node src/index.js --preview <dir>   (renders a fake wall, no git, no API)

import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { PALETTE, ERASE, slug, tileSvg, emptySvg, paletteSvg } from './tiles.js';
import { parseIssue } from './parse.js';
import { renderBlock, injectBlock } from './readme.js';
import { issueTemplate } from './template.js';
import * as gh from './github.js';

const env = process.env;
const DIR = env.CANVAS_DIR || 'canvas';
const README = env.CANVAS_README || 'README.md';
const COOLDOWN_MS = Number(env.CANVAS_COOLDOWN ?? 60) * 1000;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const git = (...args) => execFileSync('git', args, { stdio: ['ignore', 'pipe', 'pipe'] }).toString().trim();

const emptyState = () => ({ cells: {}, painters: {}, lastBy: {}, log: [], total: 0 });

async function loadState(root) {
  try {
    return { ...emptyState(), ...JSON.parse(await readFile(path.join(root, DIR, 'state.json'), 'utf8')) };
  } catch {
    return emptyState();
  }
}

async function writeAll(root, state, ctx) {
  const dir = path.join(root, DIR);
  await mkdir(path.join(dir, 'tiles'), { recursive: true });
  await writeFile(path.join(dir, 'tiles', 'empty.svg'), emptySvg());
  for (const p of PALETTE) await writeFile(path.join(dir, 'tiles', `${slug(p.name)}.svg`), tileSvg(p.hex));
  await writeFile(path.join(dir, 'palette.svg'), paletteSvg());
  await writeFile(path.join(dir, 'state.json'), JSON.stringify(state, null, 1) + '\n');

  const tplDir = path.join(root, '.github', 'ISSUE_TEMPLATE');
  await mkdir(tplDir, { recursive: true });
  await writeFile(path.join(tplDir, 'paint.yml'), issueTemplate({ ...ctx, dir: DIR }));

  const readmePath = path.join(root, README);
  let readme = '';
  try { readme = await readFile(readmePath, 'utf8'); } catch {}
  await writeFile(readmePath, injectBlock(readme, renderBlock(state, { ...ctx, dir: DIR })));
}

function apply(state, { cell, colour }, by, at) {
  if (colour === ERASE) delete state.cells[cell];
  else state.cells[cell] = { c: colour, by, at };
  state.painters[by] = (state.painters[by] ?? 0) + 1;
  state.lastBy[by] = at;
  state.total += 1;
  state.log = [{ cell, c: colour, by, at }, ...state.log].slice(0, 20);
}

async function commitWithRetry(ctx, message, mutate) {
  git('config', 'user.name', 'github-actions[bot]');
  git('config', 'user.email', '41898282+github-actions[bot]@users.noreply.github.com');
  for (let attempt = 1; attempt <= 6; attempt++) {
    git('fetch', '-q', 'origin', ctx.branch);
    git('reset', '-q', '--hard', `origin/${ctx.branch}`);
    const state = await loadState('.');
    const verdict = mutate(state);
    if (verdict !== true) return verdict;
    await writeAll('.', state, ctx);
    git('add', '-A');
    try { git('diff', '--cached', '--quiet'); return { ok: true, state }; } catch {}
    git('commit', '-q', '-m', message);
    try {
      git('push', '-q', 'origin', `HEAD:${ctx.branch}`);
      return { ok: true, state };
    } catch {
      await sleep(800 + Math.random() * 2500 * attempt); // someone else painted at the same moment
    }
  }
  throw new Error('Could not push after several attempts.');
}

async function main() {
  const args = process.argv.slice(2);
  if (args[0] === '--preview') return preview(args[1] ?? 'preview');

  const [owner, repo] = env.GITHUB_REPOSITORY.split('/');
  const event = JSON.parse(await readFile(env.GITHUB_EVENT_PATH, 'utf8'));
  const ctx = { owner, repo, branch: event.repository?.default_branch ?? 'main' };

  if (env.GITHUB_EVENT_NAME === 'issues') {
    const issue = event.issue;
    if (!issue.labels?.some((l) => l.name === 'canvas')) return console.log('Not a canvas issue.');
    const by = issue.user.login;
    const req = parseIssue(issue.body);
    if (!req.ok) {
      await gh.comment(owner, repo, issue.number, `🎨 ${req.why}\n\n[Try again from the profile](https://github.com/${owner}).`);
      return gh.close(owner, repo, issue.number, 'not_planned');
    }
    const at = new Date().toISOString();
    const res = await commitWithRetry(ctx, `Paint ${req.cell} ${req.colour}`, (state) => {
      const last = state.lastBy[by];
      if (by !== owner && last && Date.now() - Date.parse(last) < COOLDOWN_MS) return { cooldown: true };
      apply(state, req, by, at);
      return true;
    });
    if (res.cooldown) {
      await gh.comment(owner, repo, issue.number, `⏳ Easy, artist. One pixel per minute, please. Try again shortly from [the profile](https://github.com/${owner}).`);
      return gh.close(owner, repo, issue.number, 'not_planned');
    }
    const msg = req.colour === ERASE
      ? `🧽 Erased **${req.cell}**. Thanks, @${by}.`
      : `🎨 Painted **${req.cell}** in **${req.colour}**. Thanks, @${by}!\n\nIt's on [the wall](https://github.com/${owner}) now (refresh if it isn't showing yet). ${Object.keys(res.state.painters).length === 1 ? "You're the very first person to paint here. 🥇" : `You're one of ${Object.keys(res.state.painters).length} people who've painted here.`}`;
    await gh.comment(owner, repo, issue.number, msg);
    await gh.close(owner, repo, issue.number);
    return console.log(`Painted ${req.cell} ${req.colour} for ${by}`);
  }

  // Setup / re-render.
  await gh.ensureLabel(owner, repo);
  await commitWithRetry(ctx, 'Set up the canvas', () => true);
  console.log('Canvas ready.');
}

async function preview(dir) {
  const state = emptyState();
  const who = ['ada', 'linus', 'grace', 'tim'];
  const heart = ['H3', 'I2', 'J3', 'K2', 'L3', 'H4', 'L4', 'I5', 'K5', 'J6', 'I4', 'J4', 'K4', 'J5'];
  heart.forEach((cell, i) => apply(state, { cell, colour: i < 11 ? 'Coral' : 'Bubblegum' }, who[i % 4], new Date().toISOString()));
  ['A1', 'T10', 'B9', 'S2'].forEach((cell, i) => apply(state, { cell, colour: PALETTE[i * 3].name }, who[i], new Date().toISOString()));
  await writeAll(dir, state, { owner: 'octocat', repo: 'octocat', branch: 'main' });
  console.log(`Preview written to ${dir}/README.md`);
}

main().catch((err) => {
  console.error(`canvas: ${err.message}`);
  process.exit(1);
});
