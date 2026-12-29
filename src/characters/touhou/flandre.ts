import { BIPED_CLIPS } from '../../engine/clips/biped.ts';
import { derive } from '../../engine/clips/derive.ts';
import { Z, type LayerPainter, type PixelPart } from '../../engine/layer.ts';
import type { CharacterPack } from '../../engine/pack.ts';
import { bipedContacts } from '../../engine/rig/biped.ts';
import type { Point } from '../../engine/types.ts';
import { arm, bodice, body, bow, FLY_FEET, head, layer, legs, lock, mobCap, skirt } from './kit.ts';

/** フランドール・スカーレット（二次創作）: 枝のような羽に下がる七色の結晶、横で結んだ金髪。 */

const BEAR: PixelPart = {
  anchor: { x: 6, y: 7 },
  legend: { k: 'bear.o', d: 'bear.d', m: 'bear.m', l: 'bear.l', n: 'line', r: 'red.m' },
  rows: ['.kkk...kkk..', 'kmlkkkkkmlk.', 'kmmllllmmmk.', '.kmlllmmmk..', '.klnmmnmmk..', '.kmmnnmmdk..', '..kmmmmdk...', '..krrrrrk...', '.kmmllmmmk..', 'kmkmllmmkdk.', 'kkkmmmmdkkk.', '..kmmkmdk...', '..kmdkmdk...', '..kkk.kkk...'],
};
const GEMS = ['gemR', 'gemO', 'gemY', 'gemG', 'gemB', 'gemV'] as const;

