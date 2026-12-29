# Touhou Pixel Grove

[日本語](README.md) | English

An engine that draws and animates two-heads-tall, 16-bit-style characters entirely in code, with no image files, plus a web index of Touhou Project characters.

> **This is an unofficial fan-made index derived from the Touhou Project.** It is not affiliated with Team Shanghai Alice. It uses no original images, music, game data, or official logos.

![Five original test characters, idling and walking](docs/images/lineup.gif)

These five are **original characters** made to test the engine. They are not Touhou Project characters.

## What it does

- Each of the five has ten shared motions and one signature motion.
- You can search a 214-entry character ledger by name, reading, or work.
- You can play, pause, step, and change speed, facing, background, and zoom.
- Motion Lab shows ground contacts, draw order, events, and neighbouring frames.
- You can export PNG, GIF, sprite sheets, JSON, standalone JS or HTML, and ZIP. What is available depends on each asset's permissions.

| Ten shared motions (Tomori) | Signature motions |
|---|---|
| ![Ten motions](docs/images/motions.gif) | ![Signature motions](docs/images/signature.gif) |

| Index | Entry | Motion Lab |
|---|---|---|
| ![Index screen](docs/images/screen-catalog.png) | ![Entry screen](docs/images/screen-entry.png) | ![Motion Lab screen](docs/images/screen-lab.png) |

Every frame is laid out in [docs/images/contact-sheets](docs/images/contact-sheets).

## What is not done

- **No Touhou Project character has artwork here**, because no licensed design has been provided. The 214 entries show only names, works, and sources.
- No entry has its debut confirmed from official material. 107 names were matched against an official site.
- There are no front or back views.
- 71 entries have no reading.
- The interface is bilingual, but character names, work titles, and audit notes are in Japanese, as are the documents under `docs/`.

Details are in [docs/DATA_SOURCES.md](docs/DATA_SOURCES.md) (Japanese).

## Run it

You need Node.js 22.18 or later.

```bash
npm ci
```

```bash
npm run dev
```

| Command | What it does |
|---|---|
| `npm run build` | Production build into `dist/` |
| `npm run lint` / `npm run typecheck` | Static checks |
| `npm run validate:data` | Checks the ledger and rights records |
| `npm test` | Unit and visual tests |
| `npm run test:e2e` | Browser tests: Chromium and WebKit, desktop and phone widths |
| `npm run qa:report` | Contact sheets, build, and build inspection |
| `npm run qa:perf` | Performance measurement (run `npm run build` first) |
| `npm run gen` | Regenerates the ledger and asset registry |

Install the browsers with `npx playwright install chromium webkit` before running the browser tests.

## How it works

```mermaid
flowchart LR
  A[Motion data] --> B[Pose] --> C[Layers] --> D[Composite] --> E[Screen]
  D --> F[Export]
  G[Rights ledger] --> E
  G --> F
```

- Motions are keyframes and sine waves stored as data. A pose depends only on the frame number, so seeking to any frame gives the same picture.
- Hair and cloth trail by recomputing where the body was a few frames earlier.
- Walking and running match forward travel to foot movement, so a planted foot slips by 0px.

The full design is in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) (Japanese).

## Quality

Measured on 29 December 2026 on an Apple M2 Mac, in headless Chromium.

| Item | Result |
|---|---|
| Unit and visual tests | All 445 passed |
| Browser tests | All 76 passed (19 tests in 4 environments) |
| 60 characters at once | Screen at 60fps, sprites at 12fps |
| 30 minutes of playback (60 characters) | 11.995fps on average, with no growth in memory or DOM nodes |

It has not been measured on a physical phone, on Windows, or in release Safari.

Conditions and full results are in [docs/QA_REPORT.md](docs/QA_REPORT.md) (Japanese).

## Rights

| Item | Licence |
|---|---|
| Code | [MIT](LICENSE) |
| Artwork and motion of the five originals; the compiled factual data | CC0 1.0 |
| Character and work names | Belong to their respective holders; not covered by the licences above |
| Heading typeface | SIL OFL 1.1 |

[docs/ASSET_LICENSES.md](docs/ASSET_LICENSES.md) explains how to add a licensed design. Third-party work is listed in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

Fan-work use follows the [official Touhou Project guidelines](https://touhou-project.news/guideline/).

The drawing approach was inspired by [Pixel Grove](https://github.com/goemon-labs/pixel-grove) (CC0 1.0). None of its code or artwork is included.

## Publish to GitHub Pages

A push to `main` runs the tests, builds, deploys, and then checks the live site. In Settings → Pages, set Source to **GitHub Actions**.

If you rename the repository, change `base` in `vite.config.ts` too. To show a contact link, set the repository variable `CONTACT_URL`.
