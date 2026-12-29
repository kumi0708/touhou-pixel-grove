import type { AssetRights, RightsGate } from '../catalog/rights.ts';
import { PixelBuffer } from '../engine/pixel-buffer.ts';
import type { SpriteEngine } from '../engine/renderer.ts';
import { evaluate } from '../engine/motion.ts';
import { CELL, FPS, MOTION_IDS, PIVOT_X, PIVOT_Y, type Direction } from '../engine/types.ts';
import { utf8, type Bytes } from './bytes.ts';
import { encodeGif } from './gif.ts';
import { encodePng } from './png.ts';
import { createZip } from './zip.ts';

export type SheetLayout = 'rows' | 'packed';
export type Rect = { x: number; y: number; w: number; h: number };
export type ExportOptions = { direction?: Direction; showFx?: boolean; seed?: number };

export type SheetMetadata = {
  generator: string;
  assetId: string;
  assetVersion: string;
  direction: Direction;
  fps: number;
  exactFrameMs: number;
  cell: { w: number; h: number };
  pivot: { x: number; y: number };
  layout: SheetLayout;
  image: { width: number; height: number; scale: number };
  motions: Record<string, {
    row: number | null;
    frames: number;
    loop: boolean;
    durationMs: number[];
    totalMs: number;
    frameRects: Rect[];
    events: Record<number, string[]>;
    rootMotionPx: number[] | null;
    footContacts: { part: string; x: number; y: number }[][];
  }>;
  emptyCells: Rect[];
  license: { licenseRef: string; license: string; creator: string; provenance: string; sourceRedistribution: boolean };
};

/** 12fpsの表示時間を整数msへ配分する。区切りの時刻を丸めるので誤差が蓄積しない。 */
export function frameDurationsMs(frames: number): number[] {
  return Array.from({ length: frames }, (_, i) => Math.round(((i + 1) * 1000) / FPS) - Math.round((i * 1000) / FPS));
}

const safe = (text: string): string => text.replace(/[^a-z0-9]+/gi, '_');
export const orderMotions = (ids: string[]): string[] => [
  ...MOTION_IDS.filter((m) => ids.includes(m)),
  ...ids.filter((m) => !(MOTION_IDS as readonly string[]).includes(m)),
];

/** 全書き出しの入口。どの形式も必ず権利確認を通ってから画素に触れる。 */
export class Exporter {
  private readonly engine: SpriteEngine;
  private readonly gate: RightsGate;

  constructor(engine: SpriteEngine, gate: RightsGate) {
    this.engine = engine;
    this.gate = gate;
  }

  private frames(assetId: string, motion: string, o: ExportOptions): PixelBuffer[] {
    const n = this.engine.clip(assetId, motion).frames;
    return Array.from({ length: n }, (_, frame) => this.engine.compose({
      assetId, motion, frame, direction: o.direction ?? 'east', seed: o.seed ?? 1, showFx: o.showFx ?? true,
    }));
  }

  private credit(r: AssetRights): Record<string, string> {
    return { Copyright: `${r.license} / ${r.creator}`, Source: `${r.assetId} (${r.permissionEvidence})` };
  }

  async png(assetId: string, motion: string, frame: number, scale: 1 | 2 | 4, o: ExportOptions = {}): Promise<Bytes> {
    const rights = this.gate.authorize(assetId, 'export');
    const buffer = this.engine.compose({ assetId, motion, frame, direction: o.direction ?? 'east', seed: o.seed ?? 1, showFx: o.showFx ?? true });
    return encodePng(buffer, this.engine.palette(assetId), scale, this.credit(rights));
  }

  gif(assetId: string, motion: string, scale = 1, o: ExportOptions = {}, loop = true): Bytes {
    const rights = this.gate.authorize(assetId, 'export');
    return encodeGif(this.frames(assetId, motion, o), this.engine.palette(assetId), {
      scale, loop, comment: `${rights.license} / ${rights.creator} / ${assetId}`,
    });
  }

