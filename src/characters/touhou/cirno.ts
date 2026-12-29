import { BIPED_CLIPS } from '../../engine/clips/biped.ts';
import { derive } from '../../engine/clips/derive.ts';
import { Z, type LayerPainter } from '../../engine/layer.ts';
import type { CharacterPack } from '../../engine/pack.ts';
import { bipedContacts } from '../../engine/rig/biped.ts';
import { arm, bodice, body, bow, FLY_FEET, head, layer, legs, skirt } from './kit.ts';

/** チルノ（二次創作）: 水色の髪、青い大リボン、背中の氷の羽。 */

const RAD = Math.PI / 180;

export const cirno: CharacterPack = {
  assetId: 'fanart-cirno', version: '1.0.0',
  name: { ja: 'チルノ', en: 'Cirno' },
  concept: { ja: '湖の氷精', en: 'The ice fairy of the lake' },
  structure: { ja: '人型・硬い氷の羽・大きなリボン', en: 'Biped, rigid ice wings, large ribbon' },
  palette: {
    materials: {
      skin: ['#5a2b3a', '#d98f80', '#f7c8ac', '#ffe6d2'],
      hair: ['#1d3a66', '#4a8cc8', '#7cc4ec', '#b4ecfc', '#e4fcff'],
      blue: ['#142450', '#24489a', '#3b6fd0', '#6fa2f0'],
      cloth: ['#46507a', '#a6b4d8', '#dbe6f8', '#ffffff'],
      ice: ['#2f78b0', '#6cc0e8', '#a8e8fa', '#e0fcff', '#ffffff'],
      red: ['#48101f', '#a01f36', '#d8343f', '#f2685a'],
      fx: ['#6cc0e8', '#a8e8fa', '#e0fcff', '#ffffff'],
    },
    colors: { line: '#182548', white: '#ffffff', 'iris.m': '#2456b0', 'iris.l': '#6fc4f0', mouth: '#a8333a', mouthL: '#f08a74', blush: '#f49c94', fxA: '#ffffff', fxB: '#b8f0ff', fxC: '#6cc0e8' },
  },
  directions: { east: 'native', west: 'mirror', front: 'unsupported', back: 'unsupported' },
  clips: {
    ...BIPED_CLIPS,
    idle: derive(BIPED_CLIPS.idle, { waves: [{ channel: 'wind', amp: 1, cycles: 1, phase: 0.1 }, { channel: 'flap', amp: 0.5, cycles: 2 }] }),
    fly: derive(BIPED_CLIPS.fly, { tracks: { aN: [0, -40, 6, -52], aF: [0, 60, 6, 70], ...FLY_FEET } }),
    'custom:icepillar': {
      id: 'custom:icepillar', frames: 28, loop: false,
      tracks: {
        // 地面に手をかざして氷の柱を育て、肘を預けて得意げに胸を張る
        crouch: [0, 0, 3, 5, 7, 5, 12, 1, 14, 0, 16, 1, 18, 0, 27, 0], lean: [0, 0, 4, 5, 8, 5, 13, 0, 16, -2, 21, -1, 27, 0],
        aN: [0, 8, 3, 40, 7, 46, 12, 84, 14, 30, 16, -34, 22, -30, 27, 8], bN: [0, 14, 3, 10, 12, 8, 16, 84, 22, 84, 27, 14],
        aF: [0, 10, 3, 50, 7, 58, 12, 96, 16, 84, 23, 84, 27, 10], bF: [0, 16, 3, 10, 12, 4, 16, 10, 23, 10, 27, 16],
        fNx: [0, 0, 4, -3, 23, -3, 27, 0],
        extra: [0, 0, 4, 0, 12, 1, 23, 1, 26, 0], headX: [0, 0, 14, 0, 17, 1, 22, 1, 27, 0], headY: [0, 0, 5, 2, 8, 2, 13, 0, 27, 0], flap: [0, 0, 8, -1, 13, 1.6, 16, -1, 19, 1, 22, 0, 27, 0],
      },
      face: [[0, 'neutral'], [3, 'focus'], [13, 'happy'], [19, 'blink'], [20, 'happy'], [25, 'neutral']],
      fx: [{ kind: 'charge', start: 1, life: 5, x: 66, y: 72, size: 11 }, { kind: 'spark', start: 13, life: 6, x: 76, y: 46, size: 11 }],
    },
  },
  customNames: { 'custom:icepillar': { ja: '氷の柱をつくる', en: 'Grow an ice pillar' } },
  proportions: { headTop: 24, neck: 52, ground: 80 },
  contacts: bipedContacts,
  build(ctx) {
    const k = body(ctx), { hx, hy, c, j, pose } = k, d = k.hair[1]!;
    const crystal = (p: LayerPainter, angle: number, len: number, start: number, w: number, bias = 0) => {
      const a = (angle + pose.flap * 7) * RAD, u = { x: Math.sin(a), y: -Math.cos(a) };
      const o = { x: c.x - 4, y: c.y + 5 }, at = (t: number, s: number) => ({ x: o.x + u.x * t - u.y * s, y: o.y + u.y * t + u.x * s });
      p.poly([at(start, 0), at(start + len * 0.42, -w), at(start + len, 0), at(start + len * 0.42, w)], 'ice', { bias });
      const m = at(start + 2, 0), n = at(start + len - 3, 0);
      p.markLine(m.x, m.y, n.x, n.y, 'ice.h');
    };
    // 柱は足元から育つ。体から離れて見えないよう、つま先と肘に必ず触れる位置へ置く
    const ice = pose.extra;
    return [
      layer('wings', Z.accessoryBack, (p) => {
        crystal(p, 58, 19, 6, 3.4, -0.25);
        crystal(p, -118, 22, 3, 4, -0.1);
      }),
      layer('wing-middle', Z.accessoryBack + 1, (p) => crystal(p, -86, 28, 3, 4.4)),
      layer('wing-top', Z.accessoryBack + 2, (p) => {
        crystal(p, -54, 28, 3, 4.4, 0.1);
      }),
      layer('back-hair', Z.headBack, (p) => {
        p.ellipse(hx - 6 + d.x * 0.3, hy + 5, 9, 8, 'hair', { bias: -0.22 });
        for (const [x, y] of [[-15, 9], [-10, 13], [-5, 13]] as const) p.capsule({ x: hx + x + 3, y: hy + 5 }, { x: hx + x + d.x * 0.6, y: hy + y }, 3.2, 1, 'hair', { bias: -0.18 });
      }),
      ...legs(k, 'skin', 'blue'),
      arm(j.armF, { kind: 'puff', mat: 'cloth' }, true),
      layer('dress', Z.torso, (p) => { skirt(p, k, { mat: 'blue', trim: 'cloth', zigzag: 'cloth.l' }); bodice(p, k, 'blue'); }),
      layer('collar', Z.torso + 3, (p) => { p.poly([{ x: c.x - 5, y: c.y - 1 }, { x: c.x + 6, y: c.y - 1 }, { x: c.x + 6, y: c.y + 3 }, { x: c.x - 5, y: c.y + 3 }], 'cloth'); bow(p, c.x + 3, c.y + 3, 4.5, 3, 'red'); }),
      ...head(k, { hair: 'hair', side: 9, fringe: [[-5, 1], [-3, 3], [0, -2], [3, 2], [5, -2], [8, 2], [10, -2], [13, 1]] }),
      layer('ribbon', Z.head + 6, (p) => bow(p, hx - 6, hy - 12, 11, 7, 'blue', 'cloth.l')),
      ...(ice > 0.08 ? [layer('ice-pillar', Z.limbNear - 2, (p) => {
        const h = Math.round(5 + ice * 21), w = Math.round(8 + ice * 9), x = j.root.x + 9, y = j.root.y - h;
        p.poly([{ x, y: y + h }, { x, y: y + 4 }, { x: x + w * 0.35, y }, { x: x + w * 0.8, y: y + 1 }, { x: x + w, y: y + h * 0.35 }, { x: x + w + 1, y: y + h }], 'ice');
        p.markLine(x + 2, y + h - 3, x + w * 0.35, y + 3, 'ice.h'); p.markLine(x + w * 0.55, y + h - 2, x + w * 0.8, y + 4, 'ice.d');
        if (ice > 0.5) p.markLine(x + w * 0.35, y + 1, x + w * 0.55, y + h - 2, 'ice.l');
      })] : []),
      arm(j.armN, { kind: 'puff', mat: 'cloth' }, false),
    ];
  },
};
