import { derive } from '../../engine/clips/derive.ts';
import { Z } from '../../engine/layer.ts';
import type { CharacterPack } from '../../engine/pack.ts';
import { family, fine, FINE_PROPORTIONS, fineHead, fit, G, gown, shoes, slimArms, topOf, tress } from './fine.ts';
import { body, contacts, DIRECTIONS, HOLDING, layer, lowered, shaft, small } from './kit.ts';

/** 霧雨魔理沙（二次創作）: つばの広いとんがり帽子、前掛け、箒。 */

const L = { H: 'hair', h: 'hairL', D: 'hairD', S: 'skin', s: 'skinD', K: 'black', k: 'blackL', X: 'blackD', W: 'cloth', w: 'clothD', C: 'cap', T: 'straw', O: 'wood' };
// 帽子の中の髪は積まない
const HEAD = [
  '..............',
  '..............',
  '...HHHHHHHH...',
  '.HHHHHHHHHHDD.',
  'HHHhHHHHHHHHDD',
  'HHHHHHHHHHHHDD',
  'HHHsHHHHsHHsDD',
  'HHSSSHHsSHSSDD',
  'HHSSSSSSSSSSDD',
  'HHSSSSSSSSSSDD',
  'HHsSSSSSSSSsDD',
];
const HAT = [
  '..KK..............',
  '...kKKX...........',
  '....KKkKKX........',
  '.....KKkKKKKX.....',
  '....KKkKKKKKKX....',
  '....WWWWWWWWWw....',
  '..KKkkKKKKKKKKXX..',
  'KKKKkKKKKKKKKKXXXX',
];
const DRESS = [
  '..WWWWWw..',
  '..KKWWKX..',
  '..KKWWKX..',
  '..KWWWWX..',
  '.KKWWWWXX.',
  '.KWWWWWWX.',
  'KKWWWWWWXX',
  'WWWWWWWWww',
];
const BACK_HAIR = ['HHDHHHHHHDHD', 'HHDHHDHHHDHD', 'HHDHHDHHHDHD', 'HHDDHDHHDDHD', 'HD.DH..HD.HD', '.D..D..D..D.'];
const BRAID = ['HH', 'hH', 'HD', 'HH', 'WW', 'HD'];

