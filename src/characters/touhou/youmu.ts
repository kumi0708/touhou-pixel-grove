import { BIPED_CLIPS } from '../../engine/clips/biped.ts';
import { derive } from '../../engine/clips/derive.ts';
import { Z } from '../../engine/layer.ts';
import type { CharacterPack } from '../../engine/pack.ts';
import { family, fine, FINE_PROPORTIONS, fineHead, fit, G, gown, shoes, slimArms, topOf, tress } from './fine.ts';
import { body, contacts, DIRECTIONS, FLY_FEET, layer, lowered, shaft, small } from './kit.ts';

/** 魂魄妖夢（二次創作）: 黒いリボン、腰の刀、寄り添う霊体。 */

const L = { H: 'hair', h: 'hairL', D: 'hairD', S: 'skin', s: 'skinD', G: 'green', g: 'greenD', W: 'cloth', w: 'clothD', K: 'black', k: 'blackL', X: 'blackD', O: 'spirit', o: 'spiritD', C: 'sheath', M: 'steel' };
const HEAD = [
  '....HHHHHH....',
  '..HHhhHHHHHD..',
  '.KKkkKKKKKKXX.',
  '.HHhhHHHHHHDD.',
  'HHHhHHHHHHHHDD',
  'HHHHHHHHHHHHDD',
  'HHHsHHHsHHHsDD',
  'HHSSsHsSSHSSDD',
  'HHSSSSSSSSSSDD',
  'HHSSSSSSSSSSDD',
  'HHsSSSSSSSSsDD',
];
const DRESS = [
  '..WWKKWw..',
  '..GWKKWg..',
  '..GGKKGg..',
  '..GGGGGg..',
  '.GGGGGGgg.',
  '.GGgGGgGg.',
  'GGgGGGgGgg',
  'WGWGWGWGWG',
];
const BACK_HAIR = ['HHDHHHHHHDHD', 'HHDDHHHHDDHD', 'HD.DH..HD.HD'];
const SPIRIT = ['..OOO.', '.OOOOO', 'OOOOOo', 'OOOOoo', '.OOoo.'];

