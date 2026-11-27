<h1 align="center">Canvas</h1>

<p align="center"><b>A pixel wall on your GitHub profile that your visitors paint.</b></p>

<p align="center"><a href="https://github.com/AnitaGeorge404">See it live, and paint a pixel →</a></p>

---

Your profile README is static. Canvas makes it multiplayer.

1. A visitor clicks any square on the wall.
2. GitHub opens a short form with that square already filled in, and they pick a colour.
3. A GitHub Action paints the pixel, signs it with their name, thanks them and closes the issue.

The wall updates in about 30 seconds. There's no server, no database and no account to set up, only GitHub. Since every pixel is painted through a GitHub account, each one is signed and spam is naturally limited (one pixel per minute per person).

## Add it to your profile

**1. Add the workflow** to your profile repo (`<you>/<you>`) at `.github/workflows/canvas.yml`:

```yaml
name: Canvas

on:
  issues:
    types: [opened]
  workflow_dispatch:

permissions:
  contents: write
  issues: write

jobs:
  paint:
    if: github.event_name == 'workflow_dispatch' || contains(github.event.issue.labels.*.name, 'canvas')
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v5
      - uses: AnitaGeorge404/canvas@v1
```

**2. Mark where the wall goes** in your profile `README.md`:

```html
<!-- canvas:start -->
<!-- canvas:end -->
```

**3. Run it once:** go to **Actions → Canvas → Run workflow**. This sets up everything else: the `canvas` label, the paint form, the tiles, and the wall itself.

## Options

| Input      | Default     | What it does                         |
| ---------- | ----------- | ------------------------------------ |
| `readme`   | `README.md` | File the wall is drawn into          |
| `dir`      | `canvas`    | Folder for tiles and `state.json`    |
| `cooldown` | `60`        | Seconds between pixels per visitor (the owner has no cooldown) |

## Details

- **The wall** is 20 × 10 squares (A–T, 1–10). Hover a square to see who painted it.
- **The palette** has 12 colours plus *Erase*.
- **Credit:** the wall shows the total pixels, the number of people who painted, the latest painter and the top three.
- **Moderation:** edit `canvas/state.json` and run the workflow again. The issue history keeps a full record of every stroke.
- **Concurrency:** if two people paint at the same moment, each run rebases and retries, so no pixel is lost.
- **Safety:** the form input is treated as untrusted and checked strictly (`A–T` + `1–10`, exact palette names). It never reaches a shell.

## How it works

| File              | Job |
| ----------------- | --- |
| `src/parse.js`    | Reads and validates the issue form |
| `src/readme.js`   | Writes the grid of linked tiles between the markers |
| `src/tiles.js`    | Palette and the tile SVGs (rounded, and readable in light and dark mode) |
| `src/template.js` | The issue form with the square pre-filled from the link |
| `src/index.js`    | Paint → commit → push (with retry) → comment → close |

Preview it locally with `node src/index.js --preview preview`.

## License

MIT
