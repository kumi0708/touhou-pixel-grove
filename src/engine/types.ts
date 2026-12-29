/** エンジン全体で共有する型。描画環境（DOM / Node）に依存しない。 */

export const CELL = 96;
export const PIVOT_X = 48;
export const PIVOT_Y = 80;
export const FPS = 12;

export const MOTION_IDS = [
  'idle', 'walk', 'run', 'jump', 'fly', 'attack', 'cast', 'hurt', 'victory', 'emote',
] as const;

export type MotionId = (typeof MOTION_IDS)[number];
export type CustomMotionId = `custom:${string}`;
export type Direction = 'front' | 'east' | 'west' | 'back';

export type FrameEvent =
  | 'footL' | 'footR' | 'takeoff' | 'apex' | 'land' | 'impact' | 'release' | 'done';

export type RenderInput = {
  assetId: string;
  motion: MotionId | string;
  frame: number;
  direction: Direction;
  seed: number;
  showFx: boolean;
};

export type MotionDescription = {
  frames: number;
  fps: number;
  loop: boolean;
  events: Record<number, string[]>;
};

export interface PixelSpriteEngine {
  render(target: CanvasRenderingContext2D, input: RenderInput): void;
  describe(assetId: string, motion: string): MotionDescription;
}

/** 5段階の素材色。o=輪郭 d=影 m=基本 l=明 h=ハイライト */
export type Tone = 'o' | 'd' | 'm' | 'l' | 'h';

export type Point = { x: number; y: number };
