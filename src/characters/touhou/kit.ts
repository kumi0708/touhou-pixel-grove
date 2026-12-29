import { Z, type Layer, type LayerPainter } from '../../engine/layer.ts';
import type { Clip, Pose } from '../../engine/motion.ts';
import { derive } from '../../engine/clips/derive.ts';
import { HELD_CLIPS } from '../../engine/clips/held.ts';
import type { BuildContext, CharacterPack } from '../../engine/pack.ts';
import { bipedContacts, CHIBI, solveBiped, type BipedProportions } from '../../engine/rig/biped.ts';
import type { Point } from '../../engine/types.ts';

/**
 * 東方Projectの二次創作で共有する、立方体を積んだ人形の部品。
 * 1粒は4px。頭は縦8粒、体は縦7粒の正面向きで、部品ごとに1px単位で動かす。
 * 粒の並びは、すべてこのリポジトリのために新しく組んでいる。
 */

/** 1粒の大きさ（px） */
export const B = 4;
const RAD = Math.PI / 180;
/** 頭の上端から中心まで */
const HEAD_HALF = 16;
const BODY: BipedProportions = { ...CHIBI, legLength: 8, torsoLength: 20, headRadiusY: HEAD_HALF - 1, hipSpread: 4 };
export const PROPORTIONS = { headTop: 20, neck: 52, ground: 80 };
export { bipedContacts as contacts };
export const DIRECTIONS: CharacterPack['directions'] = { east: 'native', west: 'mirror', front: 'unsupported', back: 'unsupported' };

/** 基本色1つから、立方体の5つの面の色を作る。順に 輪郭・影・基本・明・角の光。 */
export function tones(hex: string, light = 0.24, shade = 0.8): string[] {
  const rgb = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const make = (f: (v: number, i: number) => number) => `#${rgb.map((v, i) => Math.max(0, Math.min(255, Math.round(f(v, i)))).toString(16).padStart(2, '0')).join('')}`;
  // 影は青みを残して暗くする
  const dark = (k: number) => make((v, i) => v * (i === 2 ? k + (1 - k) * 0.28 : k));
  return [dark(shade * 0.8), dark(shade), make((v) => v), make((v) => v + (255 - v) * light), make((v) => v + (255 - v) * light * 1.9)];
}

/** 小物の色。角の光を省いて、色数を抑える。 */
export function small(hex: string): string[] {
  const [o, d, m, l] = tones(hex, 0.3) as [string, string, string, string];
  return [o, d, m, l, l];
}
export const SKIN = tones('#fbdcc0', 0.3, 0.9);

/** 飛ぶときは、足先を少し後ろへ流す */
export const FLY_FEET = { fNx: [0, -3, 6, -4], fNy: [0, 0, 6, 1], fFx: [0, -5, 6, -4], fFy: [0, 2, 6, 1] } as const;

/** 長い物を持つ動作。正面向きでは、持ち物が顔にかからないように外側で構える。 */
export const HOLDING: typeof HELD_CLIPS = {
  ...HELD_CLIPS,
  jump: derive(HELD_CLIPS.jump, { tracks: { prop: [0, 3, 2, 12, 5, 18, 8, 10, 9, 10, 11, 3] } }),
  attack: derive(HELD_CLIPS.attack, {
    tracks: { aF: [0, 46, 2, 110, 3, 138, 4, 96, 5, 70, 8, 62, 11, 46], bF: [0, 36, 3, 20, 5, 6, 8, 14, 11, 36], prop: [0, 3, 2, 8, 3, 2, 4, 50, 5, 84, 7, 88, 9, 40, 11, 3], extra: HELD_CLIPS.attack.tracks.extra!, x: [0, 0, 3, -3, 4, -2, 5, -1, 8, -1, 11, 0] },
  }),
  cast: derive(HELD_CLIPS.cast, { tracks: { prop: [0, 3, 4, 6, 10, 8, 11, 16, 14, 10, 17, 3] } }),
  hurt: derive(HELD_CLIPS.hurt, { tracks: { prop: [0, 14, 1, 22, 3, 10, 5, 3] } }),
};