export const marisa: CharacterPack = {
  assetId: 'fanart-marisa', version: '3.0.0',
  name: { ja: '霧雨魔理沙', en: 'Marisa Kirisame' },
  concept: { ja: '森の魔法使い', en: 'The witch of the forest' },
  structure: { ja: '人型・大きな帽子・箒（飛行時は腰かける）', en: 'Biped, wide hat, broom she rides in flight' },
  palette: {
    materials: {
      ...family('hair', '#f6c844', 0.26, 0.86), ...family('black', '#4a4660', 0.14), ...family('cloth', '#f0eef6', 0.5, 0.9), ...family('skin', '#fde0c6', 0.3, 0.93),
      wood: small('#a8704a'), straw: small('#dcae54'), cap: small('#d8443c'), eye: small('#b06a1e'),
      fx: ['#bd7a2a', '#efb846', '#ffdf78', '#ffffff'],
    },
    colors: { line: '#3a2226', white: '#ffffff', mouth: '#c2403c', blush: '#f8b4a0', fxA: '#ffffff', fxB: '#ffe98a', fxC: '#8fd0f0' },
  },
  directions: DIRECTIONS,
  clips: lowered({
    ...HOLDING,
    fly: derive(HOLDING.fly, {
      tracks: { y: [0, -7, 6, -10], lean: [0, 3, 6, 4], extra: [0, 2], prop: [0, 88, 6, 84], aF: [0, 52, 6, 56], bF: [0, 14], aN: [0, 40, 6, 46], bN: [0, 22], fNx: [0, 6, 6, 4], fNy: [0, 0, 6, 1], fFx: [0, 3, 6, 5], fFy: [0, 1, 6, 0], wind: [0, 6, 6, 5] },
      fx: [{ kind: 'stars', start: 0, life: 6, x: 18, y: 66, size: 8, back: true }, { kind: 'stars', start: 6, life: 6, x: 18, y: 66, size: 8, back: true }],
      note: { ja: '箒に腰かけて飛ぶ', en: 'Rides sidesaddle on her broom' },
    }),
    attack: derive(HOLDING.attack, {
      tracks: { extra: [0, 0], prop: [0, 3, 2, 34, 3, 48, 4, -30, 5, -80, 7, -86, 9, -36, 11, 3], aF: [0, 46, 2, 20, 3, 4, 4, 44, 5, 72, 8, 64, 11, 46], bF: [0, 36, 3, 20, 5, 6, 8, 14, 11, 36] },
      fx: [{ kind: 'dust', start: 5, life: 4, x: 80, y: 74, size: 11 }, { kind: 'stars', start: 5, life: 5, x: 80, y: 62, size: 10 }],
    }),
    cast: derive(HOLDING.cast, { fx: [{ kind: 'charge', start: 3, life: 8, x: 72, y: 56, size: 13 }, { kind: 'stars', start: 11, life: 6, x: 78, y: 54, size: 14 }, { kind: 'burst', start: 11, life: 6, x: 78, y: 54, size: 13 }] }),
    victory: derive(HOLDING.victory, { tracks: { y: [0, 0, 2, 0, 3, -3, 4, -5, 5, -5, 6, -3, 7, 0, 17, 0] } }),
    'custom:forage': {
      id: 'custom:forage', frames: 26, loop: false,
      tracks: {
        // しゃがんできのこを摘み、手元でじっくり見てから、前へ差し出して喜ぶ。顔は隠さない
        crouch: [0, 0, 4, 6, 7, 6, 10, 1, 15, 1, 17, 2, 18, -1, 20, 0, 25, 0], lean: [0, 0, 4, 7, 7, 8, 10, 1, 15, 3, 18, -1, 22, -1, 25, 0],
        headX: [0, 0, 11, 1, 15, 2, 18, 0], headY: [0, 0, 5, 3, 8, 3, 11, 1, 15, 2, 18, 0, 25, 0],
        aN: [0, 8, 4, 36, 7, 40, 10, 34, 15, 38, 18, 66, 22, 62, 25, 8], bN: [0, 14, 4, 0, 7, 0, 10, 44, 15, 46, 18, 2, 22, 4, 25, 14],
        aF: [0, 46, 25, 46], bF: [0, 36], prop: [0, 3, 5, -6, 10, 3, 25, 3], extra: [0, 0, 6, 0, 7, 1, 23, 1, 24, 0],
        fNx: [0, 0, 4, -3, 22, -2, 25, 0],
      },
      face: [[0, 'neutral'], [3, 'focus'], [10, 'surprise'], [13, 'focus'], [17, 'happy'], [23, 'neutral']],
      fx: [{ kind: 'spark', start: 18, life: 5, x: 72, y: 46, size: 11 }],
    },
  }, 7),
  customNames: { 'custom:forage': { ja: 'きのこを見つける', en: 'Find a mushroom' } },
  proportions: FINE_PROPORTIONS,
  contacts,
  build(ctx) {
    const { pose } = ctx, riding = pose.extra > 1.5;
    const k = body(ctx, !riding), { hx } = k, top = topOf(k), lag = k.hair[1]!;
    const grip = fit(k, k.handF, 1, 5), broom = shaft({ x: grip.x + 1, y: grip.y }, pose.prop + 4, G), seat = k.root.y - 7;
    return [
      layer('back-hair', Z.headBack + 1, (p) => tress(p, BACK_HAIR, L, hx, top + 10 * G, k.hair)),
      shoes(k, ['WW', 'KX'], L),
      gown(k, DRESS, L),
      ...fineHead(k, HEAD, L),
      layer('braid', Z.face + 1, (p) => tress(p, BRAID, L, hx - 21, top + 8 * G, k.hair)),
      layer('hat', Z.head + 3, (p) => {
        fine(p, HAT, L, hx + lag.x * 0.2, top - 3 * G);
        fine(p, ['WW.Ww', '.WWw.', 'WW.Ww'], L, hx + 10 + lag.x * 0.2, top + G);
      }),
      ...(riding ? [layer('broom', Z.torso + 5, (p) => {
        fine(p, ['O'.repeat(18)], L, k.b.x + 3, seat);
        fine(p, ['..TTT', 'TTTTT', 'TTTTT', '..TTT'], L, k.b.x - 30, seat - 4);
      })] : [layer('broom', Z.limbNear - 3, (p) => {
        // 前へ払うときは柄の端を握り、顔の前を横切らせない
        for (let n = -1; n <= (pose.prop < -10 ? 1 : 8); n++) fine(p, ['O'], L, broom(n).x, broom(n).y - 1);
        // 穂は傾けず、粒の向きをそろえたまま柄の先に付ける
        const tip = broom(-2);
        fine(p, ['.TT.', 'TTTT', 'TTTT', 'TTTT'], L, tip.x, Math.min(tip.y - 1, 68));
      })]),
      ...slimArms(k, 'WWS', ['WW', 'Ww'], L),
      ...(pose.extra > 0.5 && !riding ? [layer('mushroom', Z.limbNear + 1, (p) => fine(p, ['.CC.', 'CWCC', '.WW.', '.WW.'], L, k.handN.x + 4, k.handN.y - 8))] : []),
    ];
  },
};
