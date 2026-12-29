import type { Tone } from './types.ts';

/** 素材ごとの色設定。`"o d m l h"` の順に #rrggbb を並べる（hは省略可）。 */
export type PaletteSource = {
  materials: Record<string, readonly string[]>;
  colors?: Record<string, string>;
};

export type Material = Record<Tone, number>;

const TONES: readonly Tone[] = ['o', 'd', 'm', 'l', 'h'];

/** 色名を番号へ事前コンパイルしたパレット。同じ色は1つの番号へまとめる。 */
export class Palette {
  readonly hex: string[] = ['transparent'];
  readonly rgb: Uint8Array;
  private readonly materials = new Map<string, Material>();
  private readonly colors = new Map<string, number>();
  /** 塗り番号 → その素材の輪郭番号 */
  readonly outlineOf: Uint8Array;

  /** 塗り番号 → 同じ素材の一段暗い番号 */
  private readonly darker = new Map<number, number>();

  constructor(source: PaletteSource) {
    const outline = new Map<number, number>();
    const add = (hex: string): number => {
      const value = hex.toLowerCase();
      if (!/^#[0-9a-f]{6}$/.test(value)) throw new Error(`Palette: 不正な色 ${hex}`);
      const found = this.hex.indexOf(value);
      if (found > 0) return found;
      this.hex.push(value);
      return this.hex.length - 1;
    };
    for (const [name, list] of Object.entries(source.materials)) {
      if (list.length < 4) throw new Error(`Palette: ${name} には o d m l の4色が必要です`);
      const ids = TONES.map((_, i) => add(list[Math.min(i, list.length - 1)]!));
      const mat = { o: ids[0]!, d: ids[1]!, m: ids[2]!, l: ids[3]!, h: ids[4]! };
      this.materials.set(name, mat);
      ids.forEach((id, i) => { if (i > 0 && ids[i - 1] !== id && !this.darker.has(id)) this.darker.set(id, ids[i - 1]!); });
      for (const id of ids) if (!outline.has(id)) outline.set(id, mat.o);
    }
    for (const [name, hex] of Object.entries(source.colors ?? {})) this.colors.set(name, add(hex));
    if (this.hex.length > 256) throw new Error('Palette: 255色を超えています');
    this.rgb = new Uint8Array(256 * 3);
    this.hex.forEach((hex, i) => {
      if (i === 0) return;
      const n = parseInt(hex.slice(1), 16);
      this.rgb.set([(n >> 16) & 255, (n >> 8) & 255, n & 255], i * 3);
    });
    this.outlineOf = new Uint8Array(256);
    const fallback = outline.values().next().value ?? 1;
    for (let i = 1; i < 256; i++) this.outlineOf[i] = outline.get(i) ?? fallback;
  }

  get size(): number {
    return this.hex.length - 1;
  }

  /** 一段暗い色の番号。素材に属さない色と、いちばん暗い色はそのまま返す。 */
  darkerOf(index: number): number {
    return this.darker.get(index) ?? index;
  }

  material(name: string): Material {
    const mat = this.materials.get(name);
    if (!mat) throw new Error(`Palette: 未定義の素材 ${name}`);
    return mat;
  }

  /** `"skin.l"` 形式の素材色、または単色名を番号にする。 */
  index(ref: string): number {
    const direct = this.colors.get(ref);
    if (direct !== undefined) return direct;
    const [name, tone] = ref.split('.');
    if (name && tone && (TONES as readonly string[]).includes(tone)) return this.material(name)[tone as Tone];
    throw new Error(`Palette: 未定義の色 ${ref}`);
  }
}