/** 跳ねる高さを抑えたクリップ。帽子やリボンが絵の外へ出ないようにする。 */
export function lowered<T extends Record<string, Clip>>(clips: T, max = 9): T {
  const out: Record<string, Clip> = {};
  for (const [id, clip] of Object.entries(clips)) {
    const y = clip.tracks.y, top = y ? Math.max(...y.filter((_, i) => i % 2 === 1).map((v) => -v)) : 0;
    out[id] = y && top > max ? derive(clip, { tracks: { y: y.map((v, i) => (i % 2 ? (v * max) / top : v)) } }) : clip;
  }
  return out as T;
}

export type Body = BuildContext & {
  hx: number; hy: number;
  /** 首の下端の中央 */
  c: Point;
  /** 腰の中央 */
  b: Point;
  root: Point;
  footN: Point; footF: Point;
  armN: Point[]; armF: Point[];
  handN: Point; handF: Point;
  /** 進行方向へ顔を向けるとき1 */
  turn: 0 | 1;
  hem: Point;
  hair: Point[];
};

const chestOf = (p: Pose): Point => solveBiped(p, BODY).chest;
const headOf = (p: Pose): Point => solveBiped(p, BODY).head;

/** 角度の向きへ、粒が重ならずに隣り合う1歩ぶん。真下が0度、前が90度。 */
export function step(angle: number, size = B): Point {
  const x = Math.sin(angle * RAD), y = Math.cos(angle * RAD), k = size / Math.max(Math.abs(x), Math.abs(y));
  return { x: x * k, y: y * k };
}
const add = (a: Point, b: Point, k = 1): Point => ({ x: a.x + b.x * k, y: a.y + b.y * k });

const TURNING = new Set(['walk', 'run', 'fly', 'attack', 'cast', 'hurt']);

export function body(ctx: BuildContext, hold = false): Body {
  const { pose, clip, frame } = ctx, j = solveBiped(pose, BODY);
  const reach = (root: Point, a: number, b: number, outward = 0): Point[] => {
    const elbow = add(root, step(a)), wrist = add(elbow, step(a + b));
    return outward ? [root, elbow, wrist, { x: wrist.x + outward, y: wrist.y }] : [root, elbow, wrist];
  };
  // 手前の腕は体の左に付く。下ろしたときに外へ開くよう、角度をずらす
  const armN = reach({ x: j.chest.x - 12, y: j.chest.y + 3 }, pose.aN - 34, pose.bN);
  const armF = reach({ x: j.chest.x + 12, y: j.chest.y + 3 }, pose.aF + 6, pose.bF, hold ? B : 0);
  const moving = clip.loop || (frame > 0 && frame < clip.frames - 2);
  return {
    ...ctx, hx: j.head.x, hy: j.head.y, c: j.chest, b: j.pelvis, root: j.root,
    footN: j.legN.end, footF: j.legF.end, armN, armF, handN: armN.at(-1)!, handF: armF.at(-1)!,
    turn: TURNING.has(clip.id) && moving ? 1 : 0,
    hem: ctx.follow(chestOf, { segments: 2, lag: 1, gain: 0.7, damping: 0.8, sway: 1, cycles: 1, phase: 0.3 })[1]!,
    hair: ctx.follow(headOf, { segments: 4, lag: 1, gain: 0.6, damping: 0.85, sway: 0.9, cycles: 1 }),
  };
}

export const layer = (name: string, z: number, draw: (p: LayerPainter) => void): Layer => ({ name, z, kind: 'body', outline: false, draw });

/** レイヤーの粒に奥行きを付ける。after は、できた形に影を落とす処理。 */
export const deep = (base: Layer, depth: number, after?: (p: LayerPainter) => void): Layer => ({
  ...base, draw: (p) => { p.solid(depth, () => base.draw(p)); after?.(p); },
});

export type Legend = Readonly<Record<string, string>>;

/** 粒を1つ、中心の座標で置く。 */
export const cube = (p: LayerPainter, at: Point, mat: string, shade = false): void => p.block(at.x - B / 2, at.y - B / 2, B, mat, shade);

