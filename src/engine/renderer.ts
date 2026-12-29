import { FrameCache } from './cache.ts';
import { drawFx } from './fx.ts';
import { LayerPainter, type Layer } from './layer.ts';
import { describeClip, evaluate, resolveFrame } from './motion.ts';
import { createContext, type CharacterPack } from './pack.ts';
import { Palette } from './palette.ts';
import { PixelBuffer } from './pixel-buffer.ts';
import { hashString } from './prng.ts';
import { CELL, type Direction, type MotionDescription, type PixelSpriteEngine, type RenderInput } from './types.ts';

export type EngineStats = { drawCount: number; composeCount: number; shapeCount: number; lastLayers: number };

/**
 * 描画順の決定 → ポーズ評価 → レイヤー合成 → FX → 出力 を担当する。
 * 内部の作業面は使い回し、フレームごとに canvas を作らない。
 */
export class SpriteEngine implements PixelSpriteEngine {
  readonly cache: FrameCache;
  readonly stats: EngineStats = { drawCount: 0, composeCount: 0, shapeCount: 0, lastLayers: 0 };
  private readonly packs = new Map<string, CharacterPack>();
  private readonly palettes = new Map<string, Palette>();
  private readonly painter = new LayerPainter();

  constructor(packs: Iterable<CharacterPack> = [], cacheBytes?: number) {
    this.cache = new FrameCache(cacheBytes);
    for (const pack of packs) this.register(pack);
  }

  register(pack: CharacterPack): void {
    if (this.packs.has(pack.assetId)) throw new Error(`素材IDが重複しています: ${pack.assetId}`);
    this.packs.set(pack.assetId, pack);
    this.palettes.set(pack.assetId, new Palette(pack.palette));
  }

  get assetIds(): string[] {
    return [...this.packs.keys()];
  }

  has(assetId: string): boolean {
    return this.packs.has(assetId);
  }

  pack(assetId: string): CharacterPack {
    const pack = this.packs.get(assetId);
    if (!pack) throw new Error(`未登録の素材です: ${assetId}`);
    return pack;
  }

  palette(assetId: string): Palette {
    this.pack(assetId);
    return this.palettes.get(assetId)!;
  }

  describe(assetId: string, motion: string, direction: Direction = 'east'): MotionDescription {
    return describeClip(this.clip(assetId, motion), direction);
  }

  clip(assetId: string, motion: string) {
    const clip = this.pack(assetId).clips[motion];
    if (!clip) throw new Error(`${assetId} に未登録のモーションです: ${motion}`);
    return clip;
  }

  supports(assetId: string, direction: Direction): boolean {
    return this.pack(assetId).directions[direction] !== 'unsupported';
  }

  /** レイヤー一覧を奥から順に返す（FXを含む）。 */
  layers(input: RenderInput): Layer[] {
    const pack = this.pack(input.assetId);
    if (!this.supports(input.assetId, input.direction)) {
      throw new Error(`${input.assetId} は向き ${input.direction} に未対応です`);
    }
    const clip = this.clip(input.assetId, input.motion);
    const frame = resolveFrame(clip, Math.floor(input.frame));
    const pose = evaluate(clip, frame);
    const list = pack.build(createContext(clip, pose, frame, input.direction));
    if (input.showFx) {
      const seed = (input.seed ^ hashString(`${input.assetId}/${input.motion}`)) >>> 0;
      for (const cue of clip.fx ?? []) {
        let elapsed = frame - cue.start;
        if (clip.loop && elapsed < 0) elapsed += clip.frames;
        if (elapsed < 0 || elapsed >= cue.life) continue;
        const t = (elapsed + 0.5) / cue.life;
        list.push({
          name: `fx:${cue.kind}`, z: cue.back ? 0 : 90, kind: 'fx', outline: false,
          draw: (p) => drawFx(p, cue, t, seed, cue.follow ? Math.round(pose.x) : 0, cue.follow ? Math.round(pose.y) : 0),
        });
      }
    }
    return list
      .filter((l) => input.showFx || l.kind !== 'fx')
      .map((layer, order) => ({ layer, order }))
      .sort((a, b) => a.layer.z - b.layer.z || a.order - b.order)
      .map((e) => e.layer);
  }

  /** キャッシュを通さずにパレット番号バッファを作る。書き出しとテストの基準。 */
  compose(input: RenderInput): PixelBuffer {
    const palette = this.palette(input.assetId);
    const out = new PixelBuffer(CELL, CELL);
    const mirror = input.direction === 'west';
    const list = this.layers(input);
    this.painter.shapeCount = 0;
    for (const layer of list) {
      this.painter.begin(palette, mirror);
      layer.draw(this.painter);
      if (layer.outline !== false) this.painter.outline();
      // FXは意図的に端で消えることがあるため、見切れ検査の対象から外す
      if (layer.kind === 'fx') this.painter.buffer.clipped = 0;
      out.composite(this.painter.buffer);
    }
    this.stats.composeCount++;
    this.stats.shapeCount = this.painter.shapeCount;
    this.stats.lastLayers = list.length;
    return out;
  }

  /** キャッシュ済みのRGBAを返す。 */
  frame(input: RenderInput): Uint8ClampedArray<ArrayBuffer> {
    const pack = this.pack(input.assetId);
    const frame = resolveFrame(this.clip(input.assetId, input.motion), Math.floor(input.frame));
    const key = `${input.assetId}/${pack.version}/${input.motion}/${frame}/${input.direction}/${input.showFx ? 1 : 0}/${input.seed}`;
    const hit = this.cache.get(key);
    if (hit) return hit;
    const rgba = this.compose({ ...input, frame }).toRgba(this.palette(input.assetId).rgb);
    this.cache.set(key, rgba);
    return rgba;
  }

  render(target: CanvasRenderingContext2D, input: RenderInput): void {
    target.imageSmoothingEnabled = false;
    target.putImageData(new ImageData(this.frame(input), CELL, CELL), 0, 0);
    this.stats.drawCount++;
  }

  /**
   * Pixel Grove と同じ「フレーム番号を渡すとcanvasが返る」形のアダプタ（独自実装）。
   * canvasは最初の1枚を使い回す。
   */
  createSprite(input: Omit<RenderInput, 'frame'>): (frame: number) => HTMLCanvasElement {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = CELL;
    const ctx = canvas.getContext('2d')!;
    return (frame) => {
      this.render(ctx, { ...input, frame });
      return canvas;
    };
  }
}
