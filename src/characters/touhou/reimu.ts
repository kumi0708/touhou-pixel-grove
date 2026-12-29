import { derive } from '../../engine/clips/derive.ts';
import { Z } from '../../engine/layer.ts';
import type { CharacterPack } from '../../engine/pack.ts';
import { arms, B, body, contacts, cube, DIRECTIONS, dress, FLY_FEET, grid, head, headTop, HOLDING, layer, legs, lowered, PROPORTIONS, shaft, SKIN, small, strand, tones } from './kit.ts';

/** 博麗霊夢（二次創作）: 大きなリボン、離れた袖、お祓い棒。 */

const L = { H: 'hair', S: 'skin', R: 'red', W: 'cloth', Y: 'gold', T: 'tea', K: 'knot' };
const HEAD = [
  '..HHHHHHH..',
  '.HHHHHHHHH.',
  'HHHHHHHHHHH',
  'HHSHHHSHHHH',
  'HHSSHSSSSHH',
  'HHSSSSSSSHH',
  'HHSSSSSSSHH',
  '.HHSSSSSHH.',
];
const RIBBON = [
  'WRRR.......RRRW',
  'WRRRRRKKKRRRRRW',
  'WRRRRRRRRRRRRRW',
  'WRR.........RRW',
];
const DRESS = ['WWYWW', 'RRYRR', 'RRYRR', 'RRRRRRR', 'RRRRRRRRR', 'WWWWWWWWW'];

export const reimu: CharacterPack = {
  assetId: 'fanart-reimu', version: '2.0.0',
  name: { ja: '博麗霊夢', en: 'Reimu Hakurei' },
  concept: { ja: '神社の巫女', en: 'The shrine maiden' },
  structure: { ja: '人型・大きなリボン・離れた袖・お祓い棒', en: 'Biped, large ribbon, detached sleeves, ritual wand' },
  palette: {
    materials: {
      skin: SKIN, hair: tones('#54393c', 0.16), red: tones('#dc2f38'), knot: small('#b8242f'), cloth: tones('#eceaf0'), gold: small('#f4c02c'),
      wood: small('#a8704a'), shoe: small('#5c3a34'), tea: small('#9cc25c'), eye: small('#8c3a30'),
      fx: ['#a01f36', '#d8343f', '#f2685a', '#ffffff'],
    },
    colors: { line: '#3a2226', white: '#ffffff', mouth: '#c2403c', blush: '#f6b49c', fxA: '#ffffff', fxB: '#ffd0c0', fxC: '#f2685a' },
  },
  directions: DIRECTIONS,
  clips: lowered({
    ...HOLDING,
    fly: derive(HOLDING.fly, { tracks: FLY_FEET }),
    'custom:tea': {
      id: 'custom:tea', frames: 26, loop: false,
      tracks: {
        // 腰を下ろし、湯のみを両手で持って一口飲み、ほっと息をつく
        crouch: [0, 0, 4, 6, 20, 6, 25, 0], lean: [0, 0, 5, 1, 9, -1, 13, -1, 15, 2, 20, 1, 25, 0],
        headY: [0, 0, 5, 1, 9, 0, 13, 0, 16, 2, 20, 1, 25, 0],
        aN: [0, 8, 5, 46, 9, 62, 13, 62, 16, 42, 20, 40, 25, 8], bN: [0, 14, 5, 60, 9, 86, 13, 86, 16, 62, 20, 60, 25, 14],
        aF: [0, 46, 5, 44, 9, 58, 13, 58, 16, 42, 20, 42, 25, 46], bF: [0, 36, 5, 44, 9, 74, 13, 74, 16, 46, 20, 44, 25, 36],
        prop: [0, 3], extra: [0, 0, 3, 0, 4, -1, 21, -1, 22, 0], fNx: [0, 0, 4, 2, 20, 2, 25, 0], fFx: [0, 0, 4, 2, 20, 2, 25, 0],
      },
      face: [[0, 'neutral'], [8, 'blink'], [15, 'happy'], [22, 'neutral']],
      fx: [{ kind: 'note', start: 15, life: 8, x: 74, y: 44, size: 12 }],
    },
  }),
  customNames: { 'custom:tea': { ja: 'お茶でひと息', en: 'Tea break' } },
  proportions: PROPORTIONS,
  contacts,
  build(ctx) {
    const { pose } = ctx, tea = pose.extra < -0.5;
    const k = body(ctx, !tea), { hx, hy } = k, lag = k.hair[1]!;
    const wand = shaft(k.handF, Math.max(pose.prop, pose.prop * 0.6 + 4)), reach = pose.prop > 18 ? 2 : 4, tip = wand(reach);
    return [
      layer('ribbon', Z.headBack, (p) => grid(p, RIBBON, L, hx + lag.x * 0.4, headTop(k) - 2 * B + lag.y * 0.4)),
      layer('back-hair', Z.headBack + 1, (p) => {
        for (const x of [-10, -6, 6, 10]) strand(p, { x: hx + x, y: hy + 14 }, ['hair', 'hair', 'hair'], k.hair);
      }),
      ...legs(k, 'shoe', 'cloth'),
      dress(k, DRESS, L),
      ...head(k, HEAD, L),
      layer('hair-tubes', Z.face + 1, (p) => {
        for (const x of [-20, 20]) strand(p, { x: hx + x, y: hy + 10 }, ['cloth', 'red', 'red', 'cloth', 'hair'], k.hair);
      }),
      ...(tea ? [] : [layer('wand', Z.limbNear - 3, (p) => {
        for (let n = -1; n <= reach; n++) cube(p, wand(n), 'wood');
        // 紙垂は棒の先から、左右へ互い違いに垂れる
        for (const s of [-1, 1]) for (let i = 0; i < 3; i++) cube(p, { x: tip.x + s * (4 + (i % 2) * 2), y: tip.y + i * B }, 'cloth', i === 2);
      })]),
      ...arms(k, ['skin', 'cloth', 'cloth']),
      layer('cuffs', Z.limbNear + 1, (p) => {
        for (const [h, s] of [[k.handN, -1], [k.handF, 1]] as const) {
          cube(p, { x: h.x + s * B, y: h.y }, 'cloth'); cube(p, { x: h.x, y: h.y + B }, 'red', true); cube(p, { x: h.x + s * B, y: h.y + B }, 'red', true);
        }
      }),
      ...(tea ? [layer('cup', Z.limbNear + 2, (p) => grid(p, ['TTT', 'WWW'], L, k.c.x, k.handN.y - 6))] : []),
    ];
  },
};
