/** パレット番号を1画素1byteで持つバッファ。0は透明。 */
export class PixelBuffer {
  readonly width: number;
  readonly height: number;
  readonly data: Uint8Array;
  /** 範囲外へ書こうとした回数。見切れの検出に使う。 */
  clipped = 0;

  constructor(width: number, height: number, data?: Uint8Array) {
    this.width = width;
    this.height = height;
    this.data = data ?? new Uint8Array(width * height);
    if (this.data.length !== width * height) throw new Error('PixelBuffer: 寸法とデータ長が一致しません');
  }

  clear(): void {
    this.data.fill(0);
    this.clipped = 0;
  }

  get(x: number, y: number): number {
    if (x < 0 || y < 0 || x >= this.width || y >= this.height) return 0;
    return this.data[y * this.width + x]!;
  }

  set(x: number, y: number, index: number): void {
    if (x < 0 || y < 0 || x >= this.width || y >= this.height) {
      if (index !== 0) this.clipped++;
      return;
    }
    this.data[y * this.width + x] = index;
  }

  /** 透明以外を上書き合成する。 */
  composite(source: PixelBuffer): void {
    const from = source.data;
    const to = this.data;
    for (let i = 0; i < to.length; i++) {
      const v = from[i]!;
      if (v !== 0) to[i] = v;
    }
    this.clipped += source.clipped;
  }

  /** 不透明画素の外接矩形。空なら null。 */
  bounds(): { x0: number; y0: number; x1: number; y1: number } | null {
    let x0 = this.width, y0 = this.height, x1 = -1, y1 = -1;
    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.width; x++) {
        if (this.data[y * this.width + x] === 0) continue;
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    }
    return x1 < 0 ? null : { x0, y0, x1, y1 };
  }

  countOpaque(): number {
    let n = 0;
    for (const v of this.data) if (v !== 0) n++;
    return n;
  }

  hash(): string {
    let h = 0x811c9dc5;
    for (const v of this.data) {
      h ^= v;
      h = Math.imul(h, 0x01000193);
    }
    return (h >>> 0).toString(16).padStart(8, '0');
  }

  flippedX(): PixelBuffer {
    const out = new PixelBuffer(this.width, this.height);
    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.width; x++) {
        out.data[y * this.width + (this.width - 1 - x)] = this.data[y * this.width + x]!;
      }
    }
    return out;
  }

  clone(): PixelBuffer {
    return new PixelBuffer(this.width, this.height, this.data.slice());
  }

  /** パレットを適用してRGBAへ展開する。アルファは必ず0か255。 */
  toRgba(rgb: Uint8Array, scale = 1): Uint8ClampedArray<ArrayBuffer> {
    const w = this.width * scale;
    const out = new Uint8ClampedArray(w * this.height * scale * 4);
    for (let y = 0; y < this.height * scale; y++) {
      const row = Math.floor(y / scale) * this.width;
      for (let x = 0; x < w; x++) {
        const v = this.data[row + Math.floor(x / scale)]!;
        if (v === 0) continue;
        const o = (y * w + x) * 4;
        out[o] = rgb[v * 3]!;
        out[o + 1] = rgb[v * 3 + 1]!;
        out[o + 2] = rgb[v * 3 + 2]!;
        out[o + 3] = 255;
      }
    }
    return out;
  }
}
