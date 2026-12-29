import { BIPED_CLIPS } from '../../engine/clips/biped.ts';
import { derive } from '../../engine/clips/derive.ts';
import { Z } from '../../engine/layer.ts';
import type { CharacterPack } from '../../engine/pack.ts';
import { family, fine, FINE_PROPORTIONS, fineHead, fineWings, fit, G, gown, shoes, slimArms, topOf, tress } from './fine.ts';
import { body, contacts, DIRECTIONS, FLY_FEET, layer, lowered, small } from './kit.ts';

/** レミリア・スカーレット（二次創作）: こうもりの翼、柔らかい帽子、日傘。 */

const L = { H: 'hair', h: 'hairL', D: 'hairD', S: 'skin', s: 'skinD', C: 'pink', c: 'pinkL', q: 'pinkD', R: 'red', r: 'redD', W: 'lace', w: 'laceD', V: 'wing', v: 'wingL', E: 'wingD', O: 'wood' };
// 帽子の中の髪は積まない
const HEAD = [
  '..............',
  '..............',
  '...HHHHHHHH...',
  '.HHHHHHHHHHDD.',
  'HHHhHHHHHHHHDD',
  'HHHHHHHHHHHHDD',
  'HHHsHHsHHHHsDD',
  'HHSSHsSSHsSSDD',
  'HHSSSSSSSSSSDD',
  'HHSSSSSSSSSSDD',
  'HHsSSSSSSSSsDD',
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
  '..CCRRCq..',
  '..CRRRRq..',
  '..CCRRCq..',
  '..CCCCCq..',
  '.CcCCCCqq.',
  '.CCqCCqCq.',
  'CCqCCCqCqq',
  'RCRCRCRCRC',
];
const BACK_HAIR = ['HHDHHHHHHDHD', 'HHDDHHHHDDHD', 'HD.DH..HD.HD'];
/** 右の翼。上端に骨、下端がぎざぎざの膜 */
const WING = [
  '.....E..',
  '....EEE.',
  '...EEVEE',
  '..EEvVVE',
  '.EEvVVVV',
  'EEvVVVVV',
  'EVVVVEVV',
  'VVVEV.VV',
  '.VV.V..V',
  '..V.....',
];
/** 開いた日傘。骨の位置が違う2枚を交互に出して、回っているように見せる */
const CANOPY = [
  [
    '..........Ww..........',
    '.......WWWRRWWw.......',
    '....WWWRWWRRWWRWWw....',
    '..WWWRWWWWRRWWWWRWWw..',
    '.WWWRWWWWWRRWWWWWRWWw.',
    'WWWRWWWWWWRRWWWWWWRWWw',
    'RR.RRRR.RRRRRR.RRRR.RR',
  ],
  [
    '..........Ww..........',
    '.......WRWWWWRw.......',
    '....RWWRWWWWWWRWWR....',
    '..WRWWRWWWWWWWWRWWRw..',
    '.WRWWWRWWWWWWWWRWWWRw.',
    'WRWWWRWWWWWWWWWWRWWWRw',
    'R.RRRRRR.RRRR.RRRRRR.R',
  ],
] as const;
const FURLED = ['.W.', 'WRw', 'WRw', 'WRw', 'WRw'];

