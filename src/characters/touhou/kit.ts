import { type Layer, type LayerPainter } from '../../engine/layer.ts';
import type { Clip, Pose } from '../../engine/motion.ts';
import { derive } from '../../engine/clips/derive.ts';
import { HELD_CLIPS } from '../../engine/clips/held.ts';
import type { BuildContext, CharacterPack } from '../../engine/pack.ts';
import { bipedContacts, CHIBI, solveBiped, type BipedProportions } from '../../engine/rig/biped.ts';
import type { Point } from '../../engine/types.ts';

/**
 * 東方Projectの二次創作で共有する、骨格・動作・持ち物の土台。
 * 頭・服・腕・翼を粒で積む部品は fine.ts にある。
 */

/** 腕の1節の長さ（px） */
const SEGMENT = 4;
const RAD = Math.PI / 180;
/** 頭の上端から中心まで */
const HEAD_HALF = 16;
const BODY: BipedProportions = { ...CHIBI, legLength: 8, torsoLength: 20, headRadiusY: HEAD_HALF - 1, hipSpread: 4 };
export { bipedContacts as contacts };
export const DIRECTIONS: CharacterPack['directions'] = { east: 'native', west: 'mirror', front: 'unsupported', back: 'unsupported' };

/** 基本色1つから、立方体の5つの面の色を作る。順に 輪郭・影・基本・明・角の光。 */
function tones(hex: string, light: number, shade = 0.8): string[] {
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
export function lowered<T extends Record<string, Clip>>(clips: T, max: number): T {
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
function step(angle: number, size = SEGMENT): Point {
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
  const armF = reach({ x: j.chest.x + 12, y: j.chest.y + 3 }, pose.aF + 6, pose.bF, hold ? SEGMENT : 0);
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

export type Legend = Readonly<Record<string, string>>;

/** 文字の並びで粒を積む。(x, y) は上端の中央。size は1粒の大きさ、`.` は空き。 */
export function grid(p: LayerPainter, rows: readonly string[], legend: Legend, x: number, y: number, size: number): void {
  const w = rows[0]!.length, x0 = Math.round(x - (w * size) / 2), y0 = Math.round(y);
  rows.forEach((row, r) => {
    if (row.length !== w) throw new Error(`粒の並び: ${r}行目の幅が不揃いです (${row})`);
    for (let i = 0; i < w; i++) {
      const ch = row[i]!;
      if (ch === '.') continue;
      const mat = legend[ch];
      if (!mat) throw new Error(`粒の並び: 凡例にない文字 ${ch}`);
      p.block(x0 + i * size, y0 + r * size, size, mat);
    }
  });
}

/** 持ち物の軸。angle は度、0が真上で正が前。at(n) は手から n 粒目の中心。 */
export function shaft(origin: Point, angle: number, size: number): (n: number) => Point {
  const d = step(180 - angle, size);
  return (n): Point => ({ x: origin.x + d.x * n, y: origin.y + d.y * n });
}
