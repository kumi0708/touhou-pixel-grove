import { Z, type Layer, type LayerPainter } from '../../engine/layer.ts';
import type { Point } from '../../engine/types.ts';
import { grid, layer, type Body, type Legend } from './kit.ts';

/**
 * 3px角の立方体を積んで、東方の8人を組む部品。
 * 立体感は、厚みを描くのではなく、同じ色の明るい粒と暗い粒の置き分けで出す。
 * 粒の並びは、すべてこのリポジトリのために新しく組んでいる。
 */

/** 1粒の大きさ（px） */
export const G = 3;
/** 頭の縦の粒数と、上端から中心までの高さ */
const HEAD_ROWS = 11, HEAD_HALF = 17;
export const FINE_PROPORTIONS = { headTop: 19, neck: 52, ground: 80 };
export const topOf = (k: Body): number => k.hy - HEAD_HALF;

const mix = (hex: string, f: (v: number, i: number) => number): string =>
  `#${[1, 3, 5].map((at, i) => Math.max(0, Math.min(255, Math.round(f(parseInt(hex.slice(at, at + 2), 16), i)))).toString(16).padStart(2, '0')).join('')}`;

/** 1つの色から、影・基本・光の3つの材質を作る。5色を分け合うので、色数が増えない。 */
export function family(name: string, hex: string, light = 0.2, shade = 0.84): Record<string, string[]> {
  const dark = (k: number) => mix(hex, (v, i) => v * (i === 2 ? k + (1 - k) * 0.3 : k)), lit = (k: number) => mix(hex, (v) => v + (255 - v) * k);
  const c = [dark(shade * shade), dark(shade), hex, lit(light), lit(light * 2)] as const;
  return { [`${name}D`]: [c[0], c[0], c[1], c[2], c[2]], [name]: [c[1], c[1], c[2], c[3], c[3]], [`${name}L`]: [c[2], c[2], c[3], c[4], c[4]] };
}

/** 文字の並びで細かい粒を積む。(x, y) は上端の中央。 */
export const fine = (p: LayerPainter, rows: readonly string[], legend: Legend, x: number, y: number): void => grid(p, rows, legend, x, y, G);

/** 垂れる髪や布。下の行ほど遅れて揺れ、隣の行とは2pxまでしかずれない。 */
export function tress(p: LayerPainter, rows: readonly string[], legend: Legend, x: number, y: number, lag: readonly Point[]): void {
  let shift = 0;
  rows.forEach((row, i) => {
    const want = i === 0 ? 0 : lag[Math.min(lag.length - 1, Math.floor(i / 2))]!.x;
    shift = Math.max(shift - 2, Math.min(shift + 2, want));
    fine(p, [row], legend, x + shift, y + i * G);
  });
}

/** 服。しゃがむと裾が詰まり、地面より下へは出ない。 */
export function gown(k: Body, rows: readonly string[], legend: Legend): Layer {
  const { c, b, hem, root } = k, last = rows.length - 1;
  return layer('dress', Z.torso, (p) => {
    for (let i = last; i >= 0; i--) {
      const x = c.x + (b.x - c.x) * Math.min(1, i / 3) + Math.max(-4, Math.min(4, hem.x)) * Math.max(0, (i - 3) / (last - 3)) * 0.8;
      fine(p, [rows[i]!], legend, x, Math.min(c.y + i * G, root.y - 7 - (last - i) * 2));
    }
  });
}

/** 骨に沿って、離れない間隔で粒を並べる。 */
export function chain(points: readonly Point[]): Point[] {
  const out = [points[0]!];
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1]!, b = points[i]!, n = Math.ceil(Math.max(Math.abs(b.x - a.x), Math.abs(b.y - a.y)) / G);
    for (let s = 1; s <= n; s++) out.push({ x: a.x + ((b.x - a.x) * s) / n, y: a.y + ((b.y - a.y) * s) / n });
  }
  return out;
}

/** 頭のうち、上から数えて髪だけの段 */
const HAIR_ROWS = 5;
/** 進む向きへ、顔の粒を1つずらす。 */
const turned = (row: string): string => row.slice(0, 2) + row[1]! + row.slice(2, -3) + row.slice(-2);

/** 頭と、首と、顔。 */
export function fineHead(k: Body, rows: readonly string[], legend: Legend): Layer[] {
  if (rows.length !== HEAD_ROWS) throw new Error(`頭は${HEAD_ROWS}行です`);
  const shown = k.turn ? rows.map((r, i) => (i >= HAIR_ROWS ? turned(r) : r)) : rows;
  return [
    layer('neck', Z.torso - 1, (p) => fine(p, ['sss', 'sss'], legend, (k.hx + k.c.x) / 2, (topOf(k) + HEAD_ROWS * G + k.c.y) / 2 - G)),
    layer('head', Z.head, (p) => fine(p, shown, legend, k.hx, topOf(k))),
    layer('face', Z.face, (p) => fineFace(p, k)),
  ];
}

