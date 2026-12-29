import { BIPED_CLIPS } from '../../engine/clips/biped.ts';
import { derive } from '../../engine/clips/derive.ts';
import { Z, type PixelPart } from '../../engine/layer.ts';
import type { CharacterPack } from '../../engine/pack.ts';
import { bipedContacts } from '../../engine/rig/biped.ts';
import { apron, arm, axis, bodice, body, bow, FLY_FEET, head, layer, legs, skirt } from './kit.ts';

/** 十六夜咲夜（二次創作）: 銀髪の編み込み、メイド服、懐中時計。 */

const WATCH: PixelPart = {
  anchor: { x: 4, y: 0 },
  legend: { k: 'gold.o', g: 'gold.m', l: 'gold.l', w: 'cloth.l', d: 'cloth.d', n: 'line' },
  rows: ['...kkk...', '...kgk...', '..kkkkk..', '.klwwwgk.', 'klwwnwwgk', 'kgwwnnwgk', 'kgwwwwwgk', '.kgdddgk.', '..kkkkk..'],
};

export const sakuya: CharacterPack = {
  assetId: 'fanart-sakuya', version: '1.0.0',
  name: { ja: '十六夜咲夜', en: 'Sakuya Izayoi' },
  concept: { ja: '紅い館のメイド長', en: 'Head maid of the scarlet manor' },
  structure: { ja: '人型・編み込み・前掛け・小さな持ち物', en: 'Biped, braids, apron, small props' },
  palette: {
    materials: {
      skin: ['#5a2b2e', '#d98a70', '#f6c09c', '#ffe0c2'],
      hair: ['#3a3e5c', '#8088ac', '#b8c0d8', '#e2e8f4', '#ffffff'],
      blue: ['#161c3c', '#2a3870', '#40569c', '#6f8bcc'],
      cloth: ['#4b4a66', '#a9b0cb', '#dde3f0', '#ffffff'],
      green: ['#12382c', '#24704c', '#3fa468', '#82d490'],
      gold: ['#5c3a1e', '#b57a27', '#e8b13c', '#ffe07a'],
      steel: ['#1f2738', '#66728f', '#a8b6cc', '#eef6ff'],
      black: ['#100d18', '#24202f', '#393448', '#5c556e'],
      fx: ['#66728f', '#a8b6cc', '#eef6ff', '#ffffff'],
    },
    colors: { line: '#23233c', white: '#ffffff', 'iris.m': '#33509a', 'iris.l': '#7ea6e4', mouth: '#a8333a', mouthL: '#f08a74', blush: '#f2977e', fxA: '#ffffff', fxB: '#c8dcff', fxC: '#7ea6e4' },
  },
  directions: { east: 'native', west: 'mirror', front: 'unsupported', back: 'unsupported' },
  clips: {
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
  },
  customNames: { 'custom:watch': { ja: '懐中時計を確かめる', en: 'Check the pocket watch' } },
  proportions: { headTop: 24, neck: 52, ground: 80 },
  contacts: bipedContacts,
  build(ctx) {
    const k = body(ctx), { hx, hy, c, b, j, pose } = k, d = k.hair[1]!;
    const knife = axis(j.armN.end, pose.prop), holding = pose.extra > 0.5 && pose.extra < 1.5, watch = pose.extra >= 1.5;
    const braid = (x: number, name: string, z: number, bias: number) => layer(name, z, (p) => {
      for (let i = 0; i < 3; i++) p.ellipse(x + d.x * i * 0.2, hy + 6 + i * 3.1, 2.5, 2.1, 'hair', { bias: bias + (i % 2 ? -0.2 : 0.1) });
      bow(p, x + d.x * 0.5, hy + 15, 3.8, 2.8, 'green');
    });
    return [
      layer('back-hair', Z.headBack, (p) => {
        p.ellipse(hx - 6 + d.x * 0.3, hy + 6, 9, 8, 'hair', { bias: -0.3 });
        for (const [x, y] of [[-13, 12], [-8, 14], [-3, 14]] as const) p.capsule({ x: hx + x + 2, y: hy + 6 }, { x: hx + x + d.x * 0.6, y: hy + y }, 3, 1.4, 'hair', { bias: -0.25 });
      }),
      ...legs(k, 'cloth', 'black'),
      arm(j.armF, { kind: 'puff', mat: 'cloth' }, true),
      layer('apron-bow', Z.torso - 1, (p) => { const h = k.hem; p.poly([{ x: b.x - 5, y: b.y - 5 }, { x: b.x - 13 + h.x, y: b.y + 5 }, { x: b.x - 9 + h.x, y: b.y + 6 }, { x: b.x - 4, y: b.y - 2 }], 'cloth', { bias: -0.2 }); bow(p, b.x - 6, b.y - 4, 5.5, 4, 'cloth'); }),
      layer('dress', Z.torso, (p) => { skirt(p, k, { mat: 'blue', trim: 'cloth' }); bodice(p, k, 'blue', 'cloth'); }),
      layer('apron', Z.torso + 2, (p) => apron(p, k, 'cloth', 4)),
      layer('collar', Z.torso + 3, (p) => { p.poly([{ x: c.x - 5, y: c.y - 1 }, { x: c.x + 6, y: c.y - 1 }, { x: c.x + 6, y: c.y + 2 }, { x: c.x - 5, y: c.y + 2 }], 'cloth'); bow(p, c.x + 3, c.y + 3, 4, 2.8, 'green'); }),
      ...head(k, { hair: 'hair', side: 8, fringe: [[-5, 1], [-2, 2], [1, 0], [3, 2.5], [6, -1], [9, 2], [12, 0]] }),
      braid(hx - 8, 'braid-near', Z.face + 1, 0.05),
      braid(hx + 13, 'braid-far', Z.head - 1, -0.15),
      layer('headdress', Z.head + 4, (p) => {
        for (let i = 0; i < 7; i++) { const a = (-150 + i * 20) * Math.PI / 180; p.ellipse(hx - 1 + Math.cos(a) * 14, hy - 0.5 + Math.sin(a) * 14, 2.8, 2.8, 'cloth', { bias: i % 2 ? -0.15 : 0.15 }); }
      }),
      ...(holding ? [layer('knife', Z.limbNear - 1, (p) => { p.capsule(knife.at(-2), knife.at(3), 1.3, 1.3, 'black'); p.poly([knife.at(3, -1.8), knife.at(9, -1.8), knife.at(14, 0), knife.at(9, 1.8), knife.at(3, 1.8)], 'steel', { bias: 0.2 }); })] : []),
      ...(watch ? [layer('watch', Z.limbNear + 2, (p) => { p.line(j.armN.end.x + 1, j.armN.end.y - 1, j.armN.end.x + 4, j.armN.end.y - 7, 'gold.o'); p.part(WATCH, j.armN.end.x + 4, j.armN.end.y - 8); }, false)] : []),
      arm(j.armN, { kind: 'puff', mat: 'cloth' }, false),
    ];
  },
};
