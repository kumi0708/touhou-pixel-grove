// 作者の原画がない人物を、24×24ドット・3コマで描いて src/characters/drawn/ に書き出す。
//   node tools/draw-dots.mjs [--sheet 一覧.png]
// 形と色は tools/drawn/ に書く。公式の絵やゲーム素材、作者の原画は読み込まない。
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { BLUSH, FACE, M, SIZE } from './drawn/parts.mjs';
import { OTHERS } from './drawn/others.mjs';
import { PC98 } from './drawn/pc98.mjs';
import { SHAPES } from './drawn/shapes.mjs';
import { WINDOWS } from './drawn/windows.mjs';
import { encodeLooks } from './import-dots.mjs';

const BASE = { S: '#ffdcbc', s: '#efb88c', K: '#3c3244', Q: '#ff9c98', W: '#fbfbff', w: '#c4c8da', Y: '#ffd23c', F: '#5a4636' };
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

function paint(layers, color, id) {
  const table = { ...BASE, ...color }, out = new Map();
  const pick = (ch) => {
    if (table[ch]) return rgb(table[ch]);
    const base = table[ch.toUpperCase()];
    if (!base) throw new Error(`${id}: 色「${ch}」がありません`);
    // 暗い色は少しだけ青に寄せる
    return rgb(base).map((v, i) => Math.round(v * [0.68, 0.66, 0.74][i]));
  };
  for (const { x, y, rows, mirror } of layers.flat().filter(Boolean)) {
    rows.forEach((row, j) => [...row].forEach((ch, i) => {
      if (ch === '.') return;
      for (const u of mirror ? [x + i, SIZE - 1 - x - i] : [x + i]) {
        if (u < 0 || u >= SIZE || y + j < 0 || y + j >= SIZE) throw new Error(`${id}: (${u}, ${y + j}) が枠の外です`);
        out.set((y + j) * SIZE + u, pick(ch));
      }
    }));
  }
  return out;
}

/** 帽子をかぶる人物は、帽子の線より上の髪を描かない。 */
const crop = (parts, line = 0) => parts.map((p) => ({ ...p, rows: p.rows.map((r, j) => (p.y + j < line ? '' : r)) }));
const CLOSED = M(9, 8, 'S', 'S', 'K');
export function frames(spec) {
  if (spec.shape) return SHAPES[spec.shape].frames.map((l) => paint(l, { ...SHAPES[spec.shape].color, ...spec.color }, spec.id));
  const color = { ...spec.color, ...spec.extra, ...(spec.barefoot ? { F: '#ffdcbc' } : {}) }, { down, up } = spec.arm;
  const right = { ...down, rows: down.rows.map((r) => r), mirror: false, x: 24 - down.x - Math.max(...down.rows.map((r) => r.length)) };
  const width = Math.max(...down.rows.map((r) => r.length));
  right.rows = down.rows.map((r) => [...r.padEnd(width, '.')].reverse().join(''));
  return [0, 1, 2].map((f) => paint([spec.back, spec.under, spec.body, f === 1 ? right : down, FACE, spec.closed && CLOSED, crop(spec.hair, spec.hat), spec.over, f === 1 && up, f === 2 && (spec.noBlush ? CLOSED : BLUSH)], color, spec.id));
}

export const DRAWN = [...PC98, ...WINDOWS, ...OTHERS];

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dir = fileURLToPath(new URL('../src/characters/drawn/', import.meta.url));
  mkdirSync(dir, { recursive: true });
  for (const spec of DRAWN) {
    const looks = [spec, ...(spec.looks ?? []).map((l) => ({ ...l, id: spec.id }))].map(frames);
    const { assetId, name, ...rest } = encodeLooks(`fandot-${spec.id}`, spec.name, looks);
    writeFileSync(`${dir}${spec.id}.ts`, `// tools/draw-dots.mjs が生成。直接編集しない。\nimport { dotPack } from '../dots.ts';\n\nexport const ${spec.id.replaceAll('-', '_')} = dotPack(${JSON.stringify({ assetId, name, drawn: true, ...rest }, null, 2)});\n`);
  }
  console.log(`${DRAWN.length}件を描きました`);
}