  sheet(assetId: string, layout: SheetLayout = 'rows', scale = 1, o: ExportOptions = {}): { buffer: PixelBuffer; metadata: SheetMetadata } {
    const rights = this.gate.authorize(assetId, 'export');
    const pack = this.engine.pack(assetId);
    const direction = o.direction ?? 'east';
    const motions = orderMotions(Object.keys(pack.clips));
    const lists = motions.map((m) => this.frames(assetId, m, o));
    const total = lists.reduce((n, l) => n + l.length, 0);
    const cols = layout === 'rows' ? Math.max(...lists.map((l) => l.length)) : Math.ceil(Math.sqrt(total));
    const rows = layout === 'rows' ? motions.length : Math.ceil(total / cols);
    const buffer = new PixelBuffer(cols * CELL, rows * CELL);
    const used = new Set<number>();
    const scaled = (col: number, row: number): Rect => ({ x: col * CELL * scale, y: row * CELL * scale, w: CELL * scale, h: CELL * scale });
    const table: SheetMetadata['motions'] = {};
    let index = 0;
    motions.forEach((motion, r) => {
      const clip = pack.clips[motion]!;
      const info = this.engine.describe(assetId, motion, direction);
      const rects = lists[r]!.map((frame, c) => {
        const at = layout === 'rows' ? r * cols + c : index;
        index++;
        used.add(at);
        const col = at % cols, row = Math.floor(at / cols);
        for (let y = 0; y < CELL; y++) {
          buffer.data.set(frame.data.subarray(y * CELL, (y + 1) * CELL), (row * CELL + y) * buffer.width + col * CELL);
        }
        return scaled(col, row);
      });
      const durations = frameDurationsMs(clip.frames);
      table[motion] = {
        row: layout === 'rows' ? r : null,
        frames: clip.frames, loop: clip.loop, durationMs: durations, totalMs: durations.reduce((a, b) => a + b, 0),
        frameRects: rects, events: info.events, rootMotionPx: clip.rootMotion ? [...clip.rootMotion] : null,
        footContacts: Array.from({ length: clip.frames }, (_, f) =>
          (pack.contacts?.(evaluate(clip, f)) ?? []).map((p) => ({
            part: p.part, x: Math.round(direction === 'west' ? CELL - p.x : p.x), y: Math.round(p.y),
          }))),
      };
    });
    const emptyCells: Rect[] = [];
    for (let i = 0; i < cols * rows; i++) if (!used.has(i)) emptyCells.push(scaled(i % cols, Math.floor(i / cols)));
    return {
      buffer,
      metadata: {
        generator: 'touhou-pixel-grove', assetId, assetVersion: pack.version, direction, fps: FPS, exactFrameMs: 1000 / FPS,
        cell: { w: CELL * scale, h: CELL * scale }, pivot: { x: PIVOT_X * scale, y: PIVOT_Y * scale }, layout,
        image: { width: buffer.width * scale, height: buffer.height * scale, scale },
        motions: table, emptyCells,
        license: {
          licenseRef: rights.permissionEvidence, license: rights.license, creator: rights.creator,
          provenance: rights.provenance, sourceRedistribution: rights.sourceRedistribution,
        },
      },
    };
  }

  async sheetPng(assetId: string, layout: SheetLayout = 'rows', scale = 1, o: ExportOptions = {}): Promise<Bytes> {
    const { buffer } = this.sheet(assetId, layout, scale, o);
    return encodePng(buffer, this.engine.palette(assetId), scale, this.credit(this.gate.authorize(assetId, 'export')));
  }

