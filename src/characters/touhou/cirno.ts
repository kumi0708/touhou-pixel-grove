import { BIPED_CLIPS } from '../../engine/clips/biped.ts';
import { derive } from '../../engine/clips/derive.ts';
import { Z } from '../../engine/layer.ts';
import type { CharacterPack } from '../../engine/pack.ts';
import { family, fine, FINE_PROPORTIONS, fineHead, fineWings, G, gown, shoes, slimArms, topOf, tress } from './fine.ts';
import { body, contacts, DIRECTIONS, FLY_FEET, layer, lowered, small } from './kit.ts';

/** チルノ（二次創作）: 氷の羽、青いリボン、ぎざぎざの裾。 */

const L = { H: 'hair', h: 'hairL', D: 'hairD', S: 'skin', s: 'skinD', B: 'blue', b: 'blueD', p: 'blueL', W: 'cloth', w: 'clothD', R: 'red', I: 'ice', i: 'iceD' };
const HEAD = [
  '....HHHHHH....',
  '..HHHHHHHHHD..',
  '.HHHhhHHHHHHD.',
  '.HHhhHHHHHHDD.',
  'HHHhHHHHHHHHDD',
  'HHHHHHHHHHHHDD',
  'HHsHHHsHHHHsDD',
  'HHSSHsSSHsSSDD',
  'HHSSSSSSSSSSDD',
  'HHSSSSSSSSSSDD',
  '.HsSSSSSSSSsD.',
];
const RIBBON = [
  '.BBBB........BBBB.',
  'BppBBBb....bBBBBBb',
  'BpBBBBbBBbBBBBBBbb',
  'BBBBBbbbbbbbBBBBbb',
  '.BBBb........bBBb.',
  '..Bb..........Bb..',
];
const DRESS = [
  '..WWRRWw..',
  '..WRRRRw..',
  '..BBRRBb..',
  '..BBBBBb..',
  '.BpBBBBbb.',
  '.BBbBBbBb.',
  'BBbBBBbBbb',
  'WbWbWbWbWb',
];
const BACK_HAIR = ['HHDHHHHHHDHD', 'HHDDHHHHDDHD', 'HD.DH..HD.HD'];
/** 右の羽。上・横・下へ伸びる3枚の氷 */
const WING = [
  '.......I',
  '......II',
  '.....Ii.',
  '....IIi.',
  '...IIi..',
  '..IIi...',
  '.IIi..II',
  'IIIIIIIi',
  'IIIIii..',
  'IIIi....',
  '.IIIi...',
  '..IIIi..',
  '....IIii',
  '......Ii',
];

export const cirno: CharacterPack = {
  assetId: 'fanart-cirno', version: '3.0.0',
  name: { ja: 'チルノ', en: 'Cirno' },
  concept: { ja: '湖の氷精', en: 'The ice fairy of the lake' },
  structure: { ja: '人型・硬い氷の羽・大きなリボン', en: 'Biped, rigid ice wings, large ribbon' },
  palette: {
    materials: {
      ...family('hair', '#7ccaf0', 0.28, 0.86), ...family('blue', '#3468d0', 0.18), ...family('cloth', '#eff3fb', 0.5, 0.9), ...family('ice', '#b4eafa', 0.5, 0.86), ...family('skin', '#fde0c6', 0.3, 0.93),
      red: small('#dc2f38'), eye: small('#2a58c0'),
      fx: ['#6cc0e8', '#a8e8fa', '#e0fcff', '#ffffff'],
    },
    colors: { line: '#24305c', white: '#ffffff', mouth: '#c2403c', blush: '#f8b8a8', fxA: '#ffffff', fxB: '#b8f0ff', fxC: '#6cc0e8' },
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
  }, 7),
  customNames: { 'custom:icepillar': { ja: '氷の柱をつくる', en: 'Grow an ice pillar' } },
  proportions: FINE_PROPORTIONS,
  contacts,
  build(ctx) {
    const { pose } = ctx, k = body(ctx), { hx } = k, top = topOf(k), lag = k.hair[1]!;
    // 霜は裾に触れる高さから始める
    const grown = Math.round(Math.max(0, pose.extra) * 8), tall = grown > 0 ? Math.max(2, grown) : 0;
    return [
      fineWings(k, WING, L, 12, 25),
      layer('ribbon', Z.headBack, (p) => fine(p, RIBBON, L, hx + lag.x * 0.4, top - 3 * G + lag.y * 0.4)),
      layer('back-hair', Z.headBack + 1, (p) => tress(p, BACK_HAIR, L, hx, top + 10 * G, k.hair)),
      shoes(k, ['SS', 'Bb'], L),
      gown(k, DRESS, L),
      ...fineHead(k, HEAD, L),
      ...(tall > 0 ? [layer('ice-pillar', Z.limbNear - 3, (p) => {
        // 出始めは足もとから霜が広がり、伸びると先の細い柱になる
        const rows = Array.from({ length: tall }, (_, i) => (tall < 3 ? 'IIIIIIii' : i === 0 ? '...II...' : i === 1 ? '..IIIi..' : '.IIIIii.'));
        fine(p, rows, L, 69, 80 - tall * G);
      })] : []),
      ...slimArms(k, 'WS', ['WW', 'Ww'], L),
    ];
  },
};
