import { Z, type Layer, type LayerPainter, type ShapeOptions } from '../../engine/layer.ts';
import type { Pose } from '../../engine/motion.ts';
import type { BuildContext } from '../../engine/pack.ts';
import { solveBiped, type BipedJoints, type Limb } from '../../engine/rig/biped.ts';
import type { Point } from '../../engine/types.ts';
import { drawFace } from '../shared-face.ts';

/** 東方Projectの二次創作で共有する、2頭身の体と衣装の部品。絵はすべてコードで新しく描いている。 */

const RAD = Math.PI / 180;
/** 裾の長い服でも足先が見えるように、飛行中の足を後ろへ伸ばす */
export const FLY_FEET = { fNx: [0, -9, 6, -10], fNy: [0, 0, 6, 1], fFx: [0, -11, 6, -10], fFy: [0, 3, 6, 2] } as const;
export const chestOf = (p: Pose): Point => solveBiped(p).chest;
export const headOf = (p: Pose): Point => solveBiped(p).head;

export type Body = BuildContext & {
  j: BipedJoints;
  hx: number; hy: number;
  c: Point; b: Point;
  /** 裾・リボンなど軽い布の遅れ */
  hem: Point;
  /** 髪の先の遅れ（根元から4節） */
  hair: Point[];
};

export function body(ctx: BuildContext): Body {
  const j = solveBiped(ctx.pose);
  return {
    ...ctx, j, hx: j.head.x, hy: j.head.y, c: j.chest, b: j.pelvis,
    hem: ctx.follow(chestOf, { segments: 2, lag: 1, gain: 0.7, damping: 0.8, sway: 1.4, cycles: 1, phase: 0.3 })[1]!,
    hair: ctx.follow(headOf, { segments: 4, lag: 1, gain: 0.7, damping: 0.85, sway: 1.1, cycles: 1 }),
  };
}

/** 根元から垂れる毛束。節ごとの遅れと風を足す。 */
export function lock(k: Body, x: number, y: number, dx: number, dy: number, wind = 0.25): Point[] {
  return [{ x, y }, ...k.hair.map((d, i) => ({ x: x + dx * (i + 1) + d.x - Math.max(0, k.pose.wind) * wind * (i + 1), y: y + dy * (i + 1) + d.y * 0.6 - Math.max(0, k.pose.wind) * wind * 0.4 * (i + 1) }))];
}

const layer = (name: string, z: number, draw: (p: LayerPainter) => void, outline = true): Layer => ({ name, z, kind: 'body', outline, draw });
export { layer };

export function legs(k: Body, sock: string, shoe: string, thigh = sock): Layer[] {
  const leg = (l: Limb, z: number, name: string) => layer(name, z, (p) => {
    const bias = z === Z.limbFar ? -0.35 : 0;
    p.capsule(l.root, l.mid, 2.8, 2.5, thigh, { bias });
    p.capsule(l.mid, { x: l.end.x, y: l.end.y - 1 }, 2.5, 2.3, sock, { bias });
    p.capsule({ x: l.end.x - 0.5, y: l.end.y }, { x: l.end.x + 3, y: l.end.y + 0.6 }, 2.8, 2.1, shoe, { bias });
  });
  return [leg(k.j.legF, Z.limbFar, 'leg-far'), leg(k.j.legN, Z.limbFar + 2, 'leg-near')];
}

export type Sleeve =
  /** 肩だけ膨らむ短い袖 */
  | { kind: 'puff'; mat: string; cuff?: string }
  /** 手首まである袖 */
  | { kind: 'long'; mat: string; cuff?: string }
  /** 肩から離れた、先の広い袖 */
  | { kind: 'detached'; mat: string; cuff: string };