export const remilia: CharacterPack = {
  assetId: 'fanart-remilia', version: '3.0.0',
  name: { ja: 'レミリア・スカーレット', en: 'Remilia Scarlet' },
  concept: { ja: '紅い館の主', en: 'Mistress of the scarlet manor' },
  structure: { ja: '人型・羽ばたく大きな翼・帽子・日傘', en: 'Biped, large flapping wings, cap, parasol' },
  palette: {
    materials: {
      ...family('hair', '#aab8ea', 0.32, 0.87), ...family('pink', '#f8c0ce', 0.35, 0.9), ...family('red', '#d62e3e', 0.18), ...family('wing', '#74508a', 0.16), ...family('lace', '#f9f1f5', 0.5, 0.9), ...family('skin', '#fde0c6', 0.3, 0.93),
      wood: small('#98604c'), eye: small('#d62e3e'),
      fx: ['#a01f36', '#d8343f', '#f2685a', '#ffd8d0'],
    },
    colors: { line: '#3c2444', white: '#ffffff', mouth: '#b02c38', blush: '#f8b0b0', fxA: '#fff0e8', fxB: '#ff9a90', fxC: '#d8343f' },
  },
  directions: DIRECTIONS,
  clips: lowered({
    ...BIPED_CLIPS,
    idle: derive(BIPED_CLIPS.idle, { waves: [{ channel: 'wind', amp: 1, cycles: 1, phase: 0.1 }, { channel: 'flap', amp: 0.35, cycles: 1 }] }),
    fly: derive(BIPED_CLIPS.fly, { tracks: { ...FLY_FEET, aN: [0, -24, 6, -34], aF: [0, 50, 6, 60] }, waves: [{ channel: 'flap', amp: 1.5, cycles: 2 }] }),
    jump: derive(BIPED_CLIPS.jump, { tracks: { flap: [0, 0, 2, 1, 3, -1.4, 5, 1.2, 6, -1.2, 8, 0.8, 9, 0] } }),
    cast: derive(BIPED_CLIPS.cast, { tracks: { flap: [0, 0, 8, 1.2, 10, 1.4, 11, -1.4, 14, -1, 17, 0] } }),
    victory: derive(BIPED_CLIPS.victory, { tracks: { flap: [0, 0, 3, 1, 5, -1.4, 7, 0.6, 9, -1.2, 14, -1, 17, 0] } }),
    'custom:parasol': {
      id: 'custom:parasol', frames: 28, loop: false,
      tracks: {
        // 日傘を取り出して開き、くるりと回しながら上機嫌に歩幅を踏みかえ、閉じる
        extra: [0, 0, 3, 0, 4, 0.3, 6, 1, 22, 1, 24, 0.3, 25, 0], prop: [0, 12, 5, -8, 8, -16, 13, -21, 17, -11, 21, -16, 24, -4, 27, 12],
        aF: [0, 10, 4, 62, 7, 72, 22, 72, 27, 10], bF: [0, 16, 4, 60, 7, 52, 22, 52, 27, 16], aN: [0, 8, 8, -28, 20, -28, 27, 8], bN: [0, 14, 8, 82, 20, 82, 27, 14],
        lean: [0, 0, 9, 1, 13, -3, 17, 2, 21, 0, 27, 0], headX: [0, 0, 13, -1, 17, 1, 22, 0], headY: [0, 0, 8, 1, 12, 0, 16, 1, 22, 0],
        crouch: [0, 0, 5, 2, 7, 0, 11, 2, 13, 0, 15, 2, 17, 0, 27, 0], fNx: [0, 0, 11, 0, 13, -3, 17, 2, 21, 0], fNy: [10, 0, 12, 3, 13, 0], fFx: [0, 0, 14, 0, 17, 3, 22, 0], fFy: [14, 0, 16, 3, 17, 0],
        flap: [0, 0, 6, -1.2, 9, 0, 13, -0.8, 17, 0.4, 22, 0, 27, 0], wind: [0, 0, 7, 3, 10, 0, 27, 0], charge: [6, 0, 22, 6],
      },
      face: [[0, 'neutral'], [5, 'focus'], [7, 'happy'], [12, 'blink'], [13, 'happy'], [23, 'neutral']],
    },
  }, 7),
  customNames: { 'custom:parasol': { ja: '日傘をさす', en: 'Open the parasol' } },
  proportions: FINE_PROPORTIONS,
  contacts,
  build(ctx) {
    const { pose } = ctx, held = pose.extra > 0.05;
    const k = body(ctx, held), { hx } = k, top = topOf(k), open = pose.extra > 0.6, grip = fit(k, k.handF, 1, 5);
    const spin = Math.abs(Math.round(pose.charge)) % 2, pole = grip.x + 1;
    return [
      fineWings(k, WING, L, 13, 27),
      ...(held ? [layer('canopy', open ? Z.head + 5 : Z.headBack - 5, (p) => fine(p, open ? CANOPY[spin]! : FURLED, L, open ? hx + 5 : pole, top - (open ? 5 * G : 0)))] : []),
      layer('back-hair', Z.headBack + 1, (p) => tress(p, BACK_HAIR, L, hx, top + 10 * G, k.hair)),
      shoes(k, ['WW', 'Rr'], L),
      gown(k, DRESS, L),
      ...fineHead(k, HEAD, L),
      layer('cap', Z.head + 2, (p) => fine(p, CAP, L, hx, top - 2 * G)),
      layer('cap-bow', Z.head + 4, (p) => fine(p, ['RR..RR', 'RRrrRr', 'RR..rr'], L, hx - 15, top + G)),
      ...(held ? [layer('pole', Z.limbNear - 3, (p) => { for (let y = grip.y + 4; y > top + (open ? 6 : 10); y -= G) fine(p, ['O'], L, pole, y); })] : []),
      ...slimArms(k, 'CS', ['CC', 'Cq'], L),
    ];
  },
};
