import type { Clip, Track } from '../motion.ts';
import type { MotionId } from '../types.ts';

/** 歩行: 接地中は毎フレーム3pxずつ後ろへ送る。前進3px/フレームと正確に打ち消し合う。 */
const WALK_X = [6, 3, 0, -3, -6, -4, 1, 5];
const WALK_LIFT = [0, 0, 0, 0, 0, 3, 5, 3];
/** 走行: 接地3フレーム（6px/フレーム）、3・7フレーム目は両足が離れる空中相 */
const RUN_X = [7, 1, -5, -9, -10, -4, 3, 8];
const RUN_LIFT = [0, 0, 0, 4, 8, 9, 7, 3];

/** 腰幅ぶんの偏りを HIP で打ち消し、左右どちらの接地でも歩幅が等しくなるようにする。 */
const HIP = 3;
const cycle = (values: readonly number[], shift = 0, offset = 0): Track =>
  values.flatMap((_, i) => [i, values[(i + shift) % values.length]! + offset]);

export const BIPED_CLIPS: Record<MotionId, Clip> = {
  idle: {
    id: 'idle', frames: 24, loop: true,
    tracks: {
      crouch: [0, 0, 12, 1.4], headY: [2, 0, 14, 0.8],
      aN: [0, 8, 12, 3], bN: [0, 14, 12, 20], aF: [0, 10, 12, 5], bF: [0, 16, 12, 22],
    },
    waves: [{ channel: 'wind', amp: 1, cycles: 1, phase: 0.1 }],
    face: [[0, 'neutral'], [17, 'blink'], [19, 'neutral']],
  },
  walk: {
    id: 'walk', frames: 8, loop: true, ease: 'linear',
    tracks: {
      fNx: cycle(WALK_X, 0, HIP), fNy: cycle(WALK_LIFT), fFx: cycle(WALK_X, 4, -HIP), fFy: cycle(WALK_LIFT, 4),
      crouch: [0, 1, 1, 1, 2, 0, 3, -0.6, 4, 1, 5, 1, 6, 0, 7, -0.6],
      lean: [0, 1.4], headY: [0, 0, 1, 0.8, 3, 0, 5, 0.8, 7, 0],
      aN: [0, -32, 2, 0, 4, 34, 6, 0], bN: [0, 12, 4, 26], aF: [0, 36, 2, 2, 4, -30, 6, 2], bF: [0, 26, 4, 12],
      wind: [0, 2, 2, 3, 4, 2, 6, 3],
    },
    events: { 0: ['footR'], 4: ['footL'] },
    rootMotion: [3, 3, 3, 3, 3, 3, 3, 3],
  },
  run: {
    id: 'run', frames: 8, loop: true, ease: 'linear',
    tracks: {
      fNx: cycle(RUN_X, 0, HIP), fNy: cycle(RUN_LIFT), fFx: cycle(RUN_X, 4, -HIP), fFy: cycle(RUN_LIFT, 4),
      crouch: [0, 1, 1, 2.4, 2, 0, 3, -2, 4, 1, 5, 2.4, 6, 0, 7, -2],
      lean: [0, 5], headY: [0, 0, 1, 1, 2, 1, 3, -1, 4, 0, 5, 1, 6, 1, 7, -1],
      aN: [0, -62, 2, -10, 4, 58, 6, 10], bN: [0, 70, 4, 82], aF: [0, 60, 2, 10, 4, -60, 6, -10], bF: [0, 82, 4, 70],
      wind: [0, 6, 2, 7, 4, 6, 6, 7],
    },
    face: [[0, 'focus']],
    events: { 0: ['footR'], 4: ['footL'] },
    rootMotion: [6, 6, 6, 6, 6, 6, 6, 6],
    fx: [
      { kind: 'dust', start: 1, life: 3, x: 38, y: 79, size: 9, back: true },
      { kind: 'dust', start: 5, life: 3, x: 40, y: 79, size: 9, back: true },
    ],
  },
  jump: {
    id: 'jump', frames: 12, loop: false,
    tracks: {
      y: [0, 0, 2, 0, 3, -4, 4, -9, 5, -12, 6, -13, 7, -10, 8, -5, 9, 0, 11, 0],
      crouch: [0, 0, 1, 3, 2, 5, 3, -1, 5, 0, 8, -1, 9, 5, 10, 2, 11, 0],
      lean: [0, 0, 2, 3, 3, 1, 6, 0, 9, 3, 11, 0],
      headY: [0, 0, 2, 1, 3, 0, 9, 2, 10, 1, 11, 0],
      fNx: [2, 0, 3, -3, 5, 3, 6, 4, 8, 2, 9, 0], fNy: [3, 0, 5, 4, 6, 5, 7, 3, 8, 0],
      fFx: [2, 0, 3, -4, 5, -3, 6, -3, 8, -1, 9, 0], fFy: [3, 0, 5, 2, 6, 3, 7, 2, 8, 0],
      aN: [0, 8, 2, 40, 3, -40, 5, -104, 6, -112, 8, -84, 9, -30, 11, 8], bN: [0, 14, 3, -20, 6, -24, 9, 0, 11, 14],
      aF: [0, 10, 2, -45, 3, 70, 5, 108, 6, 112, 8, 90, 9, 34, 11, 10], bF: [0, 16, 3, 20, 11, 16],
      wind: [0, 0, 4, 1, 7, -1, 11, 0],
    },
    face: [[0, 'neutral'], [1, 'focus'], [4, 'happy'], [9, 'focus'], [10, 'neutral']],
    events: { 3: ['takeoff'], 6: ['apex'], 9: ['land'] },
    fx: [
      { kind: 'dust', start: 3, life: 3, x: 48, y: 79, size: 13, back: true },
      { kind: 'dust', start: 9, life: 3, x: 48, y: 79, size: 17 },
    ],
  },
  fly: {
    id: 'fly', frames: 12, loop: true,
    tracks: {
      y: [0, -9, 6, -12], lean: [0, 5], crouch: [0, 0],
      fNx: [0, -5, 6, -6], fNy: [0, 3, 6, 2], fFx: [0, -8, 6, -6], fFy: [0, 5, 6, 7],
      aN: [0, -48, 6, -62], bN: [0, -12], aF: [0, 72, 6, 84], bF: [0, 12],
      headY: [2, 0, 8, 1], wind: [0, 6, 6, 5],
    },
    waves: [{ channel: 'flap', amp: 1, cycles: 3 }],
    face: [[0, 'neutral'], [9, 'blink'], [10, 'neutral']],
  },
  attack: {
    id: 'attack', frames: 12, loop: false,
    tracks: {
      x: [0, 0, 3, -2, 4, 2, 5, 4, 8, 4, 11, 0],
      crouch: [0, 0, 3, 3, 5, 2, 8, 2, 11, 0],
      lean: [0, 0, 3, -4, 4, 4, 5, 8, 7, 7, 11, 0],
      headX: [0, 0, 4, -2, 5, 0], headY: [0, 0, 5, 2, 8, 1, 11, 0],
      fNx: [0, 0, 3, 2, 5, -4, 8, -4, 11, 0], fFx: [0, 0, 3, 0, 4, 4, 5, 6, 8, 6, 10, 2, 11, 0], fFy: [2, 0, 3, 3, 4, 2, 5, 0, 8, 0, 9, 2, 11, 0],
      aN: [0, 8, 2, -80, 3, -105, 4, 40, 5, 82, 7, 78, 11, 8], bN: [0, 14, 3, 60, 5, 4, 8, 10, 11, 14],
      aF: [0, 10, 3, 60, 5, -40, 8, -30, 11, 10], bF: [0, 16, 3, 50, 5, 40, 11, 16],
      wind: [0, 0, 3, -2, 5, 6, 8, 2, 11, 0],
    },
    face: [[0, 'focus'], [9, 'neutral']],
    events: { 5: ['impact'] },
    fx: [{ kind: 'spark', start: 5, life: 4, x: 74, y: 56, size: 11 }],
  },
  cast: {
    id: 'cast', frames: 18, loop: false,
    tracks: {
      crouch: [0, 0, 4, 2, 10, 3, 11, -1, 13, 0],
      lean: [0, 0, 4, -2, 10, -4, 11, 4, 14, 3, 17, 0],
      headY: [0, 0, 10, 1, 11, -1, 14, 0],
      aN: [0, 8, 4, 52, 10, 44, 11, 98, 14, 94, 17, 8], bN: [0, 14, 4, 50, 10, 60, 11, 0, 14, 4, 17, 14],
      aF: [0, 10, 4, 62, 10, 54, 11, 104, 14, 100, 17, 10], bF: [0, 16, 4, 46, 10, 56, 11, 0, 14, 4, 17, 16],
      fNx: [0, 0, 4, -3, 14, -3, 17, 0], fFx: [0, 0, 4, 3, 14, 3, 17, 0],
      charge: [3, 0, 10, 1, 11, 0], burst: [10, 0, 17, 1],
      wind: [0, 0, 4, -1, 10, -2, 11, 7, 14, 4, 17, 0],
    },
    face: [[0, 'neutral'], [2, 'focus'], [11, 'talk'], [14, 'happy'], [16, 'neutral']],
    events: { 11: ['release'] },
    fx: [
      { kind: 'charge', start: 3, life: 8, x: 66, y: 57, size: 13 },
      { kind: 'burst', start: 11, life: 6, x: 72, y: 54, size: 18 },
    ],
  },
  hurt: {
    id: 'hurt', frames: 6, loop: false, ease: 'linear',
    tracks: {
      x: [0, -2, 1, -5, 2, -5, 3, -3, 4, -1, 5, 0],
      lean: [0, -5, 1, -8, 2, -6, 3, -2, 4, 1, 5, 0],
      crouch: [0, 1, 1, 2, 2, 3, 3, 3, 4, 1, 5, 0],
      headY: [0, 0, 1, 1, 2, 2, 3, 1, 5, 0],
      fNx: [0, 1, 1, 4, 2, 4, 3, 2, 5, 0], fFx: [0, 5, 1, 8, 2, 7, 3, 3, 5, 0], fFy: [0, 3, 1, 4, 2, 1, 3, 0],
      aN: [0, 60, 1, 88, 2, 70, 3, 40, 5, 8], bN: [0, 30, 5, 14],
      aF: [0, 80, 1, 105, 2, 80, 3, 46, 5, 10], bF: [0, 30, 5, 16],
      wind: [0, -4, 1, -5, 2, -2, 3, 2, 5, 0],
    },
    face: [[0, 'hurt'], [4, 'neutral']],
    events: { 0: ['impact'] },
    fx: [{ kind: 'spark', start: 0, life: 3, x: 63, y: 48, size: 10 }],
  },
  victory: {
    id: 'victory', frames: 18, loop: false,
    tracks: {
      y: [0, 0, 2, 0, 3, -5, 4, -8, 5, -8, 6, -4, 7, 0, 17, 0],
      crouch: [0, 0, 1, 3, 2, 4, 3, -1, 6, 0, 7, 4, 9, 0, 11, 1, 13, 0, 14, 1, 17, 0],
      lean: [0, 0, 7, 2, 9, -1, 14, -1, 17, 0],
      headX: [8, 0, 10, 1, 14, 1, 17, 0], headY: [0, 0, 7, 2, 9, 0, 11, 1, 13, 0],
      fNy: [2, 0, 4, 4, 6, 2, 7, 0], fFy: [2, 0, 4, 6, 6, 2, 7, 0], fFx: [2, 0, 4, 2, 7, 3, 14, 3, 17, 0], fNx: [2, 0, 7, -3, 14, -3, 17, 0],
      aN: [0, 8, 2, 30, 4, -100, 7, -40, 14, -36, 17, 8], bN: [0, 14, 4, -30, 7, 84, 14, 88, 17, 14],
      aF: [0, 10, 2, -20, 4, 112, 7, 118, 9, 126, 11, 118, 13, 126, 14, 122, 17, 10], bF: [0, 16, 4, 20, 14, 24, 17, 16],
      wind: [0, 0, 4, 1, 7, -2, 9, 1, 17, 0],
    },
    face: [[0, 'neutral'], [2, 'happy'], [16, 'neutral']],
    events: { 3: ['takeoff'], 5: ['apex'], 7: ['land'] },
    fx: [
      { kind: 'dust', start: 7, life: 3, x: 48, y: 79, size: 14, back: true },
      { kind: 'spark', start: 8, life: 6, x: 48, y: 30, size: 26, back: true },
    ],
  },
  emote: {
    id: 'emote', frames: 16, loop: false,
    tracks: {
      crouch: [0, 0, 3, 1, 5, 0, 7, 1, 9, 0, 11, 1, 15, 0],
      lean: [0, 0, 4, 2, 12, 2, 15, 0], headX: [0, 0, 5, 1, 7, 2, 9, 1, 11, 2, 15, 0],
      aF: [0, 10, 3, 104, 12, 104, 15, 10], bF: [0, 16, 3, 20, 5, 62, 7, 14, 9, 62, 11, 14, 13, 40, 15, 16],
      aN: [0, 8, 4, -36, 12, -36, 15, 8], bN: [0, 14, 4, 84, 12, 84, 15, 14],
      wind: [0, 0, 5, 1, 8, -1, 11, 1, 15, 0],
    },
    face: [[0, 'neutral'], [2, 'happy'], [6, 'talk'], [8, 'happy'], [13, 'blink'], [14, 'neutral']],
    fx: [{ kind: 'note', start: 4, life: 8, x: 74, y: 40, size: 14 }],
  },
};