/** 文字の並びで粒を積む。(x, y) は上端の中央。`.` は空き。右端と下端の粒は回り込んだ面として暗くする。 */
export function grid(p: LayerPainter, rows: readonly string[], legend: Legend, x: number, y: number, round = true): void {
  const w = rows[0]!.length, x0 = Math.round(x - (w * B) / 2), y0 = Math.round(y);
  const has = (r: number, i: number) => { const ch = rows[r]?.[i]; return ch !== undefined && ch !== '.'; };
  rows.forEach((row, r) => {
    if (row.length !== w) throw new Error(`粒の並び: ${r}行目の幅が不揃いです (${row})`);
    for (let i = 0; i < w; i++) {
      const ch = row[i]!;
      if (ch === '.') continue;
      const mat = legend[ch];
      if (!mat) throw new Error(`粒の並び: 凡例にない文字 ${ch}`);
      p.block(x0 + i * B, y0 + r * B, B, mat, round && (!has(r + 1, i) || !has(r, p.mirrored ? i - 1 : i + 1)));
    }
  });
}

/** 根元から、粒を1列につなげる。offsets は節ごとの遅れ。置いた位置を返す。 */
export function strand(p: LayerPainter, at: Point, mats: readonly string[], offsets: readonly Point[] = []): Point[] {
  let prev = at;
  return mats.map((mat, i) => {
    const o = offsets[Math.min(i, offsets.length - 1)] ?? { x: 0, y: 0 };
    // 隣の粒から離れすぎないように、ずれを1粒の幅までに抑える
    const x = i === 0 ? at.x : Math.max(prev.x - 3, Math.min(prev.x + 3, at.x + o.x));
    prev = { x, y: at.y + B * i };
    cube(p, prev, mat);
    return prev;
  });
}

/** 横顔へ向くとき、顔の窓を1粒ぶん前へずらす。 */
const turned = (row: string): string => row[0]! + row[1]! + row.slice(1, -2) + row.at(-1)!;

/** 進行方向へ向くときの、頭の粒の並び。 */
export const facing = (k: Body, rows: readonly string[]): readonly string[] => (k.turn ? rows.map((r, i) => (i >= 3 ? turned(r) : r)) : rows);

/** 頭。rows は縦8粒で、4行目から下が顔。 */
export function head(k: Body, rows: readonly string[], legend: Legend, z: number = Z.head): Layer[] {
  const { hx, hy } = k;
  return [
    // 頭と胴がどう動いても、あいだに隙間を作らない首
    layer('neck', Z.torso - 1, (p) => { for (const x of [-4, 0, 4]) for (const y of [hy + HEAD_HALF - 1, k.c.y + 1]) cube(p, { x: (hx + k.c.x) / 2 + x, y }, 'skin', true); }),
    layer('head', z, (p) => grid(p, facing(k, rows), legend, hx, hy - HEAD_HALF)),
    layer('face', Z.face, (p) => drawFace(p, k)),
  ];
}

const LINES: Record<string, readonly string[]> = {
  happy: ['..KK..', '.KKKK.', 'KK..KK', 'K....K'],
  blink: ['K....K', 'KKKKKK'],
  hurt: ['KK...', '.KKK.', '...KK', '.KKK.', 'KK...'],
};

/** 縦2粒の目。口は、話す・笑う・驚くときだけ付ける。 */
function drawFace(p: LayerPainter, k: Body): void {
  const { hx, hy, pose: { face } } = k, cx = hx + k.turn * B, y = hy - HEAD_HALF + 4 * B;
  const stamp = (rows: readonly string[], x: number, top: number, flip = false) => rows.forEach((row, v) => {
    for (let i = 0; i < row.length; i++) if (row[flip ? row.length - 1 - i : i] === 'K') p.px(x + i, top + v, 'line');
  });
  for (const side of [-1, 1] as const) {
    const x = cx + side * 8 - 2;
    if (face === 'happy') stamp(LINES.happy!, x - 1, y + 2);
    else if (face === 'blink') stamp(LINES.blink!, x - 1, y + 5);
    else if (face === 'hurt') stamp(LINES.hurt!, x, y + 1, side > 0);
    else {
      const wide = face === 'surprise', low = face === 'focus' ? 2 : 0;
      if (wide) for (let v = -1; v < 9; v++) for (let u = -1; u < 5; u++) p.px(x + u, y + v, 'white');
      for (let v = low; v < 8; v++) for (let u = 0; u < B; u++) p.px(x + u, y + v, v < 4 ? 'eye.d' : v < 7 ? 'eye.m' : 'eye.l');
      const glint = p.mirrored ? 2 : 0;
      for (let v = 0; v < 2; v++) for (let u = 0; u < 2; u++) p.px(x + glint + u, y + low + v, 'white');
      if (low) for (let u = -1; u < 5; u++) p.px(x + u, y + 1 + (side < 0 ? (u > 2 ? 1 : 0) : u < 1 ? 1 : 0), 'line');
    }
    for (let v = 0; v < 2; v++) for (let u = 0; u < B; u++) p.px(cx + side * 12 - 2 + u, y + 9 + v, 'blush');
  }
  const mouth = (rows: number, w: number) => { for (let v = 0; v < rows; v++) for (let u = 0; u < w; u++) p.px(cx - w / 2 + u, y + 9 + v, 'mouth'); };
  if (face === 'happy') mouth(2, 4);
  if (face === 'talk') mouth(4, 4);
  if (face === 'surprise') mouth(3, 2);
}

