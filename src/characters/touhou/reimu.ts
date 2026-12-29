import { derive } from '../../engine/clips/derive.ts';
import { Z } from '../../engine/layer.ts';
import type { CharacterPack } from '../../engine/pack.ts';
import type { Point } from '../../engine/types.ts';
import { chain, family, fine, FINE_PROPORTIONS, fineHead, G, gown, topOf, tress } from './fine.ts';
import { body, contacts, DIRECTIONS, FLY_FEET, HOLDING, layer, lowered, shaft, small } from './kit.ts';

/** 博麗霊夢（二次創作）: 大きなリボン、離れた袖、お祓い棒。ほかの人物より細かい粒で組む。 */

const L = { H: 'hair', h: 'hairL', D: 'hairD', S: 'skin', s: 'skinD', R: 'red', r: 'redD', P: 'redL', W: 'cloth', w: 'clothD', Y: 'gold', T: 'tea', O: 'wood', B: 'shoe' };
const HEAD = [
  '....HHHHHH....',
  '..HHHHHHHHHD..',
  '.HHHhhHHHHHHD.',
  '.HHhhHHHHHHDD.',
  'HHHhHHHHHHHHDD',
  'HHHHHHHHHHHHDD',
  'HHsHHHsSHHHsDD',
  'HHSSHsSSHSSSDD',
  'HHSSSSSSSSSSDD',
  'HHSSSSSSSSSSDD',
  '.HsSSSSSSSSsD.',
];
const RIBBON = [
  '.WRRR........RRRW.',
  'WPPRRRr....rRRRRRW',
  'WPRRRRRrRRrRRRRRrW',
  'WRRRRRrrrrrrRRRRrW',
  'WRRRRr......rRRrrW',
  '.WRr..........rRW.',
  '..W............W..',
];
const DRESS = [
  '..wwYYww..',
  '..WWYYWw..',
  '..RRYYRr..',
  '..PRRRRr..',
  '.PRRRRRrr.',
  '.PRrRRrRr.',
  'PRRrRRrRrr',
  'WWWWWWWWww',
];
const TUBE = ['WW', 'PR', 'RR', 'Rr', 'Ww', 'HD', 'HD'];
const BACK_HAIR = ['DHHDHHDHHD', 'DHHDHHDHHD', 'DHHDHHDHHD', 'DHD.HD.DHD', '.D..D...D.'];
const SLEEVE = ['.WW.', 'WWWw', 'WWww', 'PRRr'];

export const reimu: CharacterPack = {
  assetId: 'fanart-reimu', version: '2.3.0',
  name: { ja: '博麗霊夢', en: 'Reimu Hakurei' },
  concept: { ja: '神社の巫女', en: 'The shrine maiden' },
  structure: { ja: '人型・大きなリボン・離れた袖・お祓い棒', en: 'Biped, large ribbon, detached sleeves, ritual wand' },
  palette: {
    materials: {
      ...family('hair', '#5a3e40', 0.17), ...family('red', '#dc2f38', 0.18), ...family('cloth', '#f0eef4', 0.5, 0.9), ...family('skin', '#fde0c6', 0.3, 0.93),
      gold: small('#f4c02c'), wood: small('#a8704a'), shoe: small('#5c3a34'), tea: small('#9cc25c'), eye: small('#9a3c30'),
      fx: ['#a01f36', '#d8343f', '#f2685a', '#ffffff'],
    },
    colors: { line: '#3a2226', white: '#ffffff', mouth: '#c2403c', blush: '#f8b4a0', fxA: '#ffffff', fxB: '#ffd0c0', fxC: '#f2685a' },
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
  }, 7),
  customNames: { 'custom:tea': { ja: 'お茶でひと息', en: 'Tea break' } },
  proportions: FINE_PROPORTIONS,
  contacts,
  build(ctx) {
    const { pose } = ctx, tea = pose.extra < -0.5;
    const k = body(ctx, !tea), { hx } = k, top = topOf(k), lag = k.hair[1]!;
    // 胴が細いぶん、腕を内側へ寄せる。肩より上げた手は、袖が顔にかからないように外へ逃がす
    const fit = (q: Point, side: -1 | 1): Point => ({ x: q.x + side * (Math.max(0, Math.min(1, (k.c.y + 5 - q.y) / 8)) * 8 - 3), y: q.y });
    const grip = fit(k.handF, 1), wand = shaft({ x: grip.x + 2, y: grip.y }, Math.max(pose.prop, pose.prop * 0.6 + 4), G), reach = pose.prop > 55 ? 2 : pose.prop > 18 ? 4 : 6, tip = wand(reach);
    const arm = (pts: typeof k.armN, name: string, z: number, side: -1 | 1) => layer(name, z, (p) => {
      const at = chain(pts.map((q, i) => (i === 0 ? { x: q.x - side * 3, y: q.y } : fit(q, side)))), hand = at.at(-1)!;
      at.forEach((q, i) => fine(p, [i < 2 ? 'S' : 'W'], L, q.x, q.y - 1));
      // 袖は腕の向きによらず、口を下にして垂れる
      fine(p, ['S'], L, hand.x + side * 1.5, hand.y + 7);
      fine(p, SLEEVE, L, hand.x + side * 1.5, hand.y - 5);
    });
    return [
      layer('ribbon', Z.headBack, (p) => fine(p, RIBBON, L, hx + lag.x * 0.4, top - 3 * G + lag.y * 0.4)),
      layer('back-hair', Z.headBack + 1, (p) => tress(p, BACK_HAIR, L, hx, top + 10 * G, k.hair)),
      layer('legs', Z.limbFar, (p) => {
        for (const [f, s] of [[k.footF, 1], [k.footN, -1]] as const) { fine(p, ['ww', 'BB'], L, f.x + s, f.y - 3); }
      }),
      gown(k, DRESS, L),
      ...fineHead(k, HEAD, L),
      layer('hair-tubes', Z.face + 1, (p) => { for (const s of [-1, 1]) tress(p, TUBE, L, hx + s * 21, top + 7 * G, k.hair); }),
      ...(tea ? [] : [layer('wand', Z.limbNear - 3, (p) => {
        for (let n = -2; n <= reach; n++) fine(p, ['O'], L, wand(n).x, wand(n).y - 1);
        // 紙垂は棒の先から、左右へ折れながら垂れる
        fine(p, ['W.', 'WW', 'W.', 'Ww'], L, tip.x + 4, tip.y - 1);
        fine(p, ['.W', 'WW', '.W', 'Ww'], L, tip.x - 4, tip.y - 1);
      })]),
      arm(k.armF, 'arm-far', Z.limbNear - 2, 1),
      arm(k.armN, 'arm-near', Z.limbNear, -1),
      ...(tea ? [layer('cup', Z.limbNear + 2, (p) => fine(p, ['TTTT', 'OOOO', '.OO.'], L, k.c.x, k.handN.y - 7))] : []),
    ];
  },
};
