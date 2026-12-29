import { PixelBuffer } from './pixel-buffer.ts';
import type { Palette, Material } from './palette.ts';
import { CELL, type Point, type Tone } from './types.ts';

/** 文字グリッドで描いた部品。`.` は透明、他の文字は legend で色名へ対応させる。 */
export type PixelPart = {
  rows: readonly string[];
  legend: Readonly<Record<string, string>>;
  /** 部品内の基準点（配置時に指定座標へ重なる画素） */
  anchor: Point;
};

export type ShapeOptions = {
  /** 明るさの補正。正で明るく、負で暗くなる */
  bias?: number;
  /** 指定した濃淡だけで塗る */
  flat?: Tone;
  /** 下端に近い部分を一段暗くする */
  under?: number;
};

type CompiledPart = { width: number; height: number; data: Uint8Array; ax: number; ay: number };

const LIGHT_X = -0.58;
const LIGHT_Y = -0.81;

/**
 * 1レイヤー分の描画面。レイヤーごとに自動輪郭を付けてから合成するため、
 * 手前の部品と奥の部品の境界（オクルージョン）が必ず線として残る。
 *
 * 座標は東向きのローカル空間で受け取り、mirror時は書き込みだけを反転する。
 * 光源は反転後も左上に固定する。
 */
export class LayerPainter {
  readonly buffer = new PixelBuffer(CELL, CELL);
  private palette!: Palette;
  private mirror = false;
  /** solid の中で置かれた立方体 */
  private queue: [x: number, y: number, size: number, material: string, shade: boolean][] | null = null;
  private readonly compiled = new WeakMap<PixelPart, Map<Palette, CompiledPart>>();
  /** 1フレームで描いた図形の数（デバッグ表示用） */
  shapeCount = 0;

  begin(palette: Palette, mirror: boolean): void {
    this.palette = palette;
    this.mirror = mirror;
    this.buffer.clear();
  }

  get mirrored(): boolean {
    return this.mirror;
  }

  private plot(x: number, y: number, index: number): void {
    this.buffer.set(this.mirror ? CELL - 1 - x : x, y, index);
  }

  private tone(mat: Material, nx: number, ny: number, options: ShapeOptions): number {
    if (options.flat) return mat[options.flat];
    const lx = this.mirror ? -LIGHT_X : LIGHT_X;
    const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const v = (nx * lx + ny * LIGHT_Y) * 0.78 + nz * 0.42 + (options.bias ?? 0);
    if (v > 0.86) return mat.h;
    if (v > 0.52) return mat.l;
    if (v > 0.02) return mat.m;
    return mat.d;
  }

  px(x: number, y: number, ref: string): void {
    this.plot(Math.round(x), Math.round(y), this.palette.index(ref));
  }

