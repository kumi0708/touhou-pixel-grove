import type { Palette } from '../engine/palette.ts';
import type { PixelBuffer } from '../engine/pixel-buffer.ts';
import { FPS } from '../engine/types.ts';
import { concat, utf8, type Bytes } from './bytes.ts';

/** GIFの1/100秒単位へ、累積誤差が残らないように配分する（12fpsなら 8,9,8 の繰り返し）。 */
export function gifDelays(frames: number, fps = FPS): number[] {
  return Array.from({ length: frames }, (_, i) => Math.round(((i + 1) * 100) / fps) - Math.round((i * 100) / fps));
}

function lzw(data: Uint8Array, minSize: number): Bytes {
  const clear = 1 << minSize, end = clear + 1;
  const out: number[] = [];
  let size = minSize + 1, acc = 0, bits = 0, next = end + 1;
  let table = new Map<number, number>();
  const emit = (code: number) => {
    acc |= code << bits;
    bits += size;
    while (bits >= 8) { out.push(acc & 255); acc >>>= 8; bits -= 8; }
  };
  emit(clear);
  let prefix = data[0]!;
  for (let i = 1; i < data.length; i++) {
    const k = data[i]!;
    const key = (prefix << 8) | k;
    const found = table.get(key);
    if (found !== undefined) { prefix = found; continue; }
    emit(prefix);
    if (next < 4096) {
      table.set(key, next++);
      if (next - 1 === 1 << size && size < 12) size++;
    } else {
      emit(clear);
      table = new Map();
      next = end + 1;
      size = minSize + 1;
    }
    prefix = k;
  }
  emit(prefix);
  // 復号側は直前のコードで表が1つ増えるため、終端コードの桁上がりも合わせる
  if (next === 1 << size && size < 12) size++;
  emit(end);
  if (bits > 0) out.push(acc & 255);
  return Uint8Array.from(out);
}

function subBlocks(data: Uint8Array): Bytes {
  const parts: Uint8Array[] = [];
  for (let i = 0; i < data.length; i += 255) {
    const part = data.subarray(i, i + 255);
    parts.push(new Uint8Array([part.length]), part);
  }
  parts.push(new Uint8Array([0]));
  return concat(parts);
}

const u16 = (n: number): number[] => [n & 255, n >> 8];

export type GifOptions = { scale?: number; loop?: boolean; comment?: string };

/** 透明付きアニメーションGIF（独自実装、外部ライブラリなし）。 */
export function encodeGif(frames: readonly PixelBuffer[], palette: Palette, options: GifOptions = {}): Bytes {
  if (frames.length === 0) throw new Error('GIF: フレームがありません');
  const scale = options.scale ?? 1;
  const w = frames[0]!.width * scale, h = frames[0]!.height * scale;
  let depth = 2;
  while (1 << depth < palette.hex.length) depth++;
  const table = palette.rgb.slice(0, (1 << depth) * 3);
  const parts: Uint8Array[] = [
    utf8('GIF89a'), new Uint8Array([...u16(w), ...u16(h), 0xf0 | (depth - 1), 0, 0]), table,
  ];
  if (options.loop ?? true) parts.push(new Uint8Array([0x21, 0xff, 11]), utf8('NETSCAPE2.0'), new Uint8Array([3, 1, 0, 0, 0]));
  if (options.comment) parts.push(new Uint8Array([0x21, 0xfe]), subBlocks(utf8(options.comment)));
  const delays = gifDelays(frames.length);
  frames.forEach((frame, i) => {
    const px = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) {
      const row = Math.floor(y / scale) * frame.width;
      for (let x = 0; x < w; x++) px[y * w + x] = frame.data[row + Math.floor(x / scale)]!;
    }
    parts.push(
      // 破棄方法2: 次のフレームの前に透明へ戻す
      new Uint8Array([0x21, 0xf9, 4, (2 << 2) | 1, ...u16(delays[i]!), 0, 0]),
      new Uint8Array([0x2c, 0, 0, 0, 0, ...u16(w), ...u16(h), 0, depth]),
      subBlocks(lzw(px, depth)),
    );
  });
  parts.push(new Uint8Array([0x3b]));
  return concat(parts);
}