/** 足。横2粒の靴と、裾からのぞく脚。 */
export function legs(k: Body, shoe: string, sock: string): Layer[] {
  const leg = (f: Point, name: string, side: -1 | 1) => layer(name, Z.limbFar, (p) => {
    for (const x of [f.x, f.x + side * B]) { cube(p, { x, y: f.y - 3 }, sock, true); cube(p, { x, y: f.y + 1 }, shoe, side > 0); }
  });
  return [leg(k.footF, 'leg-far', 1), leg(k.footN, 'leg-near', -1)];
}

/** 服。上の2行が胴、残りが裾。しゃがむと裾が詰まり、地面より下へは出ない。 */
export function dress(k: Body, rows: readonly string[], legend: Legend): Layer {
  const { c, b, hem, root } = k, last = rows.length - 1;
  return layer('dress', Z.torso, (p) => {
    for (let i = last; i >= 0; i--) {
      const t = Math.max(0, i - 1) / Math.max(1, last - 1);
      const y = Math.min(c.y + i * B, root.y - 6 - (last - i) * 2);
      const x = c.x + (b.x - c.x) * Math.min(1, i / 2) + Math.max(-B, Math.min(B, hem.x)) * t * 0.8;
      grid(p, [rows[i]!], legend, x, y, i === last);
    }
  });
}

/** 腕。肩から手先まで、mats の順に粒を並べる。 */
export function arms(k: Body, mats: readonly string[]): Layer[] {
  const one = (pts: readonly Point[], name: string, z: number) => layer(name, z, (p) => pts.forEach((at, i) => cube(p, at, mats[Math.min(i, mats.length - 1)]!)));
  return [one(k.armF, 'arm-far', Z.limbNear - 2), one(k.armN, 'arm-near', Z.limbNear)];
}

/** 持ち物の軸。angle は度、0が真上で正が前。at(n) は手から n 粒目の中心。 */
export function shaft(origin: Point, angle: number): (n: number, side?: number) => Point {
  const d = step(180 - angle), s = { x: Math.cos(angle * RAD) * B, y: Math.sin(angle * RAD) * B };
  return (n, side = 0): Point => ({ x: origin.x + d.x * n + s.x * side, y: origin.y + d.y * n + s.y * side });
}

/** 翼の1列。top は付け根からの上端の高さ（粒）、mats は上から順の粒。 */
export type WingColumn = readonly [top: number, ...mats: string[]];

/** 左右に開く翼。外側の列ほど大きく上下させて羽ばたく。 */
export function wings(k: Body, columns: readonly WingColumn[], beat = 1.6, inner = 10, base = 6): Layer {
  const lift = k.pose.flap * beat + k.hem.y * 0.2;
  return layer('wings', Z.accessoryBack, (p) => {
    for (const side of [-1, 1] as const) columns.forEach(([top, ...mats], i) => {
      const x = k.c.x + side * (inner + i * B), y = k.c.y + base - top * B + Math.max(-3, Math.min(3, lift)) * (i + 1) * 0.5;
      mats.forEach((m, r) => { if (m) cube(p, { x, y: y + r * B }, m, r === mats.length - 1); });
    });
  });
}

/** 丸い布の帽子。頭の上3行を覆う。 */
export function mobCap(k: Body, rows: readonly string[], legend: Legend): Layer {
  return layer('cap', Z.head + 2, (p) => grid(p, rows, legend, k.hx, k.hy - HEAD_HALF - B));
}
export const headTop = (k: Body): number => k.hy - HEAD_HALF;
