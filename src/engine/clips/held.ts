import type { Clip } from '../motion.ts';
import type { MotionId } from '../types.ts';
import { BIPED_CLIPS } from './biped.ts';
import { derive } from './derive.ts';

/** 奥の手に長い物（杖・箒など）を持ち続ける人型の共通動作。`prop` が持ち物の傾き。 */
export const HELD_CLIPS: Record<MotionId, Clip> = {
  idle: derive(BIPED_CLIPS.idle, { tracks: { aF: [0, 46, 12, 43], bF: [0, 36, 12, 38], prop: [0, 3, 12, 5] } }),
  walk: derive(BIPED_CLIPS.walk, { tracks: { aF: [0, 58, 2, 48, 4, 36, 6, 46], bF: [0, 34, 4, 42], prop: [0, 8, 4, -2] } }),
  run: derive(BIPED_CLIPS.run, { tracks: { aF: [0, 74, 2, 62, 4, 50, 6, 62], bF: [0, 26, 4, 36], prop: [0, 34, 4, 28] } }),
  jump: derive(BIPED_CLIPS.jump, {
    tracks: { aF: [0, 46, 2, 30, 4, 78, 6, 90, 8, 80, 9, 44, 11, 46], bF: [0, 36], prop: [0, 3, 2, 12, 5, -14, 8, -6, 9, 10, 11, 3], wind: [0, 0, 4, 2, 7, -2, 11, 0] },
  }),
  fly: derive(BIPED_CLIPS.fly, { tracks: { aF: [0, 78, 6, 88], bF: [0, 16], prop: [0, 24, 6, 18], wind: [0, 9, 6, 7] } }),
  attack: derive(BIPED_CLIPS.attack, {
    tracks: {
      aF: [0, 46, 2, 100, 3, 128, 4, 100, 5, 70, 8, 62, 11, 46], bF: [0, 36, 3, 30, 5, 6, 8, 14, 11, 36],
      prop: [0, 3, 2, -34, 3, -52, 4, 34, 5, 82, 7, 88, 9, 40, 11, 3],
      aN: [0, 8, 3, 40, 5, -58, 8, -40, 11, 8], bN: [0, 14, 3, 40, 5, 10, 11, 14],
      extra: [0, 0, 3, 0, 5, 7, 8, 7, 10, 0], x: [0, 0, 3, -3, 4, 0, 5, 2, 8, 2, 11, 0],
    },
    fx: [
      { kind: 'slash', start: 4, life: 3, x: 54, y: 56, size: 30, angle: 6 },
      { kind: 'spark', start: 5, life: 4, x: 79, y: 66, size: 9 },
    ],
  }),
  cast: derive(BIPED_CLIPS.cast, {
    tracks: { aF: [0, 46, 4, 74, 10, 82, 11, 98, 14, 92, 17, 46], bF: [0, 36, 4, 30, 11, 12, 17, 36], prop: [0, 3, 4, -6, 10, -10, 11, 12, 14, 8, 17, 3] },
    fx: [
      { kind: 'charge', start: 3, life: 8, x: 71, y: 47, size: 14 },
      { kind: 'burst', start: 11, life: 6, x: 76, y: 46, size: 15 },
    ],
  }),
  hurt: derive(BIPED_CLIPS.hurt, { tracks: { aF: [0, 60, 1, 74, 3, 54, 5, 46], bF: [0, 36], prop: [0, -10, 1, -20, 3, -8, 5, 3] } }),
  victory: derive(BIPED_CLIPS.victory, {
    tracks: { aF: [0, 46, 2, 36, 4, 130, 7, 124, 14, 128, 17, 46], bF: [0, 36, 4, 14, 14, 16, 17, 36], prop: [0, 3, 4, 8, 9, 0, 14, 2, 17, 3], aN: [0, 8, 2, -30, 4, 70, 7, -30, 14, -34, 17, 8], bN: [0, 14, 7, 84, 14, 88, 17, 14] },
  }),
  emote: derive(BIPED_CLIPS.emote, { tracks: { aF: [0, 46, 4, 62, 12, 62, 15, 46], bF: [0, 36], prop: [0, 3, 5, 8, 8, -2, 11, 8, 15, 3], aN: [0, 8, 3, -88, 12, -88, 15, 8], bN: [0, 14, 3, -20, 5, -70, 7, -10, 9, -70, 11, -10, 15, 14] } }),
};
