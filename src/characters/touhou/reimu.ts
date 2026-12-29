import { derive } from '../../engine/clips/derive.ts';
import { HELD_CLIPS } from '../../engine/clips/held.ts';
import { Z, type PixelPart } from '../../engine/layer.ts';
import type { CharacterPack } from '../../engine/pack.ts';
import { bipedContacts } from '../../engine/rig/biped.ts';
import { arm, axis, bodice, body, bow, FLY_FEET, head, layer, legs, lock, skirt } from './kit.ts';

/** 博麗霊夢（二次創作）: 大きなリボン、離れた袖、お祓い棒。 */

const PAPER: PixelPart = {
  anchor: { x: 1, y: 0 },
  legend: { k: 'cloth.o', w: 'cloth.l', d: 'cloth.d' },
  rows: ['kkkkk...', 'kwwwk...', 'kwwdk...', 'kkwwkk..', '.kwwwk..', '.kwwdkk.', '.kkwwwk.', '..kwwdkk', '..kkwwwk', '...kwwwk', '...kkkkk'],
};
const CUP: PixelPart = {
  anchor: { x: 2, y: 3 },
  legend: { k: 'wood.o', g: 'tea', w: 'cloth.l', d: 'cloth.d' },
  rows: ['kkkkkk', 'kggggk', 'kwwwdk', 'kwwwdk', '.kwdk.', '.kkkk.'],
};

export const reimu: CharacterPack = {
  assetId: 'fanart-reimu', version: '1.0.0',
  name: { ja: '博麗霊夢', en: 'Reimu Hakurei' },
  concept: { ja: '神社の巫女', en: 'The shrine maiden' },
  structure: { ja: '人型・大きなリボン・離れた袖・お祓い棒', en: 'Biped, large ribbon, detached sleeves, ritual wand' },
  palette: {
    materials: {
      skin: ['#5a2b2e', '#d98a70', '#f6c09c', '#ffe0c2'],
      hair: ['#1a1422', '#30243a', '#4b3950', '#71586f'],
      red: ['#48101f', '#a01f36', '#d8343f', '#f2685a', '#ff9f86'],
      cloth: ['#4b4460', '#a9a9c6', '#dcdfee', '#ffffff'],
      gold: ['#5c3a1e', '#b57a27', '#e8b13c', '#ffe07a'],
      wood: ['#3a2226', '#7a4a34', '#a8704a', '#d6a26c'],
      fx: ['#a01f36', '#d8343f', '#f2685a', '#ffffff'],
    },
    colors: { line: '#1a1422', white: '#ffffff', 'iris.m': '#6e2f2a', 'iris.l': '#c9694a', mouth: '#a8333a', mouthL: '#f08a74', blush: '#f2977e', tea: '#8fb85a', fxA: '#ffffff', fxB: '#ffd0c0', fxC: '#f2685a' },
  },
  directions: { east: 'native', west: 'mirror', front: 'unsupported', back: 'unsupported' },
  clips: {
    ...HELD_CLIPS,
    fly: derive(HELD_CLIPS.fly, { tracks: FLY_FEET }),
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
  },
  customNames: { 'custom:tea': { ja: 'お茶でひと息', en: 'Tea break' } },
  proportions: { headTop: 24, neck: 52, ground: 80 },
  contacts: bipedContacts,
  build(ctx) {
    const k = body(ctx), { hx, hy, c, j, pose } = k;
    const tea = pose.extra < -0.5;
    const wand = axis(j.armF.end, pose.prop), reach = 19 - Math.max(0, pose.extra) * 0.7, tip = wand.at(reach - 1);
    const bx = hx - 5, by = hy - 13;
    return [
      layer('back-hair', Z.headBack, (p) => {
        p.ribbon(lock(k, hx - 8, hy + 5, -0.9, 4.2), 6.5, 2.2, 'hair', { bias: -0.15 });
        p.ribbon(lock(k, hx - 3, hy + 6, -0.6, 4), 5.5, 2.2, 'hair', { bias: -0.25 });
      }),
      ...legs(k, 'cloth', 'wood', 'skin'),
      ...(tea ? [] : [
        layer('wand', Z.limbFar + 4, (p) => p.capsule(wand.at(-6), wand.at(reach), 1.1, 1.1, 'wood', { bias: 0.15 })),
        layer('paper', Z.limbFar + 5, (p) => { p.part(PAPER, tip.x + 1, tip.y - 1, true); p.part(PAPER, tip.x + 1, tip.y - 2); }, false),
      ]),
      arm(j.armF, { kind: 'detached', mat: 'cloth', cuff: 'red' }, true),
      layer('dress', Z.torso, (p) => {
        skirt(p, k, { mat: 'red', trim: 'cloth', zigzag: 'cloth.l' });
        bodice(p, k, 'red');
      }),
      layer('collar', Z.torso + 3, (p) => {
        p.poly([{ x: c.x - 5, y: c.y - 1 }, { x: c.x + 6, y: c.y - 1 }, { x: c.x + 7, y: c.y + 3 }, { x: c.x + 3, y: c.y + 2 }, { x: c.x - 6, y: c.y + 3 }], 'cloth');
        p.poly([{ x: c.x + 2, y: c.y + 1 }, { x: c.x + 5, y: c.y + 1 }, { x: c.x + 6, y: c.y + 7 }, { x: c.x + 3.5, y: c.y + 9 }, { x: c.x + 1, y: c.y + 7 }], 'gold');
      }),
      ...head(k, { hair: 'hair', side: 8, fringe: [[-5, 1], [-2, 1], [1, -2], [4, 1.5], [7, -2], [10, 1], [12, -1]] }),
      layer('hair-tubes', Z.face + 1, (p) => {
        const s = k.hair[0]!, w = Math.max(0, pose.wind) * 0.3;
        p.capsule({ x: hx - 8, y: hy + 5 }, { x: hx - 8.5 + s.x - w, y: hy + 15 }, 2.4, 1.6, 'hair');
        p.capsule({ x: hx - 8.2, y: hy + 8 }, { x: hx - 8.5 + s.x * 0.6 - w * 0.6, y: hy + 11.5 }, 2.8, 2.8, 'red');
        p.markLine(hx - 11, hy + 7, hx - 5, hy + 7, 'cloth.l');
        p.markLine(hx - 12, hy + 13, hx - 5, hy + 13, 'cloth.l');
      }),
      layer('ribbon', Z.head + 6, (p) => {
        const d = k.hair[1]!;
        p.poly([{ x: bx - 2, y: by }, { x: bx - 12 + d.x, y: by + 11 + d.y }, { x: bx - 15 + d.x, y: by + 7 + d.y }, { x: bx - 5, y: by - 2 }], 'red', { bias: -0.15 });
        bow(p, bx, by, 13, 7.5, 'red', 'cloth.l');
      }),
      arm(j.armN, { kind: 'detached', mat: 'cloth', cuff: 'red' }, false),
      ...(tea ? [layer('cup', Z.limbNear + 2, (p) => p.part(CUP, j.armN.end.x + 2, j.armN.end.y - 1), false)] : []),
    ];
  },
};

