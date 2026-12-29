import { BIPED_CLIPS } from '../../engine/clips/biped.ts';
import { derive } from '../../engine/clips/derive.ts';
import { Z } from '../../engine/layer.ts';
import type { CharacterPack } from '../../engine/pack.ts';
import { arms, body, contacts, DIRECTIONS, dress, FLY_FEET, grid, head, headTop, layer, legs, lowered, mobCap, PROPORTIONS, SKIN, small, strand, tones, wings, type WingColumn } from './kit.ts';

/** フランドール・スカーレット（二次創作）: 枝と結晶の翼、横で結んだ髪、帽子。 */

const L = { H: 'hair', S: 'skin', R: 'red', W: 'cloth', Y: 'gemY', B: 'bear', K: 'branch' };
const HEAD = [
  '..HHHHHHH..',
  '.HHHHHHHHH.',
  'HHHHHHHHHHH',
  'HHHSHHHSHHH',
  'HHSSSHSSSHH',
  'HHSSSSSSSHH',
  'HHSSSSSSSHH',
  '.HHSSSSSHH.',
];
const CAP = ['...WWWWWWW...', '..WWWWWWWWW..', '.WWWWWWWWWWW.', '.RRRRRRRRRRR.', 'WWWWWWWWWWWWW'];
const DRESS = ['WWYWW', 'RWYWR', 'RWYWR', 'RRRRRRR', 'RRRRRRRRR', 'WWWWWWWWW'];
const K = 'branch';
/** 枝に、色の違う結晶が下がる */
const WINGS: readonly WingColumn[] = [[3, K, K], [4, K, K], [6, K, K, K, 'gemV'], [8, K, K, K, 'gemB', 'gemB'], [9, K, K, 'gemG', 'gemG'], [9, K, 'gemY', 'gemY', 'gemY'], [8, K, K, 'gemR', 'gemR']];
const PLUSH = ['B.B', 'BBB', 'BBB', 'BBB', 'B.B'];

