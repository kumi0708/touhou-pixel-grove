import { BIPED_CLIPS } from '../../engine/clips/biped.ts';
import { derive } from '../../engine/clips/derive.ts';
import { Z } from '../../engine/layer.ts';
import type { CharacterPack } from '../../engine/pack.ts';
import { family, fine, FINE_PROPORTIONS, fineHead, fineWings, G, gown, shoes, slimArms, topOf, tress } from './fine.ts';
import { body, contacts, DIRECTIONS, FLY_FEET, layer, lowered, small } from './kit.ts';

/** フランドール・スカーレット（二次創作）: 枝と結晶の翼、横で結んだ髪、帽子。 */

const L = { H: 'hair', h: 'hairL', D: 'hairD', S: 'skin', s: 'skinD', C: 'cloth', c: 'clothL', q: 'clothD', W: 'cloth', w: 'clothD', R: 'red', r: 'redD', Y: 'gemY', B: 'bear', K: 'branch', 1: 'gemR', 3: 'gemG', 4: 'gemB', 5: 'gemV' };
// 帽子の中の髪は積まない
const HEAD = [
  '..............',
  '..............',
  '...HHHHHHHH...',
  '.HHHHHHHHHHDD.',
  'HHHhHHHHHHHHDD',
  'HHHHHHHHHHHHDD',
  'HHHHsHHHsHHsDD',
  'HHsSSHHsSHSSDD',
  'HHSSSSSSSSSSDD',
  'HHSSSSSSSSSSDD',
  '.HsSSSSSSSSsD.',
];
const CAP = [
  '.....CCCCCC.....',
  '...CCccCCCCCq...',
  '..CCcCCCCCCCCq..',
  '..CCCCCCCCCCqq..',
  '.RRRRRRRRRRRRrr.',
  'CWCWCWCWCWCWCWCw',
];
const DRESS = [
  '..WWYYWw..',
  '..RWYYWr..',
  '..RRYYRr..',
  '..RRRRRr..',
  '.RRRRRRrr.',
  '.RRrRRrRr.',
  'RRrRRRrRrr',
  'WWWWWWWWww',
];
const BACK_HAIR = ['HHDHHHHHHDHD', 'HHDDHHHHDDHD', 'HD.DH..HD.HD'];
const SIDE_TAIL = ['RR', 'hH', 'HH', 'HD', 'HD', 'HD', '.D'];
/** 右の翼。枝に、色の違う結晶が下がる */
const WING = [
  '......KKK',
  '....KKK11',
  '..KKKYY11',
  '.KK44YY11',
  'KK344YY..',
  'K5344....',
  '.53......',
  '.5.......',
];
const PLUSH = ['B..B', 'BBBB', 'BBBB', '.BB.', 'BBBB', '.BB.', 'B..B'];
/** 結晶は、明るい面と影の2色だけにして色数を抑える */
const gem = (shade: string, face: string): string[] => [shade, shade, face, face];

export const flandre: CharacterPack = {
  assetId: 'fanart-flandre', version: '3.0.0',
  name: { ja: 'フランドール・スカーレット', en: 'Flandre Scarlet' },
  concept: { ja: '紅い館の妹', en: 'The younger sister of the scarlet manor' },
  structure: { ja: '人型・枝と結晶の翼・横結びの髪・帽子', en: 'Biped, branch-and-crystal wings, side ponytail, cap' },
  palette: {
    materials: {
      ...family('hair', '#f9d45e', 0.28, 0.87), ...family('red', '#da2e38', 0.18), ...family('cloth', '#f5f1f7', 0.5, 0.9), ...family('skin', '#fde0c6', 0.3, 0.93),
      branch: gem('#4e3c54', '#6c5674'), bear: small('#b87c48'), eye: small('#da2e38'),
      gemR: gem('#c23a3a', '#ff5a5a'), gemY: gem('#d8a820', '#ffe04a'), gemG: gem('#3ca854', '#6ee07a'), gemB: gem('#3484d0', '#5ab8ff'), gemV: gem('#8458c8', '#b888ff'),
      fx: ['#a01f36', '#d8343f', '#f2685a', '#fff6c4'],
    },
    colors: { line: '#3a2226', white: '#ffffff', mouth: '#c2403c', blush: '#f8b4a0', fxA: '#fff6c4', fxB: '#ffa23c', fxC: '#f2685a' },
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
  }, 7),
  customNames: { 'custom:plush': { ja: 'ぬいぐるみを抱きしめる', en: 'Hug a plush bear' } },
  proportions: FINE_PROPORTIONS,
  contacts,
  build(ctx) {
    const { pose } = ctx, k = body(ctx), { hx } = k, top = topOf(k), plush = pose.extra > 0.5;
    return [
      fineWings(k, WING, L, 12, 25),
      layer('back-hair', Z.headBack + 1, (p) => tress(p, BACK_HAIR, L, hx, top + 10 * G, k.hair)),
      shoes(k, ['WW', 'Rr'], L),
      gown(k, DRESS, L),
      ...fineHead(k, HEAD, L),
      layer('side-tail', Z.face + 1, (p) => tress(p, SIDE_TAIL, L, hx - 23, top + 6 * G, k.hair)),
      layer('cap', Z.head + 2, (p) => fine(p, CAP, L, hx, top - 2 * G)),
      layer('cap-bow', Z.head + 4, (p) => fine(p, ['RR..RR', 'RRrrRr', 'RR..rr'], L, hx + 14, top + G)),
      ...(plush ? [layer('plush', Z.limbNear - 3, (p) => {
        const x = Math.round(k.c.x), y = Math.round(Math.min(k.handN.y, k.c.y + 10)) - 7;
        fine(p, PLUSH, L, x, y);
        p.px(x - 3, y + 5, 'line'); p.px(x + 2, y + 5, 'line');
      })] : []),
      ...slimArms(k, 'WS', ['WW', 'Ww'], L),
    ];
  },
};