export function arm(l: Limb, sleeve: Sleeve, far: boolean): Layer {
  const bias = far ? -0.22 : 0.03;
  return layer(far ? 'arm-far' : 'arm-near', far ? Z.limbFar + 6 : Z.limbNear, (p) => {
    const at = (t: number): Point => ({ x: l.mid.x + (l.end.x - l.mid.x) * t, y: l.mid.y + (l.end.y - l.mid.y) * t });
    if (sleeve.kind === 'puff') {
      p.capsule(l.root, l.mid, 2.3, 2.2, 'skin', { bias });
      p.capsule(l.mid, l.end, 2.2, 2, 'skin', { bias });
      p.capsule(l.root, { x: (l.root.x + l.mid.x) / 2, y: (l.root.y + l.mid.y) / 2 }, 3.5, 3.7, sleeve.mat, { bias });
      if (sleeve.cuff) p.markLine(l.mid.x - 3, l.mid.y - 1, l.mid.x + 3, l.mid.y - 1, sleeve.cuff);
    } else if (sleeve.kind === 'long') {
      p.capsule(l.root, l.mid, 3, 2.9, sleeve.mat, { bias });
      p.capsule(l.mid, at(0.85), 2.9, 2.8, sleeve.mat, { bias });
      if (sleeve.cuff) p.capsule(at(0.62), at(0.85), 2.9, 2.9, sleeve.cuff, { bias });
    } else {
      p.capsule(l.root, l.mid, 2.2, 2.1, 'skin', { bias });
      p.capsule({ x: (l.root.x + l.mid.x * 2) / 3, y: (l.root.y + l.mid.y * 2) / 3 }, at(0.9), 2.5, 4.1, sleeve.mat, { bias });
      p.capsule(at(0.86), at(1), 4, 4, sleeve.cuff, { bias });
      p.capsule(at(0.3), at(0.72), 3, 3.8, sleeve.mat, { bias });
    }
    p.ellipse(l.end.x + 0.5, l.end.y + 0.5, 2.4, 2.4, 'skin', { bias: 0.1 });
  });
}

export type SkirtOptions = { mat: string; trim: string; length?: number; width?: number; zigzag?: string };

/** 裾の広がったスカート。しゃがんでも地面へめり込まない。 */
export function skirt(p: LayerPainter, k: Body, o: SkirtOptions): void {
  const { b, c, hem, pose } = k;
  const width = o.width ?? 11, floor = k.j.root.y - 2;
  const y = Math.min(floor, b.y + (o.length ?? 6));
  const back = b.x - width + hem.x - Math.max(0, pose.wind) * 0.45, front = b.x + width - 1 + hem.x * 0.35;
  const shape = (grow: number): Point[] => [
    { x: c.x - 5, y: c.y + 7 }, { x: c.x + 5, y: c.y + 7 }, { x: b.x + 7 + grow * 0.5, y: b.y - 1 },
    { x: front + grow * 0.6, y: y - 1 + grow }, { x: front - 5, y: y + 0.6 + grow }, { x: b.x + hem.x * 0.5, y: y + 1 + grow },
    { x: b.x - 6 + hem.x * 0.7, y: y + 1 + grow }, { x: back - grow * 0.6, y: y - 0.5 + grow + hem.y * 0.3 }, { x: b.x - 8 - grow * 0.5, y: b.y - 1 },
  ];
  p.poly(shape(1.8), o.trim);
  p.poly(shape(0), o.mat);
  p.markLine(b.x + 3, b.y, b.x + 5 + hem.x * 0.4, y, `${o.mat}.d`);
  p.markLine(b.x - 4, b.y, b.x - 6 + hem.x * 0.7, y, `${o.mat}.d`);
  if (o.zigzag) for (let x = Math.round(back) + 1; x < front; x++) p.mark(x, y - 2 + (Math.abs(x - Math.round(back)) % 4 < 2 ? 0 : 1), o.zigzag);
}

/** 上半身。front を渡すと、前合わせ・前掛けの色を縦に入れる。 */
export function bodice(p: LayerPainter, k: Body, mat: string, front?: string): void {
  const { b, c } = k;
  p.poly([{ x: c.x - 5, y: c.y - 1 }, { x: c.x + 5, y: c.y - 1 }, { x: c.x + 6.5, y: c.y + 4 }, { x: b.x + 6, y: b.y - 3 }, { x: b.x - 6, y: b.y - 3 }, { x: c.x - 6.5, y: c.y + 4 }], mat);
  if (front) p.poly([{ x: c.x + 1, y: c.y }, { x: c.x + 5, y: c.y }, { x: b.x + 6, y: b.y - 3 }, { x: b.x + 1, y: b.y - 3 }], front);
}

/** 前掛け。正面より右へ寄せて、体の向きに合わせる。 */
export function apron(p: LayerPainter, k: Body, mat: string, length = 5): void {
  const { b, hem } = k, y = Math.min(k.j.root.y - 3, b.y + length);
  p.poly([{ x: b.x - 1, y: b.y - 5 }, { x: b.x + 6, y: b.y - 5 }, { x: b.x + 9 + hem.x * 0.3, y: y - 1 }, { x: b.x + 6, y: y + 1 }, { x: b.x + 1, y: y + 1 }, { x: b.x - 3 + hem.x * 0.4, y: y - 1 }], mat);
  p.markLine(b.x + 3, b.y - 2, b.x + 4 + hem.x * 0.3, y - 1, `${mat}.d`);
}