  /** 単体で動くJS。素材の再配布許可（sourceRedistribution）が必要。 */
  standaloneJs(assetId: string, motion: string, o: ExportOptions = {}): { name: string; code: string } {
    const rights = this.gate.authorize(assetId, 'source');
    const palette = this.engine.palette(assetId);
    if (palette.hex.length > ALPHABET.length) throw new Error('単体JS: 64色を超えるパレットには未対応');
    const clip = this.engine.clip(assetId, motion);
    const encoded = this.frames(assetId, motion, o).map(encodeRuns);
    const unique = [...new Set(encoded)];
    const name = `${safe(assetId)}_${safe(motion)}`;
    const step = clip.loop ? '((frame % order.length) + order.length) % order.length' : 'Math.max(0, Math.min(order.length - 1, frame))';
    const code = `// ${assetId} / ${motion} — ${rights.license} / ${rights.creator}
// ${clip.frames} frames, ${FPS}fps, ${clip.loop ? 'loop' : 'one-shot'}, pivot (${PIVOT_X}, ${PIVOT_Y}). Generated by touhou-pixel-grove.
const ${name} = (() => {
  const alphabet = ${JSON.stringify(ALPHABET)};
  const palette = ${JSON.stringify(palette.hex.slice(1))};
  const order = ${JSON.stringify(encoded.map((e) => unique.indexOf(e)))};
  const runs = ${JSON.stringify(unique)};
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = ${CELL};
  const ctx = canvas.getContext("2d");
  const cache = [];
  const decode = (text) => {
    const image = ctx.createImageData(${CELL}, ${CELL});
    let at = 0;
    for (let i = 0; i < text.length; i += 2) {
      const color = alphabet.indexOf(text[i]);
      const length = alphabet.indexOf(text[i + 1]) + 1;
      if (color > 0) {
        const n = parseInt(palette[color - 1].slice(1), 16);
        for (let k = at; k < at + length; k++) image.data.set([n >> 16, (n >> 8) & 255, n & 255, 255], k * 4);
      }
      at += length;
    }
    return image;
  };
  return (frame) => {
    const id = order[${step}];
    ctx.putImageData((cache[id] ??= decode(runs[id])), 0, 0);
    return canvas;
  };
})();
`;
    return { name, code };
  }

  html(assetId: string, motion: string, o: ExportOptions = {}): string {
    const { name, code } = this.standaloneJs(assetId, motion, o);
    const clip = this.engine.clip(assetId, motion);
    // one-shot は少し間を置いて繰り返す
    const total = clip.loop ? clip.frames : clip.frames + FPS;
    return `<!doctype html>
<html lang="ja">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width">
<title>${assetId} ${motion}</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#2b3340}canvas{width:384px;height:384px;image-rendering:pixelated}</style>
<body>
<script>
${code}
let frame = 0;
document.body.append(${name}(0));
setInterval(() => ${name}((frame = (frame + 1) % ${total})), 1000 / ${FPS});
</script>
</body>
</html>
`;
  }

  /** 許可された形式だけをまとめたZIP。ソース再配布が不可ならJS/HTMLを含めない。 */
  async zip(assetId: string, o: ExportOptions = {}): Promise<Bytes> {
    const rights = this.gate.authorize(assetId, 'export');
    const { buffer, metadata } = this.sheet(assetId, 'rows', 1, o);
    const files = [
      { name: `${assetId}/sheet.png`, data: await encodePng(buffer, this.engine.palette(assetId), 1, this.credit(rights)) },
      { name: `${assetId}/sheet.json`, data: utf8(JSON.stringify(metadata, null, 2)) },
      { name: `${assetId}/LICENSE.txt`, data: utf8(`${rights.license}\n${rights.creator}\n${rights.provenance}\n${rights.permissionEvidence}\n`) },
    ];
    for (const motion of orderMotions(Object.keys(this.engine.pack(assetId).clips))) {
      files.push({ name: `${assetId}/gif/${safe(motion)}.gif`, data: this.gif(assetId, motion, 2, o) });
      if (this.gate.allows(assetId, 'source')) files.push({ name: `${assetId}/js/${safe(motion)}.js`, data: utf8(this.standaloneJs(assetId, motion, o).code) });
    }
    return createZip(files);
  }
}

const ALPHABET = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ-_';

/** 「色番号, 連続数」を1文字ずつで並べるRLE。 */
function encodeRuns(buffer: PixelBuffer): string {
  let out = '';
  const d = buffer.data;
  for (let i = 0; i < d.length;) {
    let n = 1;
    while (n < 64 && i + n < d.length && d[i + n] === d[i]) n++;
    out += ALPHABET[d[i]!]! + ALPHABET[n - 1]!;
    i += n;
  }
  return out;
}
