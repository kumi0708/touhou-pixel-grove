// README用の画像を実物から作る。GIFはエンジンの描画結果、スクリーンショットは実際の画面。
//   node tools/capture-docs.mjs [--url http://localhost:4183/touhou-pixel-grove/]   （--url がなければGIFだけ）
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { PACKS } from '../src/characters/registry.ts';
import { PixelBuffer } from '../src/engine/pixel-buffer.ts';
import { SpriteEngine } from '../src/engine/renderer.ts';
import { CELL, MOTION_IDS } from '../src/engine/types.ts';
import { encodeGif } from '../src/export/gif.ts';
import { encodePng } from './lib/png.mjs';

const out = fileURLToPath(new URL('../docs/images/', import.meta.url));
mkdirSync(out, { recursive: true });
const engine = new SpriteEngine(PACKS);

/** 複数素材を1枚に並べる。素材ごとのパレットを1つの色表へまとめる。 */
function strip(name, frames, cols, cells) {
  const hex = ['transparent', '#17222b', '#35505a'];
  const index = (color) => { let i = hex.indexOf(color); if (i < 0) i = hex.push(color) - 1; return i; };
  const rows = Math.ceil(cells.length / cols);
  const images = Array.from({ length: frames }, (_, f) => {
    const image = new PixelBuffer(cols * CELL, rows * CELL);
    image.data.fill(1);
    cells.forEach(({ assetId, motion }, i) => {
      const at = motion(f);
      const cell = engine.compose({ assetId, motion: at.id, frame: at.frame, direction: 'east', seed: 1, showFx: true });
      const palette = engine.palette(assetId).hex;
      const ox = (i % cols) * CELL, oy = Math.floor(i / cols) * CELL;
      for (let y = 0; y < CELL; y++) for (let x = 0; x < CELL; x++) {
        const v = cell.get(x, y);
        if (v) image.set(ox + x, oy + y, index(palette[v]));
        else if (y === 81) image.set(ox + x, oy + y, 2);
      }
    });
    return image;
  });
  if (hex.length > 256) throw new Error('GIFの256色を超えています');
  const rgb = Uint8Array.from(hex.flatMap((h) => (h === 'transparent' ? [0, 0, 0] : [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16)))));
  const table = new Uint8Array(768);
  table.set(rgb);
  const data = encodeGif(images, { hex, rgb: table }, { scale: 2, comment: 'touhou-pixel-grove / unofficial Touhou Project fan art' });
  writeFileSync(`${out}${name}`, data);
  console.log(`${name} ${frames}フレーム ${hex.length}色 ${(data.length / 1024).toFixed(0)}KB`);
}

const CAST = PACKS.filter((p) => p.assetId.startsWith('fanart-'));
const loop = (id) => (f) => ({ id, frame: f });
strip('lineup.gif', 48, 4, CAST.map((p) => ({ assetId: p.assetId, motion: (f) => (f < 24 ? { id: 'idle', frame: f } : { id: 'walk', frame: f - 24 }) })));
// 3コマの素材は、立ちのコマを1枚の一覧にまとめる。原画をもとにした117件と、描き足した71件
for (const [prefix, file] of [['owner-', 'gallery.png'], ['fandot-', 'drawn.png']]) {
  const dots = PACKS.filter((p) => p.assetId.startsWith(prefix)), cols = 13, rows = Math.ceil(dots.length / cols), side = 96, w = cols * side, img = new Uint8ClampedArray(w * rows * side * 4);
  for (let i = 0; i < img.length; i += 4) img.set([58, 62, 82, 255], i);
  dots.forEach((p, i) => {
    const b = engine.compose({ assetId: p.assetId, motion: 'idle', frame: 0, direction: 'east', seed: 1, showFx: false }), { rgb } = engine.palette(p.assetId);
    for (let y = 0; y < side; y++) for (let x = 0; x < side; x++) {
      const v = b.get(x, y);
      img.set(v ? [rgb[v * 3], rgb[v * 3 + 1], rgb[v * 3 + 2], 255] : [58, 62, 82, 255], ((Math.floor(i / cols) * side + y) * w + (i % cols) * side + x) * 4);
    }
  });
  writeFileSync(`${out}${file}`, encodePng(img, w, rows * side));
}
strip('motions.gif', 24, 5, MOTION_IDS.map((m) => ({ assetId: 'fanart-reimu', motion: loop(m) })));
strip('signature.gif', 40, 4, CAST.map((p) => {
  const id = Object.keys(p.clips).find((m) => m.startsWith('custom:'));
  return { assetId: p.assetId, motion: loop(id) };
}));

const urlAt = process.argv.indexOf('--url');
if (urlAt > 0) {
  const url = process.argv[urlAt + 1];
  const { chromium, devices } = await import('@playwright/test');
  const executablePath = process.env.PW_CHROMIUM_PATH;
  const browser = await chromium.launch(executablePath ? { executablePath } : {});
  const shoot = async (page, name, hash) => {
    await page.goto(`${url}${hash}`);
    await page.evaluate(() => globalThis.document.fonts.ready);
    await page.waitForTimeout(900);
    await page.screenshot({ path: `${out}${name}` });
    console.log(name);
  };
  const desktop = await browser.newPage({ viewport: { width: 1280, height: 800 }, locale: 'ja-JP' });
  await shoot(desktop, 'screen-catalog.png', '#/');
  await shoot(desktop, 'screen-entry.png', '#/entry/th06-08?m=custom:parasol&f=13');
  await shoot(desktop, 'screen-ledger.png', '#/entry/ext-014');
  await shoot(desktop, 'screen-lab.png', '#/lab/fanart-marisa?m=run');
  // 箱庭は、同じ種なら同じ場面から始まる
  const garden = await browser.newPage({ viewport: { width: 1280, height: 900 }, locale: 'ja-JP' });
  await shoot(garden, 'screen-garden.png', '#/garden?s=5&t=noon');
  for (const [name, hash] of [['garden-koumakan.png', 'p=koumakan&s=3&t=noon'], ['garden-hakugyokurou.png', 'p=hakugyokurou&s=3&t=evening'], ['garden-chireiden.png', 'p=chireiden&s=3&t=night'], ['garden-kishinjou.png', 'p=kishinjou&s=3&t=noon']]) {
    await garden.goto('about:blank');
    await garden.goto(`${url}#/garden?${hash}`);
    await garden.evaluate(() => globalThis.document.fonts.ready);
    await garden.waitForTimeout(900);
    await garden.locator('.garden-field').screenshot({ path: `${out}${name}` });
    console.log(name);
  }
  const phone = await browser.newPage({ ...devices['iPhone 14'], defaultBrowserType: undefined, deviceScaleFactor: 2 });
  await shoot(phone, 'screen-mobile.png', '#/');
  await browser.close();
}
