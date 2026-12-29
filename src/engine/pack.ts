import type { Layer } from './layer.ts';
import type { PaletteSource } from './palette.ts';
import type { Clip, Pose } from './motion.ts';
import { followThrough } from './motion.ts';
import type { Direction } from './types.ts';

export type Localized = { ja: string; en: string };

/**
 * 向きへの対応方法。
 *  native      : 基準として描いた向き
 *  mirror      : 左右対称なので反転で成立する
 *  asymmetric  : 反転に加え、持ち物などを左右で描き分ける
 *  unsupported : 未制作（UIで選択不可にする）
 */
export type DirectionSupport = 'native' | 'mirror' | 'asymmetric' | 'unsupported';

export type BuildContext = {
  pose: Pose;
  clip: Clip;
  frame: number;
  facing: Direction;
  follow: (
    anchor: (pose: Pose) => { x: number; y: number },
    options: Parameters<typeof followThrough>[3],
  ) => { x: number; y: number }[];
};

export type GroundContact = { part: string; x: number; y: number };

/** 描画パック。オリジナル素材と、許諾を確認した素材だけがこの形で登録される。 */
export type CharacterPack = {
  assetId: string;
  /** 見た目が変わる修正をしたら必ず上げる（キャッシュキーに含まれる） */
  version: string;
  name: Localized;
  concept: Localized;
  structure: Localized;
  palette: PaletteSource;
  directions: Record<Direction, DirectionSupport>;
  clips: Record<string, Clip>;
  /** custom:<id> の表示名 */
  customNames: Record<string, Localized>;
  /** 頭身の計測に使う、待機0フレーム目の頭頂・首・接地のy座標 */
  proportions?: { headTop: number; neck: number; ground: number };
  build: (ctx: BuildContext) => Layer[];
  /** そのポーズで地面に触れている点（ローカル座標）。足滑りの検査に使う */
  contacts?: (pose: Pose) => GroundContact[];
};

export function createContext(clip: Clip, pose: Pose, frame: number, facing: Direction): BuildContext {
  return { pose, clip, frame, facing, follow: (anchor, options) => followThrough(clip, frame, anchor, options) };
}