/** 目は横2粒・縦3粒。左上に光、下ほど明るい。 */
const EYE = ['KKKKKK', 'KWWddK', 'dWWddd', 'dWWddd', 'dddddd', 'mmmmmm', 'mmmmmm', 'mllllm', 'mllllm'];
const MARKS: Record<string, readonly string[]> = {
  happy: ['..KKKK..', '.KK..KK.', 'KK....KK'],
  blink: ['KK....KK', '.KKKKKK.'],
  hurt: ['KK.....', '.KKK...', '...KKK.', '.....KK', '...KKK.', '.KKK...', 'KK.....'],
  brow: ['KKK.....', '.KKKKKK.', '....KKKK'],
};
const INK: Legend = { K: 'line', W: 'white', d: 'eye.d', m: 'eye.m', l: 'eye.l' };

function fineFace(p: LayerPainter, k: Body): void {
  const cx = Math.round(k.hx) + k.turn * G, y = Math.round(topOf(k)) + 6 * G, { face } = k.pose;
  const stamp = (rows: readonly string[], x: number, top: number, flip = false) => rows.forEach((row, v) => {
    for (let i = 0; i < row.length; i++) { const ink = INK[row[flip ? row.length - 1 - i : i]!]; if (ink) p.px(x + i, top + v, ink); }
  });
  for (const side of [-1, 1] as const) {
    const x = cx + side * 9 - 3;
    if (face === 'happy') stamp(MARKS.happy!, x - 1, y + 4);
    else if (face === 'blink') stamp(MARKS.blink!, x - 1, y + 5);
    else if (face === 'hurt') stamp(MARKS.hurt!, x, y + 1, side > 0);
    else {
      if (face === 'surprise') for (let v = -1; v <= EYE.length; v++) for (let u = -1; u < 7; u++) p.px(x + u, y + v, 'white');
      stamp(face === 'focus' ? EYE.slice(1) : EYE, x, face === 'focus' ? y + 1 : y, p.mirrored);
      if (face === 'focus') stamp(MARKS.brow!, x - 1, y - 1, side > 0);
    }
    for (let v = 0; v < 2; v++) for (let u = 0; u < 4; u++) p.px(cx + side * 13 - 2 + u, y + 9 + v, 'blush');
  }
  const mouth = (rows: number, w: number, top = 9) => { for (let v = 0; v < rows; v++) for (let u = 0; u < w; u++) p.px(cx - w / 2 + u, y + top + v, 'mouth'); };
  if (face === 'happy') { mouth(1, 6); mouth(2, 4, 10); }
  else if (face === 'talk') mouth(4, 4);
  else if (face === 'surprise') mouth(3, 2, 10);
  else mouth(1, 2, 10);
}

/** 胴が細いぶん、腕を内側へ寄せる。肩より上げた手は、顔にかからないように push だけ外へ逃がす。 */
export const fit = (k: Body, q: Point, side: -1 | 1, push = 8): Point =>
  ({ x: q.x + side * (Math.max(0, Math.min(1, (k.c.y + 5 - q.y) / 8)) * push - 3), y: q.y });

/** 肩から手先までの骨。 */
export const armPath = (k: Body, side: -1 | 1, push?: number): Point[] =>
  chain((side < 0 ? k.armN : k.armF).map((q, i) => (i === 0 ? { x: q.x - side * 3, y: q.y } : fit(k, q, side, push))));

/** ふくらんだ袖と、細い腕。mats は肩から順の粒で、足りない先は最後の粒を続ける。 */
export function slimArms(k: Body, mats: string, puff: readonly string[], legend: Legend): Layer[] {
  return ([1, -1] as const).map((side) => layer(side > 0 ? 'arm-far' : 'arm-near', Z.limbNear - (side > 0 ? 2 : 0), (p) => {
    const at = armPath(k, side, 5);
    at.forEach((q, i) => fine(p, [mats[Math.min(i, mats.length - 1)]!], legend, q.x, q.y - 1));
    fine(p, puff, legend, at[0]!.x + side, at[0]!.y - 2);
  }));
}

/** 左右の足。rows は上が靴下、下が靴。 */
export const shoes = (k: Body, rows: readonly string[], legend: Legend): Layer => layer('legs', Z.limbFar, (p) => {
  for (const [at, s] of [[k.footF, 1], [k.footN, -1]] as const) fine(p, rows, legend, at.x + s, at.y - 3);
});

/** 左右に開く翼。art は右の翼で、左端の列が付け根。外側の列ほど大きく羽ばたく。 */
export function fineWings(k: Body, art: readonly string[], legend: Legend, inner: number, rise: number, beat = 1.6): Layer {
  const lift = Math.max(-3, Math.min(3, k.pose.flap * beat + k.hem.y * 0.2));
  return layer('wings', Z.accessoryBack, (p) => {
    for (const side of [-1, 1] as const) for (let i = 0; i < art[0]!.length; i++) {
      const x = k.c.x + side * (inner + i * G), y = k.c.y - rise + lift * (i + 1) * 0.3;
      art.forEach((row, r) => { if (row[i] !== '.') fine(p, [row[i]!], legend, x, y + r * G); });
    }
  });
}