export const flandre: CharacterPack = {
  assetId: 'fanart-flandre', version: '2.0.0',
  name: { ja: 'フランドール・スカーレット', en: 'Flandre Scarlet' },
  concept: { ja: '紅い館の妹', en: 'The younger sister of the scarlet manor' },
  structure: { ja: '人型・枝と結晶の翼・横結びの髪・帽子', en: 'Biped, branch-and-crystal wings, side ponytail, cap' },
  palette: {
    materials: {
      skin: SKIN, hair: tones('#f8d058'), red: tones('#d82c36'), cloth: tones('#f4f0f5'), branch: small('#66506e'), bear: small('#b87c48'), eye: small('#c0202c'),
      // 結晶は色数を抑えるため、影と明るい面だけを使う
      gemR: ['#c23a3a', '#c23a3a', '#ff5a5a', '#ff5a5a', '#ffffff'], gemY: ['#d8a820', '#d8a820', '#ffe04a', '#ffe04a', '#ffffff'], gemG: ['#3ca854', '#3ca854', '#6ee07a', '#6ee07a', '#ffffff'],
      gemB: ['#3484d0', '#3484d0', '#5ab8ff', '#5ab8ff', '#ffffff'], gemV: ['#8458c8', '#8458c8', '#b888ff', '#b888ff', '#ffffff'],
      fx: ['#a01f36', '#d8343f', '#f2685a', '#fff6c4'],
    },
    colors: { line: '#3a2226', white: '#ffffff', mouth: '#c2403c', blush: '#f6b49c', fxA: '#fff6c4', fxB: '#ffa23c', fxC: '#f2685a' },
  },
  directions: DIRECTIONS,
  clips: lowered({
    ...BIPED_CLIPS,
    idle: derive(BIPED_CLIPS.idle, { waves: [{ channel: 'wind', amp: 1, cycles: 1, phase: 0.1 }, { channel: 'flap', amp: 0.5, cycles: 1 }] }),
    fly: derive(BIPED_CLIPS.fly, { tracks: FLY_FEET, waves: [{ channel: 'flap', amp: 1.4, cycles: 2 }] }),
    jump: derive(BIPED_CLIPS.jump, { tracks: { flap: [0, 0, 2, 1, 3, -1.4, 5, 1, 6, -1, 9, 0.6, 11, 0] } }),
    cast: derive(BIPED_CLIPS.cast, { tracks: { flap: [0, 0, 10, 1.4, 11, -1.4, 14, -1, 17, 0] } }),
    'custom:plush': {
      id: 'custom:plush', frames: 28, loop: false,
      tracks: {
        // ぬいぐるみを抱え、ぎゅっと頬を寄せ、高い高いをして、また抱く
        extra: [0, 0, 2, 0, 3, 1, 25, 1, 26, 0],
        aN: [0, 8, 4, 52, 6, 60, 11, 58, 14, 104, 19, 100, 22, 56, 25, 48, 27, 8], bN: [0, 14, 4, 58, 7, 74, 11, 72, 14, 12, 19, 14, 22, 70, 25, 50, 27, 14],
        aF: [0, 10, 4, 56, 6, 64, 11, 62, 14, 112, 19, 108, 22, 60, 25, 52, 27, 10], bF: [0, 16, 4, 40, 7, 54, 11, 52, 14, 8, 19, 10, 22, 50, 25, 36, 27, 16],
        lean: [0, 0, 6, 2, 9, 3, 13, -2, 16, -2, 22, 2, 27, 0], headX: [0, 0, 7, 1, 11, 1, 14, 0], headY: [0, 0, 6, 1, 8, 2, 10, 1, 13, 0, 22, 2, 27, 0],
        crouch: [0, 0, 5, 1, 8, 2, 11, 3, 13, -1, 16, 0, 19, 1, 22, 2, 27, 0], y: [12, 0, 14, -3, 15, -4, 16, -2, 17, 0], fNx: [0, 0, 5, -2, 23, -2, 27, 0], fNy: [12, 0, 15, 3, 17, 0], fFy: [12, 0, 15, 2, 17, 0],
        flap: [0, 0, 7, 1, 11, 1, 14, -1.4, 17, 0.6, 20, -0.6, 23, 0], wind: [0, 0, 8, -1, 14, 2, 18, 0, 27, 0],
      },
      face: [[0, 'neutral'], [4, 'happy'], [7, 'blink'], [11, 'happy'], [14, 'talk'], [18, 'happy'], [21, 'blink'], [24, 'neutral']],
      events: { 13: ['takeoff'], 15: ['apex'], 17: ['land'] },
      fx: [{ kind: 'spark', start: 14, life: 5, x: 74, y: 44, size: 12, back: true }],
    },
  }),
  customNames: { 'custom:plush': { ja: 'ぬいぐるみを抱きしめる', en: 'Hug a plush bear' } },
  proportions: PROPORTIONS,
  contacts,
  build(ctx) {
    const { pose } = ctx, k = body(ctx), { hx, hy } = k, plush = pose.extra > 0.5;
    return [
      wings(k, WINGS),
      layer('back-hair', Z.headBack + 1, (p) => {
        for (const x of [-14, -10, 10, 14]) strand(p, { x: hx + x, y: hy + 14 }, ['hair', 'hair'], k.hair);
      }),
      ...legs(k, 'red', 'cloth'),
      dress(k, DRESS, L),
      ...head(k, HEAD, L),
      layer('side-tail', Z.face + 1, (p) => {
        strand(p, { x: hx - 24, y: hy + 4 }, ['red', 'hair', 'hair', 'hair', 'hair'], k.hair);
      }),
      mobCap(k, CAP, L),
      layer('cap-bow', Z.head + 4, (p) => grid(p, ['RR.RR', 'RRRRR', 'RR.RR'], L, hx + 14, headTop(k) + 2)),
      ...(plush ? [layer('plush', Z.limbNear - 3, (p) => {
        const x = k.c.x + 1, y = Math.min(k.handN.y, k.c.y + 10) - 9;
        grid(p, PLUSH, L, x, y);
        p.px(x - 3, y + 6, 'line'); p.px(x + 2, y + 6, 'line');
      })] : []),
      ...arms(k, ['cloth', 'skin', 'skin']),
    ];
  },
};