export const youmu: CharacterPack = {
  assetId: 'fanart-youmu', version: '3.0.0',
  name: { ja: '魂魄妖夢', en: 'Youmu Konpaku' },
  concept: { ja: '庭師の剣士', en: 'The swordswoman gardener' },
  structure: { ja: '人型・腰に差した刀・尾を引く霊体', en: 'Biped, sheathed sword, trailing spirit' },
  palette: {
    materials: {
      ...family('hair', '#d0d6e6', 0.45, 0.87), ...family('green', '#329a6e', 0.2), ...family('cloth', '#f2f2f8', 0.5, 0.9), ...family('black', '#4a4862', 0.16), ...family('skin', '#fde0c6', 0.3, 0.93),
      ...family('spirit', '#e0f1fd', 0.5, 0.92), steel: small('#c4d0e0'), sheath: small('#8c3c40'), eye: small('#329a6e'),
      fx: ['#7888a8', '#bccade', '#dcecfa', '#ffffff'],
    },
    colors: { line: '#2c3048', white: '#ffffff', mouth: '#c2403c', blush: '#f8b4a0', fxA: '#ffffff', fxB: '#c8f0ff', fxC: '#74c0a8' },
  },
  directions: DIRECTIONS,
  clips: lowered({
    ...BIPED_CLIPS,
    fly: derive(BIPED_CLIPS.fly, { tracks: FLY_FEET }),
    attack: derive(BIPED_CLIPS.attack, {
      tracks: {
        x: [0, 0, 3, -3, 5, 0, 8, 0, 11, 0],
        extra: [0, 0, 1, 1, 10, 1, 11, 0], prop: [0, 10, 2, 8, 3, 4, 4, 60, 5, 112, 8, 108, 10, 20, 11, 10],
        aF: [0, 10, 2, 128, 3, 136, 4, 96, 5, 62, 8, 60, 11, 10], bF: [0, 16, 3, 24, 5, 6, 8, 10, 11, 16],
        aN: [0, 8, 2, 78, 3, 84, 4, 80, 5, 60, 8, 58, 11, 8], bN: [0, 14, 3, 20, 5, 26, 8, 28, 11, 14],
      },
      fx: [{ kind: 'slash', start: 4, life: 4, x: 52, y: 54, size: 32, angle: 6 }],
    }),
    'custom:kata': {
      id: 'custom:kata', frames: 30, loop: false,
      tracks: {
        // 抜いて正眼に構え、面打ち、返す刀で切り上げ、残心を取って納める
        extra: [0, 0, 2, 0, 3, 1, 26, 1, 27, 0], prop: [0, 10, 3, 8, 5, 30, 8, 34, 10, 4, 11, 44, 12, 104, 14, 108, 16, 140, 17, 60, 18, 12, 20, 8, 23, 36, 25, 30, 27, 10],
        aF: [0, 10, 3, 130, 5, 66, 8, 62, 10, 138, 11, 104, 12, 66, 14, 60, 16, 44, 17, 90, 18, 122, 20, 118, 23, 60, 25, 60, 27, 126, 29, 10], bF: [0, 16, 5, 20, 8, 22, 10, 20, 12, 6, 16, 6, 18, 10, 23, 22, 27, 30, 29, 16],
        aN: [0, 8, 5, 56, 8, 52, 10, 84, 11, 80, 12, 60, 14, 54, 16, 36, 17, 70, 18, 86, 20, 84, 23, 50, 25, 50, 27, 20, 29, 8], bN: [0, 14, 5, 48, 8, 50, 10, 16, 12, 30, 16, 30, 18, 10, 23, 50, 27, 20, 29, 14],
        lean: [0, 0, 5, 1, 8, 1, 10, -3, 12, 6, 15, 6, 16, 7, 18, -2, 21, -1, 24, 1, 29, 0], crouch: [0, 0, 5, 2, 8, 2, 10, 1, 12, 4, 15, 4, 18, 1, 23, 2, 29, 0],
        fNx: [0, 0, 5, -4, 26, -4, 29, 0], fFx: [0, 0, 5, 3, 10, 3, 12, 7, 16, 7, 18, 5, 26, 4, 29, 0], fFy: [9, 0, 11, 3, 12, 0], headY: [0, 0, 12, 2, 16, 2, 18, 0], wind: [0, 0, 10, -2, 12, 5, 15, 1, 18, 4, 22, 0, 29, 0],
      },
      face: [[0, 'neutral'], [3, 'focus'], [21, 'blink'], [23, 'focus'], [27, 'happy'], [29, 'neutral']],
      events: { 12: ['impact'] },
      fx: [{ kind: 'slash', start: 11, life: 3, x: 54, y: 54, size: 30, angle: 6 }, { kind: 'dust', start: 12, life: 3, x: 56, y: 79, size: 10, back: true }, { kind: 'leaf', start: 17, life: 7, x: 66, y: 40, size: 14 }],
    },
  }, 7),
  customNames: { 'custom:kata': { ja: '剣の型', en: 'Sword form' } },
  proportions: FINE_PROPORTIONS,
  contacts,
  build(ctx) {
    const { pose } = ctx, drawn = pose.extra > 0.5, k = body(ctx, drawn), { hx } = k, top = topOf(k), lag = k.hair[3]!, bow = k.hair[0]!;
    const sword = shaft(fit(k, k.handF, 1, 5), pose.prop, G), sheath = shaft({ x: k.b.x + 2, y: k.b.y - 6 }, 72, G);
    const gx = k.b.x - 29 + Math.max(-3, Math.min(3, lag.x * 0.5)), gy = k.b.y - 14 + Math.max(-3, Math.min(3, lag.y));
    return [
      layer('spirit', Z.accessoryBack, (p) => {
        // 尾は、体の後ろまで途切れずにつなげる
        for (let i = 0; i < 6; i++) fine(p, ['O', 'o'], L, gx + 4 + i * 3, gy + 12 + (i % 2));
        fine(p, SPIRIT, L, gx, gy - 1);
      }),
      layer('sheath', Z.accessoryBack + 2, (p) => {
        for (let n = -8; n <= 6; n++) fine(p, ['C'], L, sheath(n).x, sheath(n).y);
        if (!drawn) for (let n = 7; n <= 9; n++) fine(p, ['K'], L, sheath(n).x, sheath(n).y);
      }),
      layer('back-hair', Z.headBack + 1, (p) => tress(p, BACK_HAIR, L, hx, top + 10 * G, k.hair)),
      shoes(k, ['WW', 'KX'], L),
      gown(k, DRESS, L),
      ...fineHead(k, HEAD, L),
      layer('ribbon', Z.head + 3, (p) => fine(p, ['KK..KK', 'KkKKKX', 'KKXXKX', 'K....X'], L, hx - 14 + bow.x * 0.4, top + 2 + bow.y * 0.4)),
      ...(drawn ? [layer('sword', Z.limbNear - 3, (p) => {
        // 真横へ振るときは、刃が絵の外へ出ない長さにする
        for (let n = -1; n <= (pose.prop > 38 ? 5 : 8); n++) fine(p, [n < 1 ? 'K' : n === 1 ? 'C' : 'M'], L, sword(n).x, sword(n).y - 1);
      })] : []),
      ...slimArms(k, 'WWS', ['WW', 'Ww'], L),
    ];
  },
};
