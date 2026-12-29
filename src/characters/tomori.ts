import { BIPED_CLIPS } from '../engine/clips/biped.ts';
import { derive } from '../engine/clips/derive.ts';
import { Z, type LayerPainter, type PixelPart } from '../engine/layer.ts';
import type { Clip, Pose } from '../engine/motion.ts';
import type { CharacterPack } from '../engine/pack.ts';
import { bipedContacts, solveBiped } from '../engine/rig/biped.ts';
import type { Point } from '../engine/types.ts';
import { drawFace } from './shared-face.ts';

/** 旅人トモリ: 頭巾と外套、灯りの杖、長い襟巻き。布の追従を検証する人型。 */

const RAD = Math.PI / 180;
const LANTERN: PixelPart = {
  anchor: { x: 4, y: 0 },
  legend: { k: 'metal.o', d: 'metal.d', m: 'metal.m', A: 'fxA', B: 'fxB', C: 'fxC' },
  rows: [
    '...kkk...',
    '..kmmdk..',
    '.kmmmddk.',
    '.kkkkkkk.',
    '.kCBBBCk.',
    '.kBAABBk.',
    '.kBAABBk.',
    '.kCBBBCk.',
    '.kkkkkkk.',
    '..kmddk..',
    '...kkk...',
  ],
};

// 杖は奥の手で常に持つため、奥の腕は全モーションで上書きする
const clips: Record<string, Clip> = {
  idle: derive(BIPED_CLIPS.idle, { tracks: { aF: [0, 46, 12, 43], bF: [0, 36, 12, 38], prop: [0, 3, 12, 5] } }),
  walk: derive(BIPED_CLIPS.walk, { tracks: { aF: [0, 58, 2, 48, 4, 36, 6, 46], bF: [0, 34, 4, 42], prop: [0, 8, 4, -2] } }),
  run: derive(BIPED_CLIPS.run, { tracks: { aF: [0, 74, 2, 62, 4, 50, 6, 62], bF: [0, 26, 4, 36], prop: [0, 34, 4, 28] } }),
  jump: derive(BIPED_CLIPS.jump, {
    tracks: { aF: [0, 46, 2, 30, 4, 78, 6, 90, 8, 80, 9, 44, 11, 46], bF: [0, 36], prop: [0, 3, 2, 12, 5, -14, 8, -6, 9, 10, 11, 3], wind: [0, 0, 4, 2, 7, -2, 11, 0] },
  }),
  fly: derive(BIPED_CLIPS.fly, { tracks: { aF: [0, 78, 6, 88], bF: [0, 16], prop: [0, 24, 6, 18], wind: [0, 9, 6, 7] } }),
  attack: derive(BIPED_CLIPS.attack, {
    tracks: {
      aF: [0, 46, 2, 100, 3, 128, 4, 100, 5, 70, 8, 62, 11, 46], bF: [0, 36, 3, 30, 5, 6, 8, 14, 11, 36],
      prop: [0, 3, 2, -34, 3, -52, 4, 34, 5, 82, 7, 88, 9, 40, 11, 3],
      aN: [0, 8, 3, 40, 5, -58, 8, -40, 11, 8], bN: [0, 14, 3, 40, 5, 10, 11, 14],
      extra: [0, 0, 3, 0, 5, 7, 8, 7, 10, 0], x: [0, 0, 3, -3, 4, 0, 5, 2, 8, 2, 11, 0],
    },
    fx: [
      { kind: 'slash', start: 4, life: 3, x: 54, y: 56, size: 30, angle: 6 },
      { kind: 'spark', start: 5, life: 4, x: 79, y: 66, size: 9 },
    ],
  }),
  cast: derive(BIPED_CLIPS.cast, {
    tracks: { aF: [0, 46, 4, 74, 10, 82, 11, 98, 14, 92, 17, 46], bF: [0, 36, 4, 30, 11, 12, 17, 36], prop: [0, 3, 4, -6, 10, -10, 11, 12, 14, 8, 17, 3] },
    fx: [
      { kind: 'charge', start: 3, life: 8, x: 71, y: 47, size: 14 },
      { kind: 'burst', start: 11, life: 6, x: 76, y: 46, size: 15 },
    ],
  }),
  hurt: derive(BIPED_CLIPS.hurt, { tracks: { aF: [0, 60, 1, 74, 3, 54, 5, 46], bF: [0, 36], prop: [0, -10, 1, -20, 3, -8, 5, 3] } }),
  victory: derive(BIPED_CLIPS.victory, {
    tracks: { aF: [0, 46, 2, 36, 4, 130, 7, 124, 14, 128, 17, 46], bF: [0, 36, 4, 14, 14, 16, 17, 36], prop: [0, 3, 4, 8, 9, 0, 14, 2, 17, 3], aN: [0, 8, 2, -30, 4, 70, 7, -30, 14, -34, 17, 8], bN: [0, 14, 7, 84, 14, 88, 17, 14] },
  }),
  emote: derive(BIPED_CLIPS.emote, { tracks: { aF: [0, 46, 4, 62, 12, 62, 15, 46], bF: [0, 36], prop: [0, 3, 5, 8, 8, -2, 11, 8, 15, 3], aN: [0, 8, 3, -88, 12, -88, 15, 8], bN: [0, 14, 3, -20, 5, -70, 7, -10, 9, -70, 11, -10, 15, 14] } }),
  'custom:kindle': {
    id: 'custom:kindle', frames: 24, loop: false,
    tracks: {
      // しゃがんで灯をかばい、息を吹きかけ、立ち上がって高く掲げる
      crouch: [0, 0, 4, 6, 12, 6, 15, -1, 17, 0, 23, 0],
      lean: [0, 0, 4, 6, 9, 8, 11, 5, 15, -2, 20, -1, 23, 0],
      headX: [0, 0, 5, 1, 9, 3, 11, 0, 16, 1, 23, 0], headY: [0, 0, 4, 2, 9, 3, 13, 1, 16, -1, 23, 0],
      fNx: [0, 0, 3, -4, 20, -3, 23, 0], fFx: [0, 0, 3, 3, 20, 3, 23, 0], fFy: [1, 0, 2, 2, 3, 0, 20, 0, 21, 2, 23, 0],
      aF: [0, 46, 4, 30, 12, 30, 15, 128, 20, 124, 23, 46], bF: [0, 36, 4, 70, 12, 70, 15, 12, 20, 14, 23, 36],
      aN: [0, 8, 4, 58, 9, 66, 12, 60, 15, -24, 20, -20, 23, 8], bN: [0, 14, 4, 56, 12, 50, 15, 60, 20, 60, 23, 14],
      prop: [0, 3, 4, 22, 12, 26, 15, 6, 20, 2, 23, 3],
      charge: [0, 0, 4, 0.1, 12, 0.9, 15, 1, 20, 1, 23, 0],
      wind: [0, 0, 8, -1, 14, 4, 18, 1, 23, 0],
    },
    face: [[0, 'neutral'], [3, 'focus'], [8, 'talk'], [11, 'focus'], [14, 'happy'], [21, 'neutral']],
    events: { 14: ['release'] },
    fx: [
      { kind: 'glow', start: 14, life: 8, x: 73, y: 38, size: 12, back: true },
      { kind: 'spark', start: 15, life: 7, x: 72, y: 38, size: 18 },
    ],
  },
};

