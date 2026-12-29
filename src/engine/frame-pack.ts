import type { Clip } from './motion.ts';
import type { CharacterPack, DirectionSupport, Localized } from './pack.ts';
import { CELL, type FrameEvent } from './types.ts';

/**
 * 許諾済みの画像素材を取り込むための形式。tools/import-sheet.mjs が
 * スプライトシートPNGから生成する。各フレームはパレット番号のRLE（[番号, 長さ, ...]）。
 */
export type FramePackData = {
  assetId: string;
  version: string;
  name: Localized;
  palette: string[];
  directions: { west: DirectionSupport };
  motions: Record<string, { loop: boolean; frames: number[][]; events?: Record<number, FrameEvent[]>; rootMotion?: number[] }>;
};

/** 描画済みフレームをエンジンの1レイヤーとして扱うパックに変換する。 */
export function createFramePack(data: FramePackData): CharacterPack {
  const colors = Object.fromEntries(data.palette.map((hex, i) => [`c${i + 1}`, hex]));
  const clips: Record<string, Clip> = {};
  const decoded = new Map<string, Uint8Array[]>();
  for (const [id, motion] of Object.entries(data.motions)) {
    clips[id] = {
      id, frames: motion.frames.length, loop: motion.loop, tracks: {},
      ...(motion.events ? { events: motion.events } : {}), ...(motion.rootMotion ? { rootMotion: motion.rootMotion } : {}),
    };
    decoded.set(id, motion.frames.map((runs) => {
      const px = new Uint8Array(CELL * CELL);
      let at = 0;
      for (let i = 0; i < runs.length; i += 2) {
        px.fill(runs[i]!, at, at + runs[i + 1]!);
        at += runs[i + 1]!;
      }
      if (at !== px.length) throw new Error(`${data.assetId}/${id}: フレームの画素数が不正です`);
      return px;
    }));
  }
  const first = data.palette[0]!;
  return {
    assetId: data.assetId, version: data.version, name: data.name,
    concept: data.name, structure: { ja: '取り込み済み画像素材', en: 'Imported image asset' },
    palette: { materials: { base: [first, first, first, first] }, colors },
    directions: { east: 'native', west: data.directions.west, front: 'unsupported', back: 'unsupported' },
    clips,
    customNames: Object.fromEntries(Object.keys(clips).filter((id) => id.startsWith('custom:')).map((id) => [id, { ja: id.slice(7), en: id.slice(7) }])),
    build: ({ clip, frame }) => [{
      name: 'image', z: 40, kind: 'body', outline: false,
      draw: (p) => {
        const px = decoded.get(clip.id)![frame]!;
        for (let i = 0; i < px.length; i++) if (px[i]) p.px(i % CELL, Math.floor(i / CELL), `c${px[i]}`);
      },
    }],
  };
}
