import { BIPED_CLIPS } from '../../engine/clips/biped.ts';
import { derive } from '../../engine/clips/derive.ts';
import { Z } from '../../engine/layer.ts';
import type { CharacterPack } from '../../engine/pack.ts';
import { arms, B, body, contacts, DIRECTIONS, dress, FLY_FEET, grid, head, headTop, layer, legs, lowered, PROPORTIONS, SKIN, small, strand, tones, wings, type WingColumn } from './kit.ts';

/** チルノ（二次創作）: 氷の羽、青いリボン、ぎざぎざの裾。 */

const L = { H: 'hair', S: 'skin', B: 'blue', W: 'cloth', R: 'red', I: 'ice', K: 'knot' };
const HEAD = [
  '..HHHHHHH..',
  '.HHHHHHHHH.',
  'HHHHHHHHHHH',
  'HHSHHSHHSHH',
  'HHSSHSSHSHH',
  'HHSSSSSSSHH',
  'HHSSSSSSSHH',
  '.HHSSSSSHH.',
];
const RIBBON = ['BBB.......BBB', 'BBBBBKKKBBBBB', 'BBBBBBBBBBBBB', 'BB.........BB'];
const DRESS = ['WWRWW', 'BRRRB', 'BBRBB', 'BBBBBBB', 'BBBBBBBBB', 'WBWBWBWBW'];
const I = 'ice';
/** 上・中・下へ伸びる3枚の氷 */
const WINGS: readonly WingColumn[] = [
  [3, I, I], [5, I, I, I, I], [7, I, I, I, I, I, I], [8, I, I, '', I, I, '', I, I], [9, I, I, '', '', I, I, '', '', I, I], [10, I, I, '', '', '', I, '', '', '', I, I],
];

export const cirno: CharacterPack = {
  assetId: 'fanart-cirno', version: '2.0.0',
  name: { ja: 'チルノ', en: 'Cirno' },
  concept: { ja: '湖の氷精', en: 'The ice fairy of the lake' },
  structure: { ja: '人型・硬い氷の羽・大きなリボン', en: 'Biped, rigid ice wings, large ribbon' },
  palette: {
    materials: {
      skin: SKIN, hair: tones('#74c6ee'), blue: tones('#2f62cc'), knot: small('#264fa8'), cloth: tones('#eef2fa'), ice: tones('#b8ecfa', 0.5, 0.84), red: tones('#dc2f38'), eye: small('#2650b4'),
      fx: ['#6cc0e8', '#a8e8fa', '#e0fcff', '#ffffff'],
    },
    colors: { line: '#24305c', white: '#ffffff', mouth: '#c2403c', blush: '#f8b4a4', fxA: '#ffffff', fxB: '#b8f0ff', fxC: '#6cc0e8' },
  },
  directions: DIRECTIONS,
  clips: lowered({
    ...BIPED_CLIPS,
    idle: derive(BIPED_CLIPS.idle, { waves: [{ channel: 'wind', amp: 1, cycles: 1, phase: 0.1 }, { channel: 'flap', amp: 0.5, cycles: 2 }] }),
    fly: derive(BIPED_CLIPS.fly, { tracks: { aN: [0, -40, 6, -52], aF: [0, 60, 6, 70], ...FLY_FEET } }),
    'custom:icepillar': {
      id: 'custom:icepillar', frames: 28, loop: false,
      tracks: {
        // 地面に手をかざして氷の柱を育て、肘を預けて得意げに胸を張る
        crouch: [0, 0, 3, 5, 7, 5, 12, 1, 14, 0, 16, 1, 18, 0, 27, 0], lean: [0, 0, 4, 5, 8, 5, 13, 0, 16, -2, 21, -1, 27, 0],
        aN: [0, 8, 3, 40, 7, 46, 12, 84, 14, 30, 16, -34, 22, -30, 27, 8], bN: [0, 14, 3, 10, 12, 8, 16, 84, 22, 84, 27, 14],
        aF: [0, 10, 3, 50, 7, 58, 12, 96, 16, 84, 23, 84, 27, 10], bF: [0, 16, 3, 10, 12, 4, 16, 10, 23, 10, 27, 16],
        fNx: [0, 0, 4, -3, 23, -3, 27, 0],
        extra: [0, 0, 4, 0, 12, 1, 23, 1, 26, 0], headX: [0, 0, 14, 0, 17, 1, 22, 1, 27, 0], headY: [0, 0, 5, 2, 8, 2, 13, 0, 27, 0], flap: [0, 0, 8, -1, 13, 1.6, 16, -1, 19, 1, 22, 0, 27, 0],
      },
      face: [[0, 'neutral'], [3, 'focus'], [13, 'happy'], [19, 'blink'], [20, 'happy'], [25, 'neutral']],
      fx: [{ kind: 'charge', start: 1, life: 5, x: 66, y: 72, size: 11 }, { kind: 'spark', start: 13, life: 6, x: 76, y: 46, size: 11 }],
    },
  }),
  customNames: { 'custom:icepillar': { ja: '氷の柱をつくる', en: 'Grow an ice pillar' } },
  proportions: PROPORTIONS,
  contacts,
  build(ctx) {
    const { pose } = ctx, k = body(ctx), { hx, hy } = k, lag = k.hair[1]!;
    const tall = Math.round(Math.max(0, pose.extra) * 6);
    return [
      wings(k, WINGS),
      layer('ribbon', Z.headBack, (p) => grid(p, RIBBON, L, hx + lag.x * 0.4, headTop(k) - 2 * B + lag.y * 0.4)),
      layer('back-hair', Z.headBack + 1, (p) => {
        for (const x of [-14, -10, 10, 14]) strand(p, { x: hx + x, y: hy + 14 }, ['hair', 'hair'], k.hair);
      }),
      ...legs(k, 'blue', 'skin'),
      dress(k, DRESS, L),
      ...head(k, HEAD, L),
      ...(tall > 0 ? [layer('ice-pillar', Z.limbNear - 3, (p) => {
        const rows = Array.from({ length: tall }, (_, i) => (i === 0 && tall > 1 ? '.II.' : 'IIII'));
        grid(p, rows, L, 73, 80 - tall * B);
      })] : []),
      ...arms(k, ['cloth', 'skin', 'skin']),
    ];
  },
};