/** 蝶結び。trim を渡すと外側の縁に色を入れる。 */
export function bow(p: LayerPainter, x: number, y: number, w: number, h: number, mat: string, trim?: string, options: ShapeOptions = {}): void {
  const lobe = (s: 1 | -1) => {
    const pts = [{ x, y: y - 1.5 }, { x: x + s * w * 0.7, y: y - h }, { x: x + s * w, y: y - h * 0.55 }, { x: x + s * w * 0.92, y: y + h * 0.55 }, { x: x + s * w * 0.6, y: y + h * 0.7 }, { x, y: y + 1.5 }];
    p.poly(pts, mat, { ...options, bias: (options.bias ?? 0) + (s < 0 ? 0.08 : -0.08) });
    if (trim) { p.markLine(x + s * (w - 1.6), y - h * 0.6, x + s * (w - 1.9), y + h * 0.4, trim); p.markLine(x + s * w * 0.7, y - h + 1.4, x + s * (w - 1.6), y - h * 0.6, trim); }
  };
  lobe(-1); lobe(1);
  p.ellipse(x, y, Math.max(1.6, w * 0.2), Math.max(1.8, h * 0.36), mat, options);
}

export type HeadOptions = {
  hair: string;
  /** 前髪の下端。hx, hy からの相対座標を左から順に並べる */
  fringe: readonly (readonly [number, number])[];
  /** 横の毛束を、顔の手前にどこまで下ろすか */
  side?: number;
  /** 後ろ髪の広がり */
  volume?: number;
};

/** 髪・肌・前髪を1枚で描く。東向きの斜め前。 */
export function head(k: Body, o: HeadOptions): Layer[] {
  const { hx, hy } = k, side = o.side ?? 9, volume = o.volume ?? 0;
  return [
    layer('head', Z.head, (p) => {
      p.ellipse(hx - 1, hy - 0.5, 14.5 + volume, 13.8, o.hair);
      p.ellipse(hx + 3.5, hy + 3.8, 10.8, 9.6, 'skin', { bias: 0.3 });
      p.poly([{ x: hx - 11, y: hy + 1 }, { x: hx - 9, y: hy - 8 }, { x: hx + 2, y: hy - 12 }, { x: hx + 11, y: hy - 8 }, { x: hx + 14.5, y: hy },
        ...[...o.fringe].reverse().map(([x, y]) => ({ x: hx + x, y: hy + y })), { x: hx - 5, y: hy + side - 2 }, { x: hx - 7, y: hy + side + 1 }, { x: hx - 10, y: hy + side - 2 }], o.hair, { bias: 0.05 });
      p.markLine(hx - 8, hy - 7, hx - 2, hy - 10, `${o.hair}.h`);
      p.markLine(hx + 1, hy - 10, hx + 4, hy - 9, `${o.hair}.h`);
    }),
    layer('face', Z.face, (p) => drawFace(p, k.pose.face, hx, hy), false),
  ];
}

/** 持ち物の軸。angle は度、0が真上で正が前。 */
export function axis(origin: Point, angle: number): { up: Point; at: (d: number, side?: number) => Point } {
  const up = { x: Math.sin(angle * RAD), y: -Math.cos(angle * RAD) };
  return { up, at: (d, s = 0) => ({ x: origin.x + up.x * d - up.y * s, y: origin.y + up.y * d + up.x * s }) };
}

/** 柔らかい帽子（丸い布と、ひだの縁）。 */
export function mobCap(k: Body, mat: string, band: string): Layer[] {
  const { hx, hy } = k;
  return [layer('cap', Z.head + 2, (p) => {
    p.ellipse(hx - 1, hy - 9.5, 14.5, 9, mat);
    p.poly([{ x: hx - 15, y: hy - 8 }, { x: hx + 13, y: hy - 9 }, { x: hx + 13, y: hy - 6 }, { x: hx - 15, y: hy - 4 }], band);
    for (let i = 0; i < 8; i++) p.ellipse(hx - 14 + i * 4, hy - 3 - Math.sin((i / 7) * Math.PI) * 2, 2.7, 2.5, mat, { bias: i % 2 ? -0.1 : 0.15 });
  })];
}
