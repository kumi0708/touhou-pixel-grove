import type { LayerPainter } from './layer.ts';
import { createRng } from './prng.ts';

/**
 * 汎用の手続き型エフェクト。どの作品にも属さない抽象的な形だけを扱う。
 * 色は素材側パレットの fxA（最明）/ fxB / fxC（最暗）を使う。
 */
export type FxKind =
  | 'dust' | 'spark' | 'ring' | 'slash' | 'charge' | 'burst'
  | 'leaf' | 'bubble' | 'seed' | 'glow' | 'speed' | 'stars' | 'note' | 'jet';

export type FxCue = {
  kind: FxKind;
  start: number;
  life: number;
  x: number;
  y: number;
  /** 大きさの目安px */
  size?: number;
  /** 後景に置く */
  back?: boolean;
  /** 全身の移動 (x, y) に追従する */
  follow?: boolean;
  /** 進行方向（度）。slash などで使う */
  angle?: number;
};

const TAU = Math.PI * 2;

function twinkle(p: LayerPainter, x: number, y: number, r: number): void {
  const cx = Math.round(x), cy = Math.round(y);
  for (let i = 1; i <= r; i++) {
    const c = i === r ? 'fxC' : 'fxB';
    p.px(cx + i, cy, c); p.px(cx - i, cy, c); p.px(cx, cy + i, c); p.px(cx, cy - i, c);
  }
  p.px(cx, cy, 'fxA');
  if (r >= 3) { p.px(cx + 1, cy + 1, 'fxB'); p.px(cx - 1, cy - 1, 'fxB'); p.px(cx + 1, cy - 1, 'fxB'); p.px(cx - 1, cy + 1, 'fxB'); }
}

function dottedRing(p: LayerPainter, x: number, y: number, rx: number, ry: number, color: string, gap: number, spin = 0): void {
  const n = Math.max(8, Math.round((rx + ry) * Math.PI));
  for (let i = 0; i < n; i++) {
    if (gap > 0 && i % (gap + 2) >= 2) continue;
    const a = (i / n) * TAU + spin;
    p.px(Math.floor(x + Math.cos(a) * rx), Math.floor(y + Math.sin(a) * ry), color);
  }
}

