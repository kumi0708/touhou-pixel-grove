import { derive } from '../../engine/clips/derive.ts';
import { Z, type LayerPainter } from '../../engine/layer.ts';
import type { CharacterPack } from '../../engine/pack.ts';
import { arms, B, type Body, body, contacts, cube, deep, DIRECTIONS, dress, facing, FLY_FEET, grid, head, headTop, HOLDING, layer, legs, lowered, PROPORTIONS, shaft, SKIN, small, strand, tones } from './kit.ts';

/** 博麗霊夢（二次創作）: 大きなリボン、離れた袖、お祓い棒。 */

const L = { H: 'hair', S: 'skin', R: 'red', W: 'cloth', Y: 'gold', T: 'tea' };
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
  'WRRRRRRRRRRRRRW',
  'WRRRRRRRRRRRRRW',
  'WRR.........RRW',
];
const DRESS = ['WWYWW', 'RRYRR', 'RRYRR', 'RRRRRRR', 'RRRRRRRRR', 'WWWWWWWWW'];

/** 小物の色。側面の継ぎ目に専用の色を使わず、色数を抑える。 */
const plain = (hex: string): string[] => { const c = small(hex); return [c[1]!, ...c.slice(1)]; };

/** 前髪と横髪が顔へ落とす影と、頭の丸みに沿って暗くなる端の列。 */
function fringeShadow(p: LayerPainter, k: Body): void {
  const x0 = Math.round(k.hx - (HEAD[0]!.length * B) / 2), y0 = Math.round(headTop(k)), right = p.mirrored ? -1 : 1;
  const rows = facing(k, HEAD);
  rows.forEach((row, r) => [...row].forEach((ch, i) => {
    const x = x0 + i * B, y = y0 + r * B;
    if (ch === 'S' && rows[r - 1]?.[i] === 'H') p.shade(x, y, B, 2);
    if (ch === 'S' && row[i - right] === 'H') p.shade(right > 0 ? x : x + B - 1, y, 1, B);
    if (ch === 'H' && r > 0 && (row[i + right] ?? '.') === '.') p.shade(x, y, B, B);
  }));
}

export const reimu: CharacterPack = {
  assetId: 'fanart-reimu', version: '2.1.0',
  name: { ja: '博麗霊夢', en: 'Reimu Hakurei' },
  concept: { ja: '神社の巫女', en: 'The shrine maiden' },
  structure: { ja: '人型・大きなリボン・離れた袖・お祓い棒', en: 'Biped, large ribbon, detached sleeves, ritual wand' },
  palette: {
    materials: {
      skin: SKIN, hair: tones('#54393c', 0.16), red: tones('#dc2f38'), cloth: tones('#eceaf0'), gold: plain('#f4c02c'),
      wood: plain('#a8704a'), shoe: plain('#5c3a34'), tea: plain('#9cc25c'), eye: small('#8c3a30'),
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
      deep(layer('ribbon', Z.headBack, (p) => grid(p, RIBBON, L, hx + lag.x * 0.4, headTop(k) - 2 * B + lag.y * 0.4)), 2),
      // 後ろ髪は体の奥にあるので、全体を一段暗くする
      deep(layer('back-hair', Z.headBack + 1, (p) => {
        for (const x of [-10, -6, 6, 10]) strand(p, { x: hx + x, y: hy + 14 }, ['hair', 'hair', 'hair'], k.hair);
      }), 2, (p) => p.shade(0, 0, 96, 96)),
      ...legs(k, 'shoe', 'cloth').map((l) => deep(l, 2)),
      // あごの影を襟へ落とす
      deep(dress(k, DRESS, L), 3, (p) => p.shade(hx - 16, hy + 16, 32, 3)),
      ...head(k, HEAD, L).map((l) => (l.name === 'head' ? deep(l, 3, (p) => fringeShadow(p, k)) : l)),
      deep(layer('hair-tubes', Z.face + 1, (p) => {
        for (const x of [-20, 20]) strand(p, { x: hx + x, y: hy + 10 }, ['cloth', 'red', 'red', 'cloth', 'hair'], k.hair);
      }), 2),
      ...(tea ? [] : [deep(layer('wand', Z.limbNear - 3, (p) => {
        for (let n = -1; n <= reach; n++) cube(p, wand(n), 'wood');
        // 紙垂は棒の先から、左右へ互い違いに垂れる
        for (const s of [-1, 1]) for (let i = 0; i < 3; i++) cube(p, { x: tip.x + s * (4 + (i % 2) * 2), y: tip.y + i * B }, 'cloth', i === 2);
      }), 1)]),
      ...arms(k, ['skin', 'cloth', 'cloth']).map((l) => deep(l, 2)),
      deep(layer('cuffs', Z.limbNear + 1, (p) => {
        for (const [h, s] of [[k.handN, -1], [k.handF, 1]] as const) {
          cube(p, { x: h.x + s * B, y: h.y }, 'cloth'); cube(p, { x: h.x, y: h.y + B }, 'red', true); cube(p, { x: h.x + s * B, y: h.y + B }, 'red', true);
        }
      }), 2),
      ...(tea ? [deep(layer('cup', Z.limbNear + 2, (p) => grid(p, ['TTT', 'WWW'], L, k.c.x, k.handN.y - 6)), 2)] : []),
    ];
  },
};
