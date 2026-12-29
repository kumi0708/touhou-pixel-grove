import { derive } from '../../engine/clips/derive.ts';
import { HELD_CLIPS } from '../../engine/clips/held.ts';
import { Z, type LayerPainter, type PixelPart } from '../../engine/layer.ts';
import type { CharacterPack } from '../../engine/pack.ts';
import { bipedContacts } from '../../engine/rig/biped.ts';
import type { Point } from '../../engine/types.ts';
import { apron, arm, axis, bodice, body, bow, head, layer, legs, lock, skirt } from './kit.ts';

/** 霧雨魔理沙（二次創作）: つばの広い帽子、金髪、箒。飛ぶときは箒に腰かける。 */

const MUSHROOM: PixelPart = {
  anchor: { x: 4, y: 8 },
  legend: { k: 'wood.o', r: 'capR', l: 'capL', w: 'cloth.l', d: 'cloth.d' },
  rows: ['..kkkkk..', '.krrwrrk.', 'krlrrrwrk', 'kwlrrrrrk', 'krrrwrrrk', '.kkkkkkk.', '..kwwdk..', '..kwwdk..', '...kkk...'],
};

export const marisa: CharacterPack = {
  assetId: 'fanart-marisa', version: '1.0.0',
  name: { ja: '霧雨魔理沙', en: 'Marisa Kirisame' },
  concept: { ja: '森の魔法使い', en: 'The witch of the forest' },
  structure: { ja: '人型・大きな帽子・箒（飛行時は腰かける）', en: 'Biped, wide hat, broom she rides in flight' },
  palette: {
    materials: {
      skin: ['#5a2b2e', '#d98a70', '#f6c09c', '#ffe0c2'],
      hair: ['#5c3418', '#bd7a2a', '#efb846', '#ffdf78', '#fff3b0'],
      black: ['#12101c', '#252336', '#3a3850', '#5b5a7a', '#8482a4'],
      cloth: ['#4b4a66', '#a9b0cb', '#dde3f0', '#ffffff'],
      wood: ['#3a2226', '#7a4a34', '#a8704a', '#d6a26c'],
      straw: ['#5a3a1c', '#a8762c', '#d6a545', '#f3d27a'],
      fx: ['#bd7a2a', '#efb846', '#ffdf78', '#ffffff'],
    },
    colors: { line: '#2b1a1c', white: '#ffffff', 'iris.m': '#8a5518', 'iris.l': '#efb846', mouth: '#a8333a', mouthL: '#f08a74', blush: '#f2977e', capR: '#c8433c', capL: '#f07a5c', fxA: '#ffffff', fxB: '#ffe98a', fxC: '#8fd0f0' },
  },
  directions: { east: 'native', west: 'mirror', front: 'unsupported', back: 'unsupported' },
  clips: {
    ...HELD_CLIPS,
    jump: derive(HELD_CLIPS.jump, { tracks: { y: [0, 0, 2, 0, 3, -3, 4, -6, 5, -8, 6, -9, 7, -7, 8, -4, 9, 0, 11, 0] } }),
    fly: derive(HELD_CLIPS.fly, {
      tracks: { y: [0, -7, 6, -10], lean: [0, 3, 6, 4], extra: [0, 2], prop: [0, 88, 6, 84], aF: [0, 52, 6, 56], bF: [0, 14], aN: [0, 40, 6, 46], bN: [0, 22], fNx: [0, 6, 6, 4], fNy: [0, 0, 6, 1], fFx: [0, 3, 6, 5], fFy: [0, 1, 6, 0], wind: [0, 6, 6, 5] },
      fx: [{ kind: 'stars', start: 0, life: 6, x: 18, y: 66, size: 8, back: true }, { kind: 'stars', start: 6, life: 6, x: 18, y: 66, size: 8, back: true }],
      note: { ja: '箒に腰かけて飛ぶ', en: 'Rides sidesaddle on her broom' },
    }),
    attack: derive(HELD_CLIPS.attack, {
      tracks: { extra: [0, 0], prop: [0, 3, 2, 34, 3, 48, 4, -30, 5, -80, 7, -86, 9, -36, 11, 3], aF: [0, 46, 2, 20, 3, 4, 4, 44, 5, 72, 8, 64, 11, 46], bF: [0, 36, 3, 20, 5, 6, 8, 14, 11, 36] },
      fx: [{ kind: 'dust', start: 5, life: 4, x: 80, y: 74, size: 11 }, { kind: 'stars', start: 5, life: 5, x: 80, y: 62, size: 10 }],
    }),
    cast: derive(HELD_CLIPS.cast, { fx: [{ kind: 'charge', start: 3, life: 8, x: 72, y: 56, size: 13 }, { kind: 'stars', start: 11, life: 6, x: 78, y: 54, size: 14 }, { kind: 'burst', start: 11, life: 6, x: 78, y: 54, size: 13 }] }),
    victory: derive(HELD_CLIPS.victory, { tracks: { y: [0, 0, 2, 0, 3, -3, 4, -5, 5, -5, 6, -3, 7, 0, 17, 0] } }),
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
  },
  customNames: { 'custom:forage': { ja: 'きのこを見つける', en: 'Find a mushroom' } },
  proportions: { headTop: 24, neck: 52, ground: 80 },
  contacts: bipedContacts,
  build(ctx) {
    const k = body(ctx), { hx, hy, c, b, j, pose } = k;
    const riding = pose.extra > 1.5;
    const hold: Point = riding ? { x: b.x + 4, y: b.y + 4 } : j.armF.end;
    const stick = axis(hold, pose.prop);
    // 穂先が地面へめり込まない長さに、握る位置で調整する
    const low = riding ? 25 : Math.max(1, Math.min(16, (j.root.y - 5.5 - hold.y) / Math.max(0.35, Math.abs(stick.up.y)) - 3));
    const broom = (p: LayerPainter) => {
      p.capsule(stick.at(-low + 4), stick.at(riding ? 19 : 33 - low), 1.1, 1.1, 'wood', { bias: 0.15 });
      p.capsule(stick.at(-low + 4), stick.at(-low - 3), 2, 4.3, 'straw');
      const n = stick.at(-low + 3, -2), m = stick.at(-low + 3, 2);
      p.markLine(n.x, n.y, m.x, m.y, 'capR');
      for (const s of [-2, 0, 2]) { const q = stick.at(-low - 1, s * 0.6), r = stick.at(-low - 5, s); p.markLine(q.x, q.y, r.x, r.y, 'straw.d'); }
    };
    const tip = k.hair[2]!;
    return [
      layer('back-hair', Z.headBack, (p) => {
        p.ribbon(lock(k, hx - 9, hy + 5, -1.4, 4), 6, 2.6, 'hair', { bias: -0.12 });
        p.ribbon(lock(k, hx - 3, hy + 6, -0.8, 4), 5.6, 2.4, 'hair', { bias: -0.25 });
      }),
      ...legs(k, 'cloth', 'black'),
      layer('broom', Z.limbFar + 4, broom),
      arm(j.armF, { kind: 'puff', mat: 'cloth' }, true),
      layer('dress', Z.torso, (p) => { skirt(p, k, { mat: 'black', trim: 'cloth' }); bodice(p, k, 'black'); }),
      layer('apron', Z.torso + 2, (p) => apron(p, k, 'cloth')),
      layer('collar', Z.torso + 3, (p) => p.poly([{ x: c.x - 4, y: c.y - 1 }, { x: c.x + 6, y: c.y - 1 }, { x: c.x + 6, y: c.y + 2 }, { x: c.x + 3, y: c.y + 4 }, { x: c.x - 4, y: c.y + 2 }], 'cloth')),
      ...head(k, { hair: 'hair', side: 9, volume: 0.6, fringe: [[-5, 1], [-3, 2], [0, -1], [3, 2], [6, -1], [9, 2], [12, 0]] }),
      layer('braid', Z.face + 1, (p) => {
        const d = k.hair[0]!, w = Math.max(0, pose.wind) * 0.25;
        for (let i = 0; i < 4; i++) p.ellipse(hx - 8.5 + (d.x - w) * i * 0.35, hy + 6 + i * 3, 2.7 - i * 0.15, 2.2, 'hair', { bias: i % 2 ? -0.18 : 0.12 });
        bow(p, hx - 8.5 + (d.x - w) * 1.3, hy + 17, 4, 2.6, 'cloth');
      }),
      layer('hat-cone', Z.head + 2, (p) => {
        p.poly([{ x: hx - 13, y: hy - 7 }, { x: hx - 11, y: hy - 14 }, { x: hx - 7, y: hy - 20 }, { x: hx + 1, y: hy - 22 }, { x: hx + 7, y: hy - 17 }, { x: hx + 11, y: hy - 7 }], 'black');
        p.ribbon([{ x: hx - 3, y: hy - 18 }, { x: hx - 9, y: hy - 22 }, { x: hx - 14 + tip.x * 0.6, y: hy - 21.5 + tip.y * 0.4 }, { x: hx - 18 + tip.x, y: hy - 18 + tip.y * 0.6 }], 5, 1.5, 'black');
        p.poly([{ x: hx - 13, y: hy - 11 }, { x: hx + 10, y: hy - 12 }, { x: hx + 11, y: hy - 7 }, { x: hx - 13, y: hy - 7 }], 'cloth');
      }),
      layer('hat-brim', Z.head + 3, (p) => {
        p.ellipse(hx - 1, hy - 6, 20, 4, 'black', { bias: 0.1 });
        p.markLine(hx - 17, hy - 4, hx + 15, hy - 4, 'cloth.m');
      }),
      layer('hat-bow', Z.head + 4, (p) => bow(p, hx + 5, hy - 10, 7, 4.5, 'cloth')),
      ...(pose.extra > 0.5 && !riding ? [layer('mushroom', Z.limbNear - 1, (p) => p.part(MUSHROOM, j.armN.end.x + 1, j.armN.end.y + 1), false)] : []),
      arm(j.armN, { kind: 'puff', mat: 'cloth' }, false),
    ];
  },
};
