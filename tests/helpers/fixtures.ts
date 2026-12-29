import { inflateRawSync } from 'node:zlib';
import rights from '../../src/data/asset-rights.json';
import { RightsGate, type AssetRights } from '../../src/catalog/rights.ts';
import { PACKS } from '../../src/characters/registry.ts';
import type { PixelBuffer } from '../../src/engine/pixel-buffer.ts';
import { SpriteEngine } from '../../src/engine/renderer.ts';
import type { Direction, RenderInput } from '../../src/engine/types.ts';

export const records = rights.assets as AssetRights[];
export const createEngine = () => new SpriteEngine(PACKS);
export const createGate = () => new RightsGate(records);
export const input = (assetId: string, motion: string, frame: number, extra: Partial<RenderInput> = {}): RenderInput =>
  ({ assetId, motion, frame, direction: 'east' as Direction, seed: 1, showFx: true, ...extra });

/** 全素材×全モーションの組。 */
export const CASES = PACKS.flatMap((pack) => Object.keys(pack.clips).map((motion) => [pack.assetId, motion] as const));
export { PACKS };

/** 描画範囲を左上に寄せて、平行移動の違いを取り除いた形。 */
export function shapeKey(b: PixelBuffer): string {
  const r = b.bounds();
  if (!r) return '';
  let out = `${r.x1 - r.x0}:`;
  for (let y = r.y0; y <= r.y1; y++) for (let x = r.x0; x <= r.x1; x++) out += String.fromCharCode(48 + b.get(x, y));
  return out;
}

export function difference(a: PixelBuffer, b: PixelBuffer): number {
  let n = 0;
  for (let i = 0; i < a.data.length; i++) if (a.data[i] !== b.data[i]) n++;
  return n;
}

/** 8近傍でつながった塊の画素数（大きい順）。 */
export function islands(b: PixelBuffer): number[] {
  const seen = new Uint8Array(b.data.length);
  const sizes: number[] = [];
  for (let start = 0; start < b.data.length; start++) {
    if (!b.data[start] || seen[start]) continue;
    let size = 0;
    const stack = [start];
    seen[start] = 1;
    while (stack.length) {
      const i = stack.pop()!;
      size++;
      const x = i % b.width, y = (i - x) / b.width;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= b.width || ny >= b.height) continue;
        const j = ny * b.width + nx;
        if (b.data[j] && !seen[j]) { seen[j] = 1; stack.push(j); }
      }
    }
    sizes.push(size);
  }
  return sizes.sort((x, y) => y - x);
}

export type DecodedGif = { width: number; height: number; loop: boolean; comment: string; frames: { rgba: Uint8Array; delay: number; disposal: number }[] };

/** エンコーダーとは独立に書いたGIF復号器。書き出しの検証専用。 */
export function decodeGif(d: Uint8Array): DecodedGif {
  const text = (a: number, n: number) => new TextDecoder().decode(d.subarray(a, a + n));
  if (text(0, 6) !== 'GIF89a') throw new Error('GIFではない');
  const u16 = (a: number) => d[a]! | (d[a + 1]! << 8);
  const width = u16(6), height = u16(8);
  const colors = 2 << (d[10]! & 7);
  const table = d.subarray(13, 13 + colors * 3);
  let at = 13 + colors * 3;
  const out: DecodedGif = { width, height, loop: false, comment: '', frames: [] };
  let delay = 0, transparent = -1, disposal = 0;
  const blocks = () => {
    const parts: number[] = [];
    while (d[at] !== 0) { for (let i = 1; i <= d[at]!; i++) parts.push(d[at + i]!); at += d[at]! + 1; }
    at++;
    return Uint8Array.from(parts);
  };
  while (d[at] !== 0x3b) {
    if (at >= d.length) throw new Error('終端がない');
    if (d[at] === 0x21) {
      const label = d[at + 1];
      if (label === 0xf9) {
        disposal = (d[at + 3]! >> 2) & 7;
        transparent = d[at + 3]! & 1 ? d[at + 6]! : -1;
        delay = u16(at + 4);
        at += 8;
      } else if (label === 0xff) {
        out.loop = text(at + 3, 11) === 'NETSCAPE2.0';
        at += 14;
        blocks();
      } else {
        at += 2;
        out.comment = new TextDecoder().decode(blocks());
      }
      continue;
    }
    if (d[at] !== 0x2c) throw new Error(`不明なブロック ${d[at]}`);
    const w = u16(at + 5), h = u16(at + 7);
    const min = d[at + 10]!;
    at += 11;
    const data = blocks();
    const clear = 1 << min;
    let size = min + 1, acc = 0, bits = 0, p = 0;
    let dict: number[][] = [];
    const reset = () => { dict = Array.from({ length: clear }, (_, i) => [i]); dict.push([], []); size = min + 1; };
    reset();
    const px: number[] = [];
    let prev: number[] | null = null;
    for (;;) {
      while (bits < size) { if (p >= data.length) throw new Error('LZW: 途中で終わった'); acc |= data[p++]! << bits; bits += 8; }
      const code = acc & ((1 << size) - 1);
      acc >>>= size;
      bits -= size;
      if (code === clear) { reset(); prev = null; continue; }
      if (code === clear + 1) break;
      let entry: number[];
      if (code < dict.length) entry = dict[code]!;
      else if (code === dict.length && prev) entry = [...prev, prev[0]!];
      else throw new Error('LZW: 不正なコード');
      for (const v of entry) px.push(v);
      if (prev && dict.length < 4096) {
        dict.push([...prev, entry[0]!]);
        if (dict.length === 1 << size && size < 12) size++;
      }
      prev = entry;
    }
    if (px.length !== w * h) throw new Error(`画素数が違う ${px.length}`);
    const rgba = new Uint8Array(w * h * 4);
    px.forEach((v, i) => { if (v !== transparent) rgba.set([table[v * 3]!, table[v * 3 + 1]!, table[v * 3 + 2]!, 255], i * 4); });
    out.frames.push({ rgba, delay, disposal });
  }
  return out;
}

/** セントラルディレクトリを辿るZIP読み取り。 */
export function readZip(data: Uint8Array): Map<string, Uint8Array> {
  const v = new DataView(data.buffer, data.byteOffset, data.byteLength);
  const end = data.length - 22;
  if (v.getUint32(end, true) !== 0x06054b50) throw new Error('ZIPの終端がない');
  let at = v.getUint32(end + 16, true);
  const files = new Map<string, Uint8Array>();
  for (let i = 0; i < v.getUint16(end + 10, true); i++) {
    const method = v.getUint16(at + 10, true), size = v.getUint32(at + 20, true), nameLen = v.getUint16(at + 28, true);
    const offset = v.getUint32(at + 42, true);
    const name = new TextDecoder().decode(data.subarray(at + 46, at + 46 + nameLen));
    const start = offset + 30 + v.getUint16(offset + 26, true) + v.getUint16(offset + 28, true);
    const body = data.subarray(start, start + size);
    files.set(name, method === 0 ? body : inflateRawSync(body));
    at += 46 + nameLen + v.getUint16(at + 30, true) + v.getUint16(at + 32, true);
  }
  return files;
}