/** t は 0..1 の経過。同じ (kind, t, seed) は必ず同じ画素になる。 */
export function drawFx(p: LayerPainter, cue: FxCue, t: number, seed: number, ox = 0, oy = 0): void {
  const rng = createRng(seed ^ Math.imul(cue.start + 1, 0x9e3779b1));
  const x = cue.x + ox, y = cue.y + oy;
  const size = cue.size ?? 10;
  switch (cue.kind) {
    case 'dust':
      for (let i = 0; i < 5; i++) {
        const side = i % 2 === 0 ? -1 : 1;
        const d = (0.5 + rng() * 0.6) * size * (0.35 + t * 0.65);
        const r = Math.max(0, (1 - t) * (1.3 + rng() * 1.3));
        const px = x + side * d, py = y - 1 - rng() * 4 * t;
        if (r < 0.6) p.px(px, py, 'fxC');
        else p.ellipse(px, py, r, r, 'fx', { flat: t < 0.4 ? 'm' : 'd' });
      }
      break;
    case 'spark':
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * TAU + rng() * 0.6;
        const d = size * (0.25 + t * 0.85) * (0.7 + rng() * 0.3);
        twinkle(p, x + Math.cos(a) * d, y + Math.sin(a) * d, Math.max(1, Math.round((1 - t) * 3)));
      }
      break;
    case 'ring':
      dottedRing(p, x, y, size * (0.3 + t * 0.7), size * (0.3 + t * 0.7) * 0.45, t < 0.5 ? 'fxA' : 'fxB', Math.floor(t * 4));
      break;
    case 'slash': {
      const base = ((cue.angle ?? 0) * Math.PI) / 180;
      const from = -1.5 + t * 1.2, to = -1.5 + Math.min(1, 0.5 + t) * 2.9;
      for (let a = from; a < to; a += 0.03) {
        const k = (a - from) / Math.max(0.01, to - from);
        const thick = Math.round(k * 4 * (1 - t * 0.7));
        for (let w = 0; w <= thick; w++) {
          const r = size - w;
          p.px(Math.floor(x + Math.cos(a + base) * r), Math.floor(y + Math.sin(a + base) * r), w === 0 ? 'fxC' : w === thick ? 'fxB' : 'fxA');
        }
      }
      break;
    }
    case 'charge':
      for (let i = 0; i < 9; i++) {
        const a = rng() * TAU, off = rng();
        const k = 1 - ((t * 2.5 + off) % 1);
        const px = x + Math.cos(a) * size * k, py = y + Math.sin(a) * size * k;
        p.px(px, py, k < 0.5 ? 'fxA' : 'fxB');
        if (k > 0.35) p.px(px + Math.cos(a), py + Math.sin(a), 'fxC');
      }
      {
        const r = 1 + t * size * 0.32;
        p.ellipse(x, y, r + 1, r + 1, 'fx', { flat: 'd' });
        p.ellipse(x, y, r, r, 'fx', { flat: 'm' });
        p.ellipse(x - 0.5, y - 0.5, r * 0.55, r * 0.55, 'fx', { flat: 'l' });
      }
      break;
    case 'burst': {
      const r = size * (0.25 + 0.75 * Math.sqrt(t));
      dottedRing(p, x, y, r, r, t < 0.45 ? 'fxA' : 'fxB', Math.floor(t * 5), t);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU + 0.2;
        twinkle(p, x + Math.cos(a) * r * 0.75, y + Math.sin(a) * r * 0.75, t < 0.5 ? 2 : 1);
      }
      break;
    }
    case 'leaf':
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU + rng();
        const d = size * (0.2 + t * 0.8) * (0.6 + rng() * 0.4);
        const px = Math.round(x + Math.cos(a + t * 1.6) * d), py = Math.round(y + Math.sin(a + t * 1.6) * d * 0.8);
        p.px(px, py, 'fxB'); p.px(px + 1, py - 1, 'fxA');
        if (t < 0.7) { p.px(px + 1, py, 'fxB'); p.px(px - 1, py + 1, 'fxC'); }
      }
      break;
    case 'bubble':
      for (let i = 0; i < 6; i++) {
        const off = rng();
        const k = (t + off) % 1;
        const r = 1.5 + rng() * 2.5;
        const px = x + (rng() * 2 - 1) * size + Math.sin((k + off) * TAU) * 2;
        const py = y - k * size * 1.6;
        if (k > 0.92) { twinkle(p, px, py, 1); continue; }
        dottedRing(p, px, py, r, r, 'fxB', 0);
        p.px(px - r * 0.4, py - r * 0.4, 'fxA');
      }
      break;
    case 'seed':
      for (let i = 0; i < 7; i++) {
        const a = -Math.PI * (0.1 + 0.8 * rng());
        const d = size * (0.3 + t * 0.7) * (0.5 + rng() * 0.5);
        const px = Math.round(x + Math.cos(a) * d + Math.sin((t + rng()) * TAU) * 2), py = Math.round(y + Math.sin(a) * d);
        p.px(px, py, 'fxC'); p.px(px, py - 1, 'fxB');
        p.px(px - 1, py - 2, 'fxA'); p.px(px + 1, py - 2, 'fxA'); p.px(px, py - 3, 'fxA');
      }
      break;
    case 'glow':
      dottedRing(p, x, y, size + Math.sin(t * TAU) * 1.2, size + Math.sin(t * TAU) * 1.2, 'fxB', 2, t * 0.8);
      break;
    case 'speed':
      for (let i = 0; i < 4; i++) {
        const py = Math.round(y - size + rng() * size * 1.6);
        const head = x - ((t * 2 + rng()) % 1) * 14;
        const len = 4 + Math.floor(rng() * 6);
        for (let k = 0; k < len; k++) p.px(head - k, py, k < 2 ? 'fxA' : k < 5 ? 'fxB' : 'fxC');
      }
      break;
    case 'stars':
      for (let i = 0; i < 3; i++) {
        const a = t * TAU * 0.75 + (i / 3) * TAU;
        twinkle(p, x + Math.cos(a) * size, y + Math.sin(a) * size * 0.35, 2);
      }
      break;
    case 'note':
      for (let i = 0; i < 2; i++) {
        const k = Math.min(1, t * 1.2 + i * 0.25);
        const px = Math.round(x + i * 7 + Math.sin(k * 5) * 1.5), py = Math.round(y - k * size);
        for (let h = 0; h < 5; h++) p.px(px + 2, py - h, 'fxB');
        p.px(px + 3, py - 4, 'fxB'); p.px(px + 4, py - 3, 'fxC');
        p.px(px, py, 'fxA'); p.px(px + 1, py, 'fxA'); p.px(px, py + 1, 'fxB'); p.px(px + 1, py + 1, 'fxB');
      }
      break;
    case 'jet': {
      const len = size * (0.75 + 0.25 * Math.sin(t * TAU * 2));
      for (let k = 0; k < len; k++) {
        const w = Math.max(0, Math.round((1 - k / len) * 2.2));
        for (let i = -w; i <= w; i++) p.px(x + i, y + k, Math.abs(i) === w && w > 0 ? 'fxC' : k < len * 0.45 ? 'fxA' : 'fxB');
      }
      break;
    }
  }
}
