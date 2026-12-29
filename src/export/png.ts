import type { PixelBuffer } from '../engine/pixel-buffer.ts';
import type { Palette } from '../engine/palette.ts';
import { concat, crc32, utf8, type Bytes } from './bytes.ts';

function chunk(type: string, data: Uint8Array): Bytes {
  const body = concat([utf8(type), data]);
  const out = new Uint8Array(body.length + 8);
  const view = new DataView(out.buffer);
  view.setUint32(0, data.length);
  out.set(body, 4);
  view.setUint32(body.length + 4, crc32(body));
  return out;
}

async function deflate(data: Bytes): Promise<Bytes> {
  const stream = new Blob([data]).stream().pipeThrough(new CompressionStream('deflate'));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

/**
 * パレットPNGを書き出す。番号0だけを完全透明にするため、半透明画素は原理的に発生しない。
 * text は iTXt チャンクとして権利情報の埋め込みに使う。
 */
export async function encodePng(buffer: PixelBuffer, palette: Palette, scale = 1, text: Record<string, string> = {}): Promise<Bytes> {
  if (!Number.isInteger(scale) || scale < 1) throw new Error('PNG: 倍率は1以上の整数');
  const w = buffer.width * scale, h = buffer.height * scale;
  const raw = new Uint8Array((w + 1) * h);
  for (let y = 0; y < h; y++) {
    const row = Math.floor(y / scale) * buffer.width;
    for (let x = 0; x < w; x++) raw[y * (w + 1) + 1 + x] = buffer.data[row + Math.floor(x / scale)]!;
  }
  const head = new Uint8Array(13);
  const view = new DataView(head.buffer);
  view.setUint32(0, w);
  view.setUint32(4, h);
  head.set([8, 3, 0, 0, 0], 8);
  const colors = palette.rgb.slice(0, palette.hex.length * 3);
  const itxt = Object.entries(text).map(([key, value]) =>
    chunk('iTXt', concat([utf8(key), new Uint8Array(5), utf8(value)])));
  return concat([
    new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', head), chunk('PLTE', colors), chunk('tRNS', new Uint8Array([0])),
    ...itxt, chunk('IDAT', await deflate(raw)), chunk('IEND', new Uint8Array(0)),
  ]);
}
