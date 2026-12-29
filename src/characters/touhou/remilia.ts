import { BIPED_CLIPS } from '../../engine/clips/biped.ts';
import { derive } from '../../engine/clips/derive.ts';
import { Z, type LayerPainter } from '../../engine/layer.ts';
import type { CharacterPack } from '../../engine/pack.ts';
import { bipedContacts } from '../../engine/rig/biped.ts';
import type { Point } from '../../engine/types.ts';
import { arm, axis, bodice, body, bow, FLY_FEET, head, layer, legs, mobCap, skirt } from './kit.ts';

/** レミリア・スカーレット（二次創作）: 蝙蝠の翼、薄紅の帽子と服。 */

export const remilia: CharacterPack = {
  assetId: 'fanart-remilia', version: '1.0.0',
  name: { ja: 'レミリア・スカーレット', en: 'Remilia Scarlet' },
  concept: { ja: '紅い館の主', en: 'Mistress of the scarlet manor' },
  structure: { ja: '人型・羽ばたく大きな翼・帽子・日傘', en: 'Biped, large flapping wings, cap, parasol' },
  palette: {
    materials: {
      skin: ['#5a2b3a', '#d9928a', '#f7ccb8', '#ffe8da'],
      hair: ['#343a6c', '#6f7cb8', '#a2b0e0', '#d0dcfa', '#f0f6ff'],
      pink: ['#6a2c48', '#cc7e98', '#f2b4c2', '#ffdce2', '#fff4f4'],
      red: ['#48101f', '#a01f36', '#d8343f', '#f2685a'],
      wing: ['#0e0a18', '#2a1c34', '#46304e', '#745074'],
      lace: ['#5a4460', '#cdb0c0', '#f4e6ec', '#ffffff'],
      wood: ['#2e1a22', '#6a3c3a', '#98604c', '#c8946c'],
      fx: ['#a01f36', '#d8343f', '#f2685a', '#ffd8d0'],
    },
    colors: { line: '#2c1c38', white: '#ffffff', 'iris.m': '#b01c34', 'iris.l': '#ff6a5c', mouth: '#8c2434', mouthL: '#f08a8a', blush: '#f49aa0', fxA: '#fff0e8', fxB: '#ff9a90', fxC: '#d8343f' },
  },
  directions: { east: 'native', west: 'mirror', front: 'unsupported', back: 'unsupported' },
  clips: {
    ...BIPED_CLIPS,
    idle: derive(BIPED_CLIPS.idle, { waves: [{ channel: 'wind', amp: 1, cycles: 1, phase: 0.1 }, { channel: 'flap', amp: 0.35, cycles: 1 }] }),
    fly: derive(BIPED_CLIPS.fly, { tracks: { ...FLY_FEET, aN: [0, -24, 6, -34], aF: [0, 50, 6, 60] }, waves: [{ channel: 'flap', amp: 1.5, cycles: 2 }] }),
    jump: derive(BIPED_CLIPS.jump, { tracks: { flap: [0, 0, 2, 1, 3, -1.4, 5, 1.2, 6, -1.2, 8, 0.8, 9, 0] } }),
    cast: derive(BIPED_CLIPS.cast, { tracks: { flap: [0, 0, 8, 1.2, 10, 1.4, 11, -1.4, 14, -1, 17, 0] } }),
    victory: derive(BIPED_CLIPS.victory, { tracks: { flap: [0, 0, 3, 1, 5, -1.4, 7, 0.6, 9, -1.2, 14, -1, 17, 0] } }),
    'custom:parasol': {
      id: 'custom:parasol', frames: 28, loop: false,
      tracks: {
        // 日傘を取り出して開き、くるりと回しながら上機嫌に歩幅を踏みかえ、閉じる
        extra: [0, 0, 3, 0, 4, 0.3, 6, 1, 22, 1, 24, 0.3, 25, 0], prop: [0, 12, 5, -8, 8, -16, 13, -21, 17, -11, 21, -16, 24, -4, 27, 12],
        aF: [0, 10, 4, 62, 7, 72, 22, 72, 27, 10], bF: [0, 16, 4, 60, 7, 52, 22, 52, 27, 16], aN: [0, 8, 8, -28, 20, -28, 27, 8], bN: [0, 14, 8, 82, 20, 82, 27, 14],
        lean: [0, 0, 9, 1, 13, -3, 17, 2, 21, 0, 27, 0], headX: [0, 0, 13, -1, 17, 1, 22, 0], headY: [0, 0, 8, 1, 12, 0, 16, 1, 22, 0],
        crouch: [0, 0, 5, 2, 7, 0, 11, 2, 13, 0, 15, 2, 17, 0, 27, 0], fNx: [0, 0, 11, 0, 13, -3, 17, 2, 21, 0], fNy: [10, 0, 12, 3, 13, 0], fFx: [0, 0, 14, 0, 17, 3, 22, 0], fFy: [14, 0, 16, 3, 17, 0],
        flap: [0, 0, 6, -1.2, 9, 0, 13, -0.8, 17, 0.4, 22, 0, 27, 0], wind: [0, 0, 7, 3, 10, 0, 27, 0], charge: [6, 0, 22, 6],
      },
      face: [[0, 'neutral'], [5, 'focus'], [7, 'happy'], [12, 'blink'], [13, 'happy'], [23, 'neutral']],
    },
  },
  customNames: { 'custom:parasol': { ja: '日傘をさす', en: 'Open the parasol' } },
  proportions: { headTop: 24, neck: 52, ground: 80 },
  contacts: bipedContacts,
  build(ctx) {
    const k = body(ctx), { hx, hy, c, b, j, pose } = k, d = k.hair[1]!;
    const wing = (p: LayerPainter, side: 1 | -1, bias: number) => {
      const o = { x: c.x - 3 + side * 2, y: c.y + 6 }, f = pose.flap, r = side < 0 ? 1 : 0.72;
      const at = (x: number, y: number): Point => ({ x: o.x + side * x * r, y: o.y + (y + f * x * 0.28) * r });
      p.poly([at(0, -2), at(9, -11), at(18, -17), at(23, -19), at(28, -11), at(30, -2), at(25, -4), at(22, 4), at(17, 0), at(13, 7), at(9, 2), at(3, 4)], 'wing', { bias });
      for (const [x, y] of [[29, -4], [22, 2], [13, 5]] as const) { const m = at(20, -15), n = at(x, y); p.markLine(m.x, m.y, n.x, n.y, 'wing.o'); }
      const s = at(1, -1), e = at(21, -17); p.markLine(s.x, s.y, e.x, e.y, 'wing.l');
    };
    // 日傘は帽子の上へ張り出す。閉じているあいだは短く細くする
    const shade = axis(j.armF.end, pose.prop), open = pose.extra, length = 26 + open * 26, w = 4 + open * 18, deep = 5 + open * 9, spin = Math.round(pose.charge) % 3;
    const canopy = (p: LayerPainter) => {
      const at = (t: number, up: number) => shade.at(length - deep + up * deep, t * w);
      p.poly([at(0, 1), at(0.4, 0.9), at(0.74, 0.62), at(0.94, 0.3), at(1, 0), at(0.66, 0.12), at(0.33, -0.05), at(0, 0.12), at(-0.33, -0.05), at(-0.66, 0.12), at(-1, 0), at(-0.94, 0.3), at(-0.74, 0.62), at(-0.4, 0.9)], 'lace');
      const top = at(0, 1), l = at(-0.95, 0.24), m = at(0, 0.3), n = at(0.95, 0.24);
      for (let i = -1; i <= 1; i++) { const e = at(i * 0.5 + (spin - 1) * 0.16, 0); p.markLine(top.x, top.y, e.x, e.y, 'lace.d'); }
      p.markLine(l.x, l.y, m.x, m.y, 'red.m'); p.markLine(m.x, m.y, n.x, n.y, 'red.m');
    };
    return [
      layer('wing-far', Z.accessoryBack - 1, (p) => wing(p, 1, -0.3)),
      layer('wing-near', Z.accessoryBack, (p) => wing(p, -1, 0)),
      ...(open > 0.1 ? [layer('canopy', Z.accessoryBack + 3, canopy), layer('parasol-stick', Z.accessoryBack + 2, (p) => p.capsule(shade.at(-5), shade.at(length + 1), 1, 1, 'wood', { bias: 0.2 }))] : []),
      layer('back-hair', Z.headBack, (p) => {
        p.ellipse(hx - 6 + d.x * 0.3, hy + 6, 9.5, 8, 'hair', { bias: -0.25 });
        for (const [x, y] of [[-15, 11], [-10, 14], [-4, 14]] as const) p.capsule({ x: hx + x + 3, y: hy + 6 }, { x: hx + x + d.x * 0.6, y: hy + y }, 3.2, 1.3, 'hair', { bias: -0.2 });
      }),
      ...legs(k, 'pink', 'red'),
      arm(j.armF, { kind: 'puff', mat: 'pink', cuff: 'red.m' }, true),
      layer('waist-bow', Z.torso - 1, (p) => { const h = k.hem; p.poly([{ x: b.x - 5, y: b.y - 5 }, { x: b.x - 14 + h.x, y: b.y + 5 }, { x: b.x - 10 + h.x, y: b.y + 7 }, { x: b.x - 4, y: b.y - 2 }], 'red', { bias: -0.2 }); bow(p, b.x - 6, b.y - 4, 6.5, 4.5, 'red'); }),
      layer('dress', Z.torso, (p) => { skirt(p, k, { mat: 'pink', trim: 'pink', length: 7, zigzag: 'red.m' }); bodice(p, k, 'pink'); p.markLine(b.x - 7, b.y - 4, b.x + 7, b.y - 4, 'red.m'); p.markLine(b.x - 7, b.y - 3, b.x + 7, b.y - 3, 'red.d'); }),
      layer('collar', Z.torso + 3, (p) => { p.capsule({ x: c.x - 4, y: c.y + 0.5 }, { x: c.x + 5, y: c.y + 0.5 }, 1.9, 1.9, 'pink', { bias: 0.2 }); p.ellipse(c.x + 3.5, c.y + 3.5, 2, 2, 'red'); }),
      ...head(k, { hair: 'hair', side: 9, volume: 0.3, fringe: [[-5, 2], [-2, 1], [1, 3], [3, 0], [6, 2.5], [9, 0], [12, 2]] }),
      ...mobCap(k, 'pink', 'red'),
      layer('cap-bow', Z.head + 4, (p) => bow(p, hx - 11, hy - 8, 6, 5, 'red')),
      arm(j.armN, { kind: 'puff', mat: 'pink', cuff: 'red.m' }, false),
    ];
  },
};
