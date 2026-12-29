// 各素材・全モーション・全フレームを並べたコンタクトシートを生成する。
// 使い方: node tools/render-contact-sheets.mjs [--out dir] [--scale n] [--asset id] [--motion id] [--direction east|west]
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { SpriteEngine } from '../src/engine/renderer.ts';
import { PACKS } from '../src/characters/registry.ts';
import { encodePng } from './lib/png.mjs';

const arg = (name, fallback) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 ? process.argv[i + 1] : fallback;
};
const out = resolve(arg('out', 'docs/images/contact-sheets'));
const scale = Number(arg('scale', 1));
const direction = arg('direction', 'east');
const only = arg('asset');
const onlyMotions = arg('motion')?.split(',');
const crop = process.argv.includes('--crop');
mkdirSync(out, { recursive: true });

const engine = new SpriteEngine(PACKS);
const BG = [[58, 62, 82], [66, 70, 92]];
const GROUND = [120, 126, 156];

for (const pack of PACKS) {
  // 3コマの素材は、capture-docs.mjs が1枚の一覧にまとめる
  if (only ? !pack.assetId.includes(only) : /^(owner|fandot)-/.test(pack.assetId)) continue;
  const rgb = engine.palette(pack.assetId).rgb;
  const motions = Object.keys(pack.clips).filter((m) => !onlyMotions || onlyMotions.includes(m));
  const cols = Math.max(...motions.map((m) => pack.clips[m].frames));
  const cell = 96 * scale;
  const w = cols * cell, h = motions.length * cell;
  const img = new Uint8ClampedArray(w * h * 4);
  motions.forEach((motion, row) => {
    for (let f = 0; f < cols; f++) {
      const has = f < pack.clips[motion].frames;
      const buf = has ? engine.compose({ assetId: pack.assetId, motion, frame: f, direction, seed: 1, showFx: !crop }) : null;
      for (let y = 0; y < cell; y++) {
        for (let x = 0; x < cell; x++) {
          const sx = Math.floor(x / scale), sy = Math.floor(y / scale);
          const v = buf?.get(sx, sy) ?? 0;
          let c = has ? BG[(f + row) % 2] : [40, 42, 56];
          if (has && sy === 81 && sx % 4 < 2) c = GROUND;
          if (v) c = [rgb[v * 3], rgb[v * 3 + 1], rgb[v * 3 + 2]];
          img.set([...c, 255], ((row * cell + y) * w + f * cell + x) * 4);
        }
      }
    }
  });
  const file = `${out}/${pack.assetId}${direction === 'east' ? '' : `-${direction}`}.png`;
  writeFileSync(file, encodePng(img, w, h));
  console.log(`${file} ${w}x${h} (${motions.length}モーション)`);
}