  ellipse(cx: number, cy: number, rx: number, ry: number, material: string, options: ShapeOptions = {}): void {
    this.shapeCount++;
    const mat = this.palette.material(material);
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x + 0.5 - cx) / rx;
        const ny = (y + 0.5 - cy) / ry;
        if (nx * nx + ny * ny > 1) continue;
        this.plot(x, y, this.tone(mat, nx, ny, options));
      }
    }
  }

  /** 角丸の箱。機械的な部品に使う。 */
  box(x0: number, y0: number, w: number, h: number, radius: number, material: string, options: ShapeOptions = {}): void {
    this.shapeCount++;
    const mat = this.palette.material(material);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const ex = Math.max(radius - (x + 0.5), x + 0.5 - (w - radius), 0);
        const ey = Math.max(radius - (y + 0.5), y + 0.5 - (h - radius), 0);
        if (ex * ex + ey * ey > radius * radius) continue;
        const nx = ((x + 0.5) / w) * 2 - 1;
        const ny = ((y + 0.5) / h) * 2 - 1;
        // 箱は面が平らなので、端に近づくほど急に傾く法線にする
        this.plot(x0 + x, y0 + y, this.tone(mat, nx ** 5 * 0.9, ny ** 5 * 0.9, options));
      }
    }
  }

  /**
   * draw の中で置いた立方体に、奥行きを付ける。奥は右上へ depth 画素ずれ、上面と側面が見える。
   * 隣の立方体に隠れる面を残さないよう、奥の面をすべて描いてから、手前の面を描く。
   */
  solid(depth: number, draw: () => void): void {
    const queue: typeof this.queue = this.queue = [];
    draw();
    this.queue = null;
    for (const [x, y, size, material] of queue!) {
      const mat = this.palette.material(material), x0 = Math.round(x), y0 = Math.round(y);
      // 反転すると側面が光源の側へ回るので、影にしない
      const side = this.mirror ? mat.l : mat.d, seam = this.mirror ? mat.m : mat.o;
      for (let k = depth; k > 0; k--) {
        for (let i = 0; i < size; i++) {
          this.plot(x0 + size - 1 + k, y0 - k + i, i === size - 1 ? seam : side);
          if (i < size - 1 || k === depth) this.plot(x0 + i + k, y0 - k, i === size - 1 ? mat.m : mat.h);
        }
      }
    }
    for (const args of queue!) this.block(...args);
  }

  /** このレイヤーに描いた範囲を一段暗くする。落ちる影や、回り込む面に使う。 */
  shade(x: number, y: number, w: number, h: number): void {
    const x0 = Math.round(x), y0 = Math.round(y);
    for (let v = y0; v < y0 + h; v++) for (let u = x0; u < x0 + w; u++) {
      const index = this.buffer.get(this.mirror ? CELL - 1 - u : u, v);
      if (index) this.plot(u, v, this.palette.darkerOf(index));
    }
  }

  /**
   * 角を落とした立方体を1つ置く。(x, y) は左上の画素。
   * 上と左の辺を明るく、下と右の辺を暗くして、反転しても光源を左上に保つ。
   * shade を立てると、回り込んだ面として明るい辺を付けない。
   */
  block(x: number, y: number, size: number, material: string, shade = false): void {
    if (this.queue) { this.queue.push([x, y, size, material, shade]); return; }
    this.shapeCount++;
    const mat = this.palette.material(material), x0 = Math.round(x), y0 = Math.round(y), end = size - 1;
    const lit = shade ? mat.m : mat.l, face = mat.m, dark = mat.d;
    for (let v = 0; v < size; v++) {
      for (let i = 0; i < size; i++) {
        const u = this.mirror ? end - i : i;
        const tone = u === 0 && v === 0 ? mat.h : u === end || v === end ? (u === 0 || v === 0 ? face : dark) : u === 0 || v === 0 ? lit : face;
        this.plot(x0 + i, y0 + v, shade && tone === mat.h ? lit : tone);
      }
    }
  }

  /** 多角形。横断面を円柱とみなして陰影を付ける（布・髪向き）。 */
  poly(points: readonly Point[], material: string, options: ShapeOptions = {}): void {
    this.shapeCount++;
    const mat = this.palette.material(material);
    let top = Infinity, bottom = -Infinity;
    for (const p of points) {
      top = Math.min(top, p.y);
      bottom = Math.max(bottom, p.y);
    }
    const height = Math.max(1, bottom - top);
    for (let y = Math.floor(top); y < Math.ceil(bottom); y++) {
      const cy = y + 0.5;
      const cuts: number[] = [];
      for (let i = 0; i < points.length; i++) {
        const a = points[i]!;
        const b = points[(i + 1) % points.length]!;
        if (a.y <= cy === b.y <= cy) continue;
        cuts.push(a.x + ((cy - a.y) / (b.y - a.y)) * (b.x - a.x));
      }
      if (cuts.length < 2) continue;
      cuts.sort((p, q) => p - q);
      const left = cuts[0]!;
      const span = Math.max(1, cuts[cuts.length - 1]! - left);
      const ny = ((cy - top) / height) * 1.1 - 0.62;
      for (let c = 0; c + 1 < cuts.length; c += 2) {
        for (let x = Math.ceil(cuts[c]! - 0.5); x + 0.5 < cuts[c + 1]!; x++) {
          const nx = ((x + 0.5 - left) / span) * 1.7 - 0.85;
          this.plot(x, y, this.tone(mat, nx, ny * 0.6, options));
        }
      }
    }
  }

  /** 太さの変わる線分。腕・脚・尾に使う。 */
  capsule(a: Point, b: Point, ra: number, rb: number, material: string, options: ShapeOptions = {}): void {
    this.shapeCount++;
    const mat = this.palette.material(material);
    const dx = b.x - a.x, dy = b.y - a.y;
    const len2 = dx * dx + dy * dy;
    const r = Math.max(ra, rb);
    for (let y = Math.floor(Math.min(a.y, b.y) - r); y <= Math.ceil(Math.max(a.y, b.y) + r); y++) {
      for (let x = Math.floor(Math.min(a.x, b.x) - r); x <= Math.ceil(Math.max(a.x, b.x) + r); x++) {
        const px = x + 0.5 - a.x, py = y + 0.5 - a.y;
        const t = len2 === 0 ? 0 : Math.max(0, Math.min(1, (px * dx + py * dy) / len2));
        const rad = ra + (rb - ra) * t;
        const ox = px - dx * t, oy = py - dy * t;
        if (ox * ox + oy * oy > rad * rad) continue;
        this.plot(x, y, this.tone(mat, ox / rad, oy / rad, options));
      }
    }
  }

  /** 折れ線を連続したカプセルでつなぐ。太さは根元から先端へ補間する。 */
  ribbon(points: readonly Point[], r0: number, r1: number, material: string, options: ShapeOptions = {}): void {
    const last = points.length - 1;
    for (let i = 0; i < last; i++) {
      const ta = i / last, tb = (i + 1) / last;
      this.capsule(points[i]!, points[i + 1]!, r0 + (r1 - r0) * ta, r0 + (r1 - r0) * tb, material, options);
    }
  }

  /** 1px幅の線（Bresenham）。 */
  line(x0: number, y0: number, x1: number, y1: number, ref: string): void {
    this.shapeCount++;
    const index = this.palette.index(ref);
    let x = Math.round(x0), y = Math.round(y0);
    const ex = Math.round(x1), ey = Math.round(y1);
    const dx = Math.abs(ex - x), dy = -Math.abs(ey - y);
    const sx = x < ex ? 1 : -1, sy = y < ey ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      this.plot(x, y, index);
      if (x === ex && y === ey) return;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x += sx; }
      if (e2 <= dx) { err += dx; y += sy; }
    }
  }

  /** 既に塗った画素の上だけに点を打つ（しわ・模様）。 */
  mark(x: number, y: number, ref: string): void {
    const rx = Math.round(x), ry = Math.round(y);
    const sx = this.mirror ? CELL - 1 - rx : rx;
    if (this.buffer.get(sx, ry) !== 0) this.plot(rx, ry, this.palette.index(ref));
  }

  markLine(x0: number, y0: number, x1: number, y1: number, ref: string): void {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) this.mark(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n, ref);
  }

  part(part: PixelPart, x: number, y: number, flip = false): void {
    this.shapeCount++;
    const c = this.compile(part);
    const ox = Math.round(x), oy = Math.round(y) - c.ay;
    for (let py = 0; py < c.height; py++) {
      for (let px = 0; px < c.width; px++) {
        const v = c.data[py * c.width + px]!;
        if (v === 0) continue;
        this.plot(flip ? ox + c.ax - px : ox + px - c.ax, oy + py, v);
      }
    }
  }

  private compile(part: PixelPart): CompiledPart {
    let byPalette = this.compiled.get(part);
    if (!byPalette) this.compiled.set(part, (byPalette = new Map()));
    const hit = byPalette.get(this.palette);
    if (hit) return hit;
    const width = part.rows[0]?.length ?? 0;
    const data = new Uint8Array(width * part.rows.length);
    part.rows.forEach((row, y) => {
      if (row.length !== width) throw new Error(`PixelPart: ${y}行目の幅が不揃いです (${row})`);
      for (let x = 0; x < width; x++) {
        const ch = row[x]!;
        if (ch === '.') continue;
        const ref = part.legend[ch];
        if (!ref) throw new Error(`PixelPart: 凡例にない文字 ${ch}`);
        data[y * width + x] = this.palette.index(ref);
      }
    });
    const out = { width, height: part.rows.length, data, ax: part.anchor.x, ay: part.anchor.y };
    byPalette.set(this.palette, out);
    return out;
  }

  /** 塗りの外側1pxへ、隣の素材に合わせた輪郭色を置く。 */
  outline(): void {
    const { data, width, height } = this.buffer;
    const map = this.palette.outlineOf;
    const source = data.slice();
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const i = y * width + x;
        if (source[i] !== 0) continue;
        const n =
          (y + 1 < height && source[i + width]) ||
          (x + 1 < width && source[i + 1]) ||
          (x > 0 && source[i - 1]) ||
          (y > 0 && source[i - width]) ||
          0;
        if (n) data[i] = map[n]!;
      }
    }
    // 塗りが端の画素に接していると輪郭が欠けるため、見切れとして数える
    for (let x = 0; x < width; x++) {
      if (source[x]) this.buffer.clipped++;
      if (source[(height - 1) * width + x]) this.buffer.clipped++;
    }
    for (let y = 0; y < height; y++) {
      if (source[y * width]) this.buffer.clipped++;
      if (source[y * width + width - 1]) this.buffer.clipped++;
    }
  }
}

export type Layer = {
  name: string;
  /** 小さいほど奥。描画順の例は docs/ARCHITECTURE.md を参照 */
  z: number;
  kind: 'body' | 'fx';
  outline?: boolean;
  draw: (painter: LayerPainter) => void;
};

/** 共通の重なり順。素材側はこの値を基準に増減させる。 */
export const Z = {
  fxBack: 0,
  accessoryBack: 10,
  headBack: 20,
  limbFar: 30,
  torso: 40,
  head: 50,
  face: 55,
  limbNear: 60,
  accessoryFront: 70,
  fxFront: 90,
} as const;
