import { BIPED_CLIPS } from '../../engine/clips/biped.ts';
import { derive } from '../../engine/clips/derive.ts';
import { Z } from '../../engine/layer.ts';
import type { CharacterPack } from '../../engine/pack.ts';
import { arms, B, body, contacts, cube, DIRECTIONS, dress, FLY_FEET, grid, head, headTop, layer, legs, lowered, PROPORTIONS, shaft, SKIN, small, strand, tones } from './kit.ts';

/** 十六夜咲夜（二次創作）: 頭飾り、左右の編み込み、前掛け。 */

const L = { H: 'hair', S: 'skin', B: 'blue', W: 'cloth', G: 'green', Y: 'gold' };
const HEAD = [
  '..HHHHHHH..',
  '.HHHHHHHHH.',
  'HHHHHHHHHHH',
  'HHSHHHHSHHH',
  'HHSSHHSSSHH',
  'HHSSSSSSSHH',
  'HHSSSSSSSHH',
  '.HHSSSSSHH.',
];
const DRESS = ['WWGWW', 'BWWWB', 'BWWWB', 'BWWWWWB', 'BBWWWWWBB', 'BWWWWWWWB'];

export const sakuya: CharacterPack = {
  assetId: 'fanart-sakuya', version: '2.0.0',
  name: { ja: '十六夜咲夜', en: 'Sakuya Izayoi' },
  concept: { ja: '紅い館のメイド長', en: 'Head maid of the scarlet manor' },
  structure: { ja: '人型・編み込み・前掛け・小さな持ち物', en: 'Biped, braids, apron, small props' },
  palette: {
    materials: {
      skin: SKIN, hair: tones('#b4bad2'), blue: tones('#3c549c'), cloth: tones('#f0eff5'), green: small('#3aa062'), gold: small('#f0bc3c'),
      steel: small('#c0ccdc'), shoe: small('#454056'), eye: small('#3454a8'),
      fx: ['#66728f', '#a8b6cc', '#eef6ff', '#ffffff'],
    },
    colors: { line: '#2c2c48', white: '#ffffff', mouth: '#c2403c', blush: '#f6b49c', fxA: '#ffffff', fxB: '#c8dcff', fxC: '#7ea6e4' },
  },
  directions: DIRECTIONS,
  clips: lowered({
    ...BIPED_CLIPS,
    // 待機中は、手を前で軽くそろえる
    idle: derive(BIPED_CLIPS.idle, { tracks: { aN: [0, 26, 12, 22], bN: [0, 40, 12, 44], aF: [0, 6, 12, 3], bF: [0, -6, 12, -2] } }),
    fly: derive(BIPED_CLIPS.fly, { tracks: FLY_FEET }),
    attack: derive(BIPED_CLIPS.attack, {
      tracks: { extra: [0, 0, 1, 1, 9, 1, 10, 0], prop: [0, 0, 3, -60, 4, 50, 5, 92, 8, 96, 11, 0] },
      fx: [{ kind: 'slash', start: 4, life: 3, x: 56, y: 56, size: 24, angle: 4 }, { kind: 'spark', start: 5, life: 4, x: 82, y: 58, size: 8 }],
    }),
    'custom:watch': {
      id: 'custom:watch', frames: 26, loop: false,
      tracks: {
        // 懐中時計を取り出して時刻を確かめ、驚いて、一礼してしまう
        extra: [0, 0, 3, 0, 4, 2, 16, 2, 17, 0],
        aN: [0, 26, 3, 6, 5, 58, 15, 60, 17, 30, 19, 48, 22, 48, 25, 26], bN: [0, 40, 3, 10, 5, 62, 15, 64, 17, 40, 19, 60, 22, 60, 25, 40],
        aF: [0, 6, 13, 6, 14, 40, 16, 40, 18, -30, 22, -30, 25, 6], bF: [0, -6, 14, 70, 16, 70, 18, -20, 22, -20, 25, -6],
        lean: [0, 0, 6, 2, 12, 2, 13, -2, 16, -1, 19, 9, 22, 9, 25, 0], headX: [0, 0, 7, 1, 13, 0], headY: [0, 0, 6, 1, 12, 2, 13, -1, 16, 0, 19, 4, 22, 4, 25, 0],
        crouch: [0, 0, 12, 0, 13, -1, 15, 0, 19, 2, 22, 2, 25, 0], fNx: [16, 0, 19, -4, 22, -4, 25, 0], wind: [0, 0, 12, 0, 14, 1, 17, 0, 20, 3, 25, 0],
      },
      face: [[0, 'neutral'], [5, 'focus'], [9, 'blink'], [10, 'focus'], [13, 'surprise'], [17, 'blink'], [23, 'neutral']],
      fx: [{ kind: 'spark', start: 13, life: 4, x: 74, y: 44, size: 8 }],
    },
  }),
  customNames: { 'custom:watch': { ja: '懐中時計を確かめる', en: 'Check the pocket watch' } },
  proportions: PROPORTIONS,
  contacts,
  build(ctx) {
    const { pose } = ctx, k = body(ctx), { hx, hy } = k;
    const knife = pose.extra > 0.5 && pose.extra < 1.5, watch = pose.extra > 1.5, blade = shaft(k.handN, pose.prop);
    return [
      layer('back-hair', Z.headBack + 1, (p) => {
        for (const x of [-10, 10]) strand(p, { x: hx + x, y: hy + 14 }, ['hair', 'hair'], k.hair);
      }),
      ...legs(k, 'shoe', 'skin'),
      dress(k, DRESS, L),
      ...head(k, HEAD, L),
      layer('headdress', Z.head + 3, (p) => grid(p, ['..W.W.W.W..', '.WWWWWWWWW.'], L, hx, headTop(k) - B)),
      layer('braids', Z.face + 1, (p) => {
        for (const s of [-1, 1]) {
          const knot = strand(p, { x: hx + s * 20, y: hy + 10 }, ['hair', 'hair', 'green', 'hair'], k.hair)[2]!;
          cube(p, { x: knot.x + s * B, y: knot.y }, 'green', true);
        }
      }),
      ...(knife ? [layer('knife', Z.limbNear - 1, (p) => { for (let n = 1; n <= 3; n++) cube(p, blade(n), n === 1 ? 'shoe' : 'steel'); })] : []),
      ...arms(k, ['cloth', 'skin', 'skin']),
      ...(watch ? [layer('watch', Z.limbNear + 2, (p) => {
        const x = k.handN.x + 4, y = k.handN.y - 4;
        p.block(x - 1, y - 6, 2, 'gold');
        grid(p, ['.YY.', 'YWWY', 'YWWY', '.YY.'], L, x, y - B);
        p.line(x, y + 1, x, y + 4, 'line'); p.px(x + (p.mirrored ? -1 : 1), y + 4, 'line'); p.px(x + (p.mirrored ? -2 : 2), y + 4, 'line');
      })] : []),
    ];
  },
};
