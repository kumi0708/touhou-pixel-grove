# Touhou Pixel Grove

[日本語](README.md) | English

A web index of Touhou Project characters, animated as two-heads-tall, 16-bit-style cube pixel art, together with the engine that draws them.

Live site: https://kumi0708.github.io/touhou-pixel-grove/

> **This is an unofficial fan-made index derived from the Touhou Project.** It is not affiliated with Team Shanghai Alice. It uses no original images, music, game data, or official logos.

![Reimu, Marisa, Rumia, Cirno, Sakuya, Remilia, Flandre, and Youmu, idling and walking](docs/images/lineup.gif)

Of the 214 ledger entries, 176 have artwork.

**Eight are drawn in code:** Reimu Hakurei, Marisa Kirisame, Rumia, Cirno, Sakuya Izayoi, Remilia Scarlet, Flandre Scarlet, and Youmu Konpaku. They are fan art built from scratch as little figures stacked from 3-pixel cubes. The chunky cube construction takes its cue from the [Pixtone](https://www.goodsmile.info/ja/product/3110/Pixtone%E6%9D%B1%E6%96%B9project+%E3%82%B7%E3%83%AA%E3%83%BC%E3%82%BA1.html) pixel figures; their cube layouts and sculpts were not copied, and no original game images were copied or traced.

**Another 117 come from the project owner's own 24×24 pixel originals.** Each pixel becomes a 3-pixel cube; shapes and poses are unchanged.

![The 117 characters based on the owner's originals](docs/images/gallery.png)

**A further 51 were drawn for this project** in the same 24×24 format: characters without an original, mostly from the PC-98 games, *Unfinished Dream of All Living Ghost*, and *Fossilized Wonders*, plus a few non-human entries such as the yin-yang orb. They are based on written descriptions of each character.

![The 51 additional entries](docs/images/drawn.png)

## What it does

- The eight characters drawn in code have ten shared motions and one signature motion each.
- The 117 based on originals and the 51 additions have a three-frame idle and a wave, plus alternate looks where available.
- You can search a 214-entry character ledger by name, reading, or work.
- You can play, pause, step, and change speed, facing, background, and zoom.
- Motion Lab shows ground contacts, draw order, events, and neighbouring frames.
- Five original characters are also included for testing the engine.
- You can export PNG, GIF, sprite sheets, JSON, standalone JS or HTML, and ZIP. What is available depends on each asset's permissions.

| Ten shared motions (Reimu) | Signature motions |
|---|---|
| ![Ten motions](docs/images/motions.gif) | ![Signature motions](docs/images/signature.gif) |

| Index | Entry | Motion Lab |
|---|---|---|
| ![Index screen](docs/images/screen-catalog.png) | ![Entry screen](docs/images/screen-entry.png) | ![Motion Lab screen](docs/images/screen-lab.png) |

Every frame is laid out in [docs/images/contact-sheets](docs/images/contact-sheets).

## What is not done

- **38 ledger entries have no artwork.** Most are only mentioned by name or are groups whose appearance could not be confirmed. They show only names, works, and sources.
- No entry has its debut confirmed from official material. 107 names were matched against an official site.
- The 117 based on originals and the 51 additions have no shared motions such as walking or running. The 117 cannot be exported.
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
| Unit and visual tests | All 2,713 passed |
| Browser tests | All 92 passed (23 tests in 4 environments) |
| 60 characters at once | Screen at 60fps, sprites at 12fps |
| 30 minutes of playback (60 characters, before the Touhou characters were added) | 11.995fps on average, with no growth in memory or DOM nodes |

It has not been measured on a physical phone, on Windows, or in release Safari.

Conditions and full results are in [docs/QA_REPORT.md](docs/QA_REPORT.md) (Japanese).

## Rights

| Item | Licence |
|---|---|
| Code, except the drawing definitions of Touhou Project characters | [MIT](LICENSE) |
| Pixel art of Touhou Project characters | Fan work; not covered by MIT or CC0 |
| Artwork and motion of the five originals; the compiled factual data | CC0 1.0 |
| Character and work names | Belong to their respective holders; not covered by the licences above |
| Heading typeface | SIL OFL 1.1 |

[docs/ASSET_LICENSES.md](docs/ASSET_LICENSES.md) explains the details and how to add artwork. Third-party work is listed in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

Fan-work use follows the [official Touhou Project guidelines](https://touhou-project.news/guideline/).

The drawing approach was inspired by [Pixel Grove](https://github.com/goemon-labs/pixel-grove) (CC0 1.0). None of its code or artwork is included.

## Publish to GitHub Pages

A push to `main` runs the tests, builds, deploys, and then checks the live site. In Settings → Pages, set Source to **GitHub Actions**.

If you rename the repository, change `base` in `vite.config.ts` too. To show a contact link, set the repository variable `CONTACT_URL`.
