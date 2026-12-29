// 作者が描いた24×24ドットの原画を取り込み、src/characters/gallery/ にデータを作る。
//   node tools/import-dots.mjs --from <原画のフォルダ>
// 形は変えない。外側の黒い縁取りだけを外し、それで離れる部分は元の線をたどってつなぎ直す。
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { decodePng } from './lib/png.mjs';

const SIZE = 24, MAX_COLORS = 48;
const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]], N8 = [...N4, [1, 1], [1, -1], [-1, 1], [-1, -1]];
const lum = ([r, g, b]) => 0.3 * r + 0.59 * g + 0.11 * b;
const around = (p, dirs) => dirs.map(([u, v]) => [(p % SIZE) + u, Math.floor(p / SIZE) + v]).filter(([x, y]) => x >= 0 && y >= 0 && x < SIZE && y < SIZE).map(([x, y]) => y * SIZE + x);

function parts(set) {
  const left = new Set(set), out = [];
  for (const start of set) {
    if (!left.delete(start)) continue;
    const group = [start];
    for (const p of group) for (const n of around(p, N8)) if (left.delete(n)) group.push(n);
    out.push(group);
  }
  return out.sort((a, b) => b.length - a.length);
}

/** 縁取りを外した画素（位置 → [r, g, b]）。 */
export function peel({ width, height, rgba }) {
  if (width !== SIZE || height !== SIZE) throw new Error(`${SIZE}×${SIZE}ではない画像です（${width}×${height}）`);
  const src = new Map();
  for (let i = 0; i < SIZE * SIZE; i++) if (rgba[i * 4 + 3] >= 128) src.set(i, [rgba[i * 4], rgba[i * 4 + 1], rgba[i * 4 + 2]]);
  const ink = new Set([...src].filter(([, c]) => lum(c) < 14).map(([p]) => p));
  const rim = new Set([...ink].filter((p) => { const n = around(p, N4); return n.length < 4 || n.some((q) => !src.has(q)); }));
  const body = new Map([...src].filter(([p]) => !rim.has(p)));
  for (const p of rim) {
    const near = around(p, N8).filter((q) => src.has(q) && !rim.has(q)), colored = near.filter((q) => !ink.has(q));
    // 線だけでできた部分は、縁ではなく形なので残す。2つの部分にはさまれた線は、となりの色を暗くして残す
    if (!near.length) body.set(p, src.get(p));
    else if (colored.length && parts(new Set(near)).length > 1) {
      const count = new Map();
      for (const q of colored) { const k = src.get(q).join(); count.set(k, (count.get(k) ?? 0) + 1); }
      const c = [...count].sort((a, b) => b[1] - a[1])[0][0].split(',').map(Number);
      body.set(p, [c[0] * 0.8, c[1] * 0.8, c[2] * 0.86].map(Math.round));
    }
  }
  for (let again = true; again;) {
    again = false;
    for (const group of parts(new Set(body.keys())).slice(1)) {
      const from = new Map(group.map((p) => [p, null])), queue = [...group];
      let hit = null;
      for (const p of queue) {
        for (const n of around(p, N8)) {
          if (from.has(n) || !src.has(n)) continue;
          from.set(n, p);
          if (body.has(n)) { hit = p; break; }
          queue.push(n);
        }
        if (hit !== null) break;
      }
      if (hit === null || body.has(hit)) continue;
      for (; hit !== null && !body.has(hit); hit = from.get(hit)) body.set(hit, src.get(hit));
      again = true;
      break;
    }
  }
  return body;
}

const hex = (c) => `#${c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('')}`;
/** 黒い部分も粒の陰影が見えるように、暗い色だけ少し持ち上げる。 */
const lift = (c) => { const k = Math.max(0, 1 - lum(c) / 110); return [c[0] + 50 * k, c[1] + 42 * k, c[2] + 56 * k]; };

/** 使う面積の広い色を残し、残りは最も近い色へ寄せる。 */
function reduce(count) {
  const list = [...count].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).map(([k]) => k), rgb = (k) => k.split(',').map(Number);
  const keep = list.slice(0, MAX_COLORS);
  return { keep, to: new Map(list.map((k) => [k, keep.indexOf(k) >= 0 ? k : keep.map((q) => [rgb(q).reduce((n, v, i) => n + (v - rgb(k)[i]) ** 2, 0), q]).sort((a, b) => a[0] - b[0])[0][1]])) };
}

export const toSource = (assetId, name, looks) => encodeLooks(assetId, name, looks.map((frames) => frames.map(peel)));

/** 画素の集まり（位置 → [r, g, b]）を、登録用のデータにする。 */
export function encodeLooks(assetId, name, peeled) {
  const count = new Map();
  for (const body of peeled.flat()) for (const c of body.values()) count.set(c.join(), (count.get(c.join()) ?? 0) + 1);
  const { keep, to } = reduce(count);
  const encode = (body) => {
    let out = '', last = '', n = 0;
    for (let i = 0; i <= SIZE * SIZE; i++) {
      const ch = i === SIZE * SIZE ? '' : body.has(i) ? String.fromCharCode(97 + keep.indexOf(to.get(body.get(i).join()))) : '.';
      if (ch === last) { n++; continue; }
      if (n) out += `${n}${last}`;
      last = ch; n = 1;
    }
    return out;
  };
  return { assetId, name, colors: keep.map((k) => hex(lift(k.split(',').map(Number)))), looks: peeled.map((frames) => frames.map(encode)) };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const root = fileURLToPath(new URL('../', import.meta.url)), from = process.argv[process.argv.indexOf('--from') + 1];
  const { entries } = JSON.parse(readFileSync(`${root}data-sources/gallery.json`, 'utf8'));
  const nfc = (s) => s.normalize('NFC').replaceAll(' ', '');
  const files = new Map(readdirSync(from, { recursive: true }).filter((f) => f.endsWith('.png')).map((f) => {
    const m = /([A-C]\d\d_\d\d)_.*?0?(0\d)(0\d)\.png$/.exec(nfc(f).split('/').at(-1));
    if (!m) throw new Error(`名前の形式が違います: ${f}`);
    return [`${m[1]}/${m[2]}/${m[3]}`, `${from}/${f}`];
  }));
  if (!existsSync(`${root}src/characters/gallery`)) mkdirSync(`${root}src/characters/gallery`);
  for (const e of entries) {
    // 抜けているコマは、立ちのコマで補う
    const looks = e.looks.map((look) => ['01', '02', '03'].map((f) => decodePng(readFileSync(files.get(`${e.file}/${look}/${f}`) ?? files.get(`${e.file}/${look}/01`)))));
    const id = e.characterId.replaceAll('-', '_');
    writeFileSync(`${root}src/characters/gallery/${e.characterId}.ts`, `// tools/import-dots.mjs が作者の原画から生成。直接編集しない。\nimport { dotPack } from '../dots.ts';\n\nexport const ${id} = dotPack(${JSON.stringify(toSource(e.assetId, e.name, looks), null, 2)});\n`);
  }
  console.log(`${entries.length}件を取り込みました`);
}