export const flandre: CharacterPack = {
  assetId: 'fanart-flandre', version: '1.0.0',
  name: { ja: 'フランドール・スカーレット', en: 'Flandre Scarlet' },
  concept: { ja: '紅い館の妹', en: 'The younger sister of the scarlet manor' },
  structure: { ja: '人型・枝と結晶の翼・横結びの髪・帽子', en: 'Biped, branch-and-crystal wings, side ponytail, cap' },
  palette: {
    materials: {
      skin: ['#5a2b2e', '#d98a70', '#f8c8a8', '#ffe6cc'],
      hair: ['#5c3418', '#c08a34', '#f2c558', '#ffe690', '#fff6c4'],
      red: ['#48101f', '#a01f36', '#d8343f', '#f2685a'],
      cloth: ['#5a4460', '#bcaac4', '#ece2ee', '#ffffff'],
      gold: ['#5c3a1e', '#c8862c', '#f2c04a', '#ffe88a'],
      branch: ['#100d18', '#2c2234', '#4c3c50', '#7a6478'],
      bear: ['#3a2226', '#8a5a3a', '#bc8450', '#e4b47c'],
      fx: ['#a01f36', '#d8343f', '#f2685a', '#fff6c4'],
    },
    colors: { line: '#2b1a1c', white: '#ffffff', 'iris.m': '#b01c34', 'iris.l': '#ff6a5c', mouth: '#a8333a', mouthL: '#f2685a', blush: '#f2977e', gemR: '#ff5a5a', gemO: '#ffa23c', gemY: '#ffe65a', gemG: '#6ee07a', gemB: '#5ab8ff', gemV: '#b888ff', shine: '#ffffff', fxA: '#fff6c4', fxB: '#ffa23c', fxC: '#f2685a' },
  },
  directions: { east: 'native', west: 'mirror', front: 'unsupported', back: 'unsupported' },
  clips: {
    ...BIPED_CLIPS,
    idle: derive(BIPED_CLIPS.idle, { waves: [{ channel: 'wind', amp: 1, cycles: 1, phase: 0.1 }, { channel: 'flap', amp: 0.5, cycles: 1 }] }),
    fly: derive(BIPED_CLIPS.fly, { tracks: FLY_FEET, waves: [{ channel: 'flap', amp: 1.4, cycles: 2 }] }),
    jump: derive(BIPED_CLIPS.jump, { tracks: { flap: [0, 0, 2, 1, 3, -1.4, 5, 1, 6, -1, 9, 0.6, 11, 0] } }),
    cast: derive(BIPED_CLIPS.cast, { tracks: { flap: [0, 0, 10, 1.4, 11, -1.4, 14, -1, 17, 0] } }),
    'custom:plush': {
      id: 'custom:plush', frames: 28, loop: false,
      tracks: {
        // ぬいぐるみを抱え、ぎゅっと頬を寄せ、高い高いをして、また抱く
        extra: [0, 0, 2, 0, 3, 1, 25, 1, 26, 0],
        aN: [0, 8, 4, 52, 6, 60, 11, 58, 14, 104, 19, 100, 22, 56, 25, 48, 27, 8], bN: [0, 14, 4, 58, 7, 74, 11, 72, 14, 12, 19, 14, 22, 70, 25, 50, 27, 14],
        aF: [0, 10, 4, 56, 6, 64, 11, 62, 14, 112, 19, 108, 22, 60, 25, 52, 27, 10], bF: [0, 16, 4, 40, 7, 54, 11, 52, 14, 8, 19, 10, 22, 50, 25, 36, 27, 16],
        lean: [0, 0, 6, 2, 9, 3, 13, -2, 16, -2, 22, 2, 27, 0], headX: [0, 0, 7, 1, 11, 1, 14, 0], headY: [0, 0, 6, 1, 8, 2, 10, 1, 13, 0, 22, 2, 27, 0],
        crouch: [0, 0, 5, 1, 8, 2, 11, 3, 13, -1, 16, 0, 19, 1, 22, 2, 27, 0], y: [12, 0, 14, -3, 15, -4, 16, -2, 17, 0], fNx: [0, 0, 5, -2, 23, -2, 27, 0], fNy: [12, 0, 15, 3, 17, 0], fFy: [12, 0, 15, 2, 17, 0],
        flap: [0, 0, 7, 1, 11, 1, 14, -1.4, 17, 0.6, 20, -0.6, 23, 0], wind: [0, 0, 8, -1, 14, 2, 18, 0, 27, 0],
      },
      face: [[0, 'neutral'], [4, 'happy'], [7, 'blink'], [11, 'happy'], [14, 'talk'], [18, 'happy'], [21, 'blink'], [24, 'neutral']],
      events: { 13: ['takeoff'], 15: ['apex'], 17: ['land'] },
      fx: [{ kind: 'spark', start: 14, life: 5, x: 74, y: 44, size: 12, back: true }],
    },
  },
  customNames: { 'custom:plush': { ja: 'ぬいぐるみを抱きしめる', en: 'Hug a plush bear' } },
  proportions: { headTop: 24, neck: 52, ground: 80 },
  contacts: bipedContacts,
  build(ctx) {
    const k = body(ctx), { hx, hy, c, j, pose } = k;
    const wing = (p: LayerPainter, side: 1 | -1, bias: number) => {
      const o = { x: c.x - 3 + side * 2, y: c.y + 6 }, r = side < 0 ? 1 : 0.7;
      const at = (x: number, y: number): Point => ({ x: o.x + side * x * r, y: o.y + (y + pose.flap * x * 0.25) * r });
      const bones = [at(0, 0), at(8, -9), at(16, -13), at(24, -12), at(31, -7)];
      p.ribbon(bones, 1.6, 1, 'branch', { bias });
      GEMS.forEach((gem, i) => {
        const t = 0.8 + i * 0.62, n = Math.min(3, Math.floor(t)), f = t - n, q = { x: bones[n]!.x + (bones[n + 1]!.x - bones[n]!.x) * f, y: bones[n]!.y + (bones[n + 1]!.y - bones[n]!.y) * f };
        const x = Math.round(q.x), y = Math.round(q.y) + 2, tall = side < 0 ? 7 : 5;
        for (let v = 0; v < tall; v++) for (let u = -1; u <= 1; u++) if (u === 0 || (v > 0 && v < tall - 2)) p.px(x + u, y + v, u < 0 && v < 3 ? 'shine' : gem);
      });
    };
    return [
      layer('wing-far', Z.accessoryBack - 1, (p) => wing(p, 1, -0.3)),
      layer('wing-near', Z.accessoryBack, (p) => wing(p, -1, 0.1)),
      layer('back-hair', Z.headBack, (p) => {
        const d = k.hair[1]!;
        p.ellipse(hx - 5 + d.x * 0.3, hy + 6, 9, 7.5, 'hair', { bias: -0.25 });
        for (const [x, y] of [[-12, 12], [-7, 14], [-2, 13]] as const) p.capsule({ x: hx + x + 2, y: hy + 6 }, { x: hx + x + d.x * 0.6, y: hy + y }, 3, 1.3, 'hair', { bias: -0.2 });
      }),
      ...legs(k, 'cloth', 'red'),
      arm(j.armF, { kind: 'puff', mat: 'cloth' }, true),
      layer('dress', Z.torso, (p) => { skirt(p, k, { mat: 'red', trim: 'cloth', zigzag: 'cloth.l' }); bodice(p, k, 'red'); }),
      layer('collar', Z.torso + 3, (p) => { p.poly([{ x: c.x - 5, y: c.y - 1 }, { x: c.x + 6, y: c.y - 1 }, { x: c.x + 6, y: c.y + 2 }, { x: c.x - 5, y: c.y + 3 }], 'cloth'); p.poly([{ x: c.x + 2, y: c.y + 1 }, { x: c.x + 5, y: c.y + 1 }, { x: c.x + 6, y: c.y + 7 }, { x: c.x + 3, y: c.y + 9 }, { x: c.x + 1, y: c.y + 6 }], 'gold'); }),
      ...head(k, { hair: 'hair', side: 9, volume: 0.3, fringe: [[-5, 2], [-3, 1], [0, 3], [2, 0], [5, 2.5], [8, 0], [10, 2], [12.5, 1]] }),
      ...mobCap(k, 'cloth', 'red'),
      layer('cap-bow', Z.head + 4, (p) => bow(p, hx + 6, hy - 9, 5.5, 4.5, 'red')),
      layer('side-tail', Z.face + 1, (p) => {
        p.ribbon(lock(k, hx - 11, hy - 1, -1.1, 3.8), 4.2, 2, 'hair', { bias: 0.05 });
        p.ellipse(hx - 11, hy - 1, 2.4, 2.2, 'red');
      }),
      ...(pose.extra > 0.5 ? [layer('bear', Z.limbNear - 1, (p) => p.part(BEAR, (j.armN.end.x + j.armF.end.x) / 2 + 1, (j.armN.end.y + j.armF.end.y) / 2 - (pose.aN > 90 ? 3 : 0)), false)] : []),
      arm(j.armN, { kind: 'puff', mat: 'cloth' }, false),
    ];
  },
};
