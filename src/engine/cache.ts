export const DEFAULT_CACHE_BYTES = 64 * 1024 * 1024;

/** 容量上限つきLRU。Mapの挿入順を使用順として扱う。 */
export class FrameCache {
  readonly maxBytes: number;
  private readonly map = new Map<string, Uint8ClampedArray<ArrayBuffer>>();
  bytes = 0;
  hits = 0;
  misses = 0;
  evictions = 0;

  constructor(maxBytes = DEFAULT_CACHE_BYTES) {
    this.maxBytes = maxBytes;
  }

  get size(): number {
    return this.map.size;
  }

  get(key: string): Uint8ClampedArray<ArrayBuffer> | undefined {
    const value = this.map.get(key);
    if (!value) {
      this.misses++;
      return undefined;
    }
    this.hits++;
    this.map.delete(key);
    this.map.set(key, value);
    return value;
  }

  set(key: string, value: Uint8ClampedArray<ArrayBuffer>): void {
    const old = this.map.get(key);
    if (old) {
      this.bytes -= old.byteLength;
      this.map.delete(key);
    }
    if (value.byteLength > this.maxBytes) return;
    this.map.set(key, value);
    this.bytes += value.byteLength;
    for (const [k, v] of this.map) {
      if (this.bytes <= this.maxBytes) break;
      this.map.delete(k);
      this.bytes -= v.byteLength;
      this.evictions++;
    }
  }

  clear(): void {
    this.map.clear();
    this.bytes = 0;
  }
}