const neck = (pose: Pose): Point => {
  const j = solveBiped(pose);
  return { x: j.chest.x, y: j.chest.y };
};

export const tomori: CharacterPack = {
  assetId: 'original-tomori',
  version: '1.0.1',
  name: { ja: 'トモリ', en: 'Tomori' },
  concept: { ja: '灯りを運ぶ旅人', en: 'A traveler who carries a small light' },
  structure: { ja: '人型・布（外套と襟巻き）・長い持ち物', en: 'Biped, cloth (cloak and scarf), long prop' },
  palette: {
    materials: {
      skin: ['#5a2f33', '#d98d72', '#f5bf98', '#ffdcba'],
      hood: ['#3b2433', '#9a5a2b', '#d1892f', '#f0b54a', '#ffdb7d'],
      scarf: ['#1c2f45', '#1f6472', '#2f9a97', '#6fd0b8'],
      hair: ['#241d35', '#3a3357', '#54507f', '#7f80b3'],
      cloth: ['#3b2433', '#7a6a72', '#b9a8a0', '#e8dccb'],
      boot: ['#2b1a24', '#54323a', '#82504a', '#b47a5e'],
      metal: ['#2b1a24', '#5b5568', '#8f8fa3', '#cfd3dc'],
      fx: ['#d1892f', '#f0b54a', '#ffdb7d', '#fff6d0'],
    },
    colors: {
      line: '#241d35', white: '#fffaf0', 'iris.m': '#1f6472', 'iris.l': '#6fd0b8',
      mouth: '#a8433f', mouthL: '#e88a72', blush: '#f0a07e', inner: '#5a2f33',
      fxA: '#fff6d0', fxB: '#ffdb7d', fxC: '#f0b54a',
    },
  },
  directions: { east: 'native', west: 'mirror', front: 'unsupported', back: 'unsupported' },
  clips,
  customNames: { 'custom:kindle': { ja: '灯をともす', en: 'Kindle the lantern' } },
  proportions: { headTop: 24, neck: 52, ground: 80 },
  contacts: bipedContacts,
  build({ pose, follow }) {
    const j = solveBiped(pose);
    const { x: hx, y: hy } = j.head;
    const drag = follow(neck, { segments: 6, lag: 1, gain: 0.8, damping: 0.86, sway: 2.2, cycles: 1 });
    const tail = (ox: number, oy: number, dx: number, dy: number): Point[] => [
      { x: j.chest.x + ox, y: j.chest.y + oy },
      ...drag.map((d, i) => ({
        x: j.chest.x + ox + dx * (i + 1) + d.x * 1.5,
        y: j.chest.y + oy + dy * (i + 1) + d.y - Math.max(0, pose.wind) * (i + 1) * 0.28,
      })),
    ];
    const hem = follow(neck, { segments: 2, lag: 1, gain: 0.7, damping: 0.8, sway: 1.4, cycles: 1, phase: 0.3 })[1]!;
    const tip = follow((p) => { const k = solveBiped(p); return k.head; }, { segments: 3, lag: 1, gain: 0.7, damping: 0.9, sway: 1.2 });

    const hand = j.armF.end;
    const a = pose.prop * RAD;
    const up = { x: Math.sin(a), y: -Math.cos(a) };
    // 杖の石突きが地面へめり込まないよう、持つ位置を上へずらす。打撃では extra ぶん短く持つ
    const below = Math.max(0, hand.y - up.y * 13 - (j.root.y - 2));
    const top = { x: Math.round(hand.x + up.x * (18 + below - pose.extra)), y: Math.round(hand.y + up.y * (19 + below - pose.extra)) };
    const foot = { x: Math.round(hand.x - up.x * (13 - below + pose.extra)), y: Math.round(hand.y - up.y * (13 - below + pose.extra)) };
    const hook = { x: top.x + Math.round(up.x * 1 + 4), y: top.y + 1 };
    // 吊り下げ部は最大3pxまでしか振れない（鎖の長さの制約）
    const lag = follow((p) => ({ x: solveBiped(p).armF.end.x + p.prop * 0.2, y: 0 }), { segments: 1, lag: 2, gain: 0.35, damping: 1, sway: 1 })[0]!;
    const swing = Math.max(-3, Math.min(3, Math.round(lag.x)));

    const leg = (l: typeof j.legN, z: number, name: string) => ({
      name, z, kind: 'body' as const,
      draw: (p: LayerPainter) => {
        const bias = z === Z.limbFar ? -0.35 : 0;
        p.capsule(l.root, l.mid, 2.9, 2.6, 'cloth', { bias });
        p.capsule(l.mid, { x: l.end.x, y: l.end.y - 1 }, 2.7, 2.5, 'boot', { bias });
        p.capsule({ x: l.end.x - 0.5, y: l.end.y }, { x: l.end.x + 3, y: l.end.y + 0.6 }, 2.8, 2.1, 'boot', { bias });
      },
    });

    return [
      { name: 'scarf-tails', z: Z.accessoryBack, kind: 'body', draw: (p) => {
        p.ribbon(tail(-6, 1, -3.1, 2.3), 2.2, 2.9, 'scarf', { bias: -0.25 });
        p.ribbon(tail(-6, 0, -3.7, 1.1), 2.2, 2.7, 'scarf');
      } },
      { name: 'hood-tip', z: Z.headBack, kind: 'body', draw: (p) => {
        p.ribbon([{ x: hx - 8, y: hy - 8 }, ...tip.map((d, i) => ({ x: hx - 11 - i * 3.6 + d.x, y: hy - 8 + i * i * 1.6 + d.y }))], 6.2, 1.6, 'hood', { bias: -0.1 });
      } },
      leg(j.legF, Z.limbFar, 'leg-far'),
      leg(j.legN, Z.limbFar + 2, 'leg-near'),
      { name: 'staff', z: Z.limbFar + 4, kind: 'body', draw: (p) => {
        p.capsule(foot, top, 1.1, 1.1, 'boot', { bias: 0.15 });
        p.capsule(top, hook, 1.1, 0.9, 'boot', { bias: 0.15 });
      } },
      { name: 'lantern', z: Z.limbFar + 5, kind: 'body', outline: false, draw: (p) => {
        const lx = hook.x + swing, ly = hook.y + 2;
        // 揺れても杖の先と吊り輪がつながるよう、短い鎖を先に描く
        p.line(hook.x, hook.y, lx, ly, 'boot.o');
        p.part(LANTERN, lx, ly);
        if (pose.charge > 0.4) { p.px(lx, ly + 5, 'fxA'); p.px(lx + 1, ly + 5, 'fxA'); p.px(lx, ly + 7, 'fxA'); p.px(lx + 1, ly + 6, 'fxA'); }
      } },
      { name: 'arm-far', z: Z.limbFar + 6, kind: 'body', draw: (p) => {
        p.capsule(j.armF.root, j.armF.mid, 2.6, 2.7, 'cloth', { bias: -0.25 });
        p.capsule(j.armF.mid, hand, 2.7, 2.3, 'cloth', { bias: -0.15 });
        p.ellipse(hand.x + 0.5, hand.y + 0.5, 2.5, 2.5, 'skin');
      } },
      { name: 'cloak', z: Z.torso, kind: 'body', draw: (p) => {
        const c = j.chest, b = j.pelvis;
        const back = b.x - 11 + hem.x, front = b.x + 9 + hem.x * 0.35;
        const y = b.y + 5;
        p.poly([
          { x: c.x - 5, y: c.y - 1 }, { x: c.x + 5, y: c.y - 1 }, { x: c.x + 8, y: c.y + 5 },
          { x: front, y: y - 1 }, { x: front - 4, y: y + 1 }, { x: b.x + 1 + hem.x * 0.5, y },
          { x: b.x - 4 + hem.x * 0.7, y: y + 2 }, { x: back + 1, y: y + 0.5 + hem.y * 0.3 }, { x: c.x - 9, y: c.y + 6 },
        ], 'hood');
        p.markLine(c.x + 4, c.y + 5, b.x + 4 + hem.x * 0.4, y, 'hood.d');
        p.markLine(c.x - 3, c.y + 8, b.x - 5 + hem.x * 0.7, y, 'hood.d');
      } },
      { name: 'scarf', z: Z.torso + 4, kind: 'body', draw: (p) => {
        p.capsule({ x: j.chest.x - 6, y: j.chest.y + 1 }, { x: j.chest.x + 6, y: j.chest.y + 2 }, 2.9, 2.9, 'scarf');
      } },
      { name: 'head', z: Z.head, kind: 'body', draw: (p) => {
        p.ellipse(hx - 1, hy - 1, 15, 14, 'hood');
        p.ellipse(hx + 3.5, hy + 2.5, 11.5, 10.8, 'hood', { flat: 'o' });
        p.ellipse(hx + 4, hy + 3.5, 10.2, 9.6, 'skin', { bias: 0.28 });
        p.poly([
          { x: hx - 7, y: hy + 6 }, { x: hx - 7, y: hy - 2 }, { x: hx - 2, y: hy - 7 }, { x: hx + 5, y: hy - 8 }, { x: hx + 12, y: hy - 4 },
          { x: hx + 15, y: hy + 1 }, { x: hx + 11, y: hy - 1 }, { x: hx + 9, y: hy + 1 }, { x: hx + 6, y: hy - 2 },
          { x: hx + 3, y: hy + 1 }, { x: hx, y: hy - 2 }, { x: hx - 3, y: hy + 3 },
        ], 'hair');
        p.markLine(hx - 12, hy - 4, hx - 9, hy - 10, 'hood.h');
      } },
      { name: 'face', z: Z.face, kind: 'body', outline: false, draw: (p) => drawFace(p, pose.face, hx, hy) },
      { name: 'arm-near', z: Z.limbNear, kind: 'body', draw: (p) => {
        p.capsule(j.armN.root, j.armN.mid, 3.1, 3.1, 'hood', { bias: 0.05 });
        p.capsule(j.armN.mid, j.armN.end, 3, 2.6, 'cloth');
        p.ellipse(j.armN.end.x + 0.5, j.armN.end.y + 0.5, 2.5, 2.5, 'skin');
      } },
    ];
  },
};
