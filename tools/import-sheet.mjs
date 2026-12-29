// 許諾済みスプライトシートの取り込み。
//   node tools/import-sheet.mjs --asset <assetId> --sheet sheet.png --meta sheet.json --out src/characters/<name>.json
// 権利台帳で approved になっていない素材は処理しない。アンチエイリアス画素（半透明）も拒否する。
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { decodePng } from './lib/png.mjs';

const CELL = 96;

/** meta は書き出し機能の JSON metadata と同じ形式（motions[].frameRects / loop / events）。 */
export function importSheet({ png, meta, rights, assetId, version = '1.0.0', name }) {
  if (!rights || rights.assetId !== assetId || rights.status !== 'approved') throw new Error(`${assetId}: 権利台帳で approved になっていないため取り込めません`);
  const { width, height, rgba } = png;
  const palette = [];
  const lookup = new Map();
  const motions = {};
  for (const [id, m] of Object.entries(meta.motions)) {
    motions[id] = {
      loop: m.loop,
      frames: m.frameRects.map(({ x, y, w, h }) => {
        const scale = w / CELL;
        if (!Number.isInteger(scale) || h !== w || x + w > width || y + h > height) throw new Error(`${id}: 96pxの整数倍でないセル`);
        const runs = [];
        for (let i = 0; i < CELL * CELL; i++) {
          const o = ((y + Math.floor(i / CELL) * scale) * width + x + (i % CELL) * scale) * 4;
          const a = rgba[o + 3];
          if (a !== 0 && a !== 255) throw new Error(`${id}: 半透明の画素があります`);
          let v = 0;
          if (a) {
            const hex = `#${[0, 1, 2].map((k) => rgba[o + k].toString(16).padStart(2, '0')).join('')}`;
            if (!lookup.has(hex)) { palette.push(hex); lookup.set(hex, palette.length); }
            v = lookup.get(hex);
          }
          if (runs.length && runs[runs.length - 2] === v) runs[runs.length - 1]++;
          else runs.push(v, 1);
        }
        return runs;
      }),
      ...(m.events ? { events: Object.fromEntries(Object.entries(m.events).map(([f, e]) => [f, e.filter((n) => n !== 'done')]).filter(([, e]) => e.length)) } : {}),
      ...(m.rootMotionPx ? { rootMotion: m.rootMotionPx } : {}),
    };
  }
  if (palette.length > 63) throw new Error(`色数が多すぎます（${palette.length}色、上限63色）`);
  return { assetId, version, name: name ?? { ja: assetId, en: assetId }, palette, directions: { west: 'mirror' }, motions };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const arg = (n) => process.argv[process.argv.indexOf(`--${n}`) + 1];
  const root = fileURLToPath(new URL('../', import.meta.url));
  const { assets } = JSON.parse(readFileSync(`${root}src/data/asset-rights.json`, 'utf8'));
  const assetId = arg('asset');
  const data = importSheet({
    png: decodePng(readFileSync(arg('sheet'))), meta: JSON.parse(readFileSync(arg('meta'), 'utf8')),
    rights: assets.find((a) => a.assetId === assetId), assetId,
  });
  writeFileSync(arg('out'), `${JSON.stringify(data)}\n`);
  console.log(`${arg('out')} を生成しました（${data.palette.length}色）`);
}
