import { BIPED_CLIPS } from '../engine/clips/biped.ts';
import { derive } from '../engine/clips/derive.ts';
import { Z, type LayerPainter, type PixelPart } from '../engine/layer.ts';
import type { Clip, Face, Pose } from '../engine/motion.ts';
import type { CharacterPack } from '../engine/pack.ts';
import { bipedContacts, CHIBI, solveBiped } from '../engine/rig/biped.ts';

/** 修理ロボットのカナメ: 硬い箱形の部品、画面の表情、伸縮する腕、ばねのアンテナ。 */

const PROPORTIONS = { ...CHIBI, headRadiusY: 13, legLength: 13, torsoLength: 14, shoulderSpread: 7, hipSpread: 3 };
const solve = (pose: Pose) => solveBiped(pose, PROPORTIONS);

const led = (rows: string[]): PixelPart => ({ rows, legend: { A: 'led', B: 'ledD' }, anchor: { x: 0, y: 0 } });
/** 画面に出す表情（13×8）。目と口を1枚の発光パターンとして扱う */
const SCREEN: Record<Face, PixelPart> = {
  neutral: led(['..AA....AA...', '..AA....AA...', '..AA....AA...', '..BB....BB...', '.............', '.....AAA.....']),
  blink: led(['.............', '.............', '.AAAA..AAAA..', '.............', '.............', '.....AAA.....']),
  happy: led(['..AA....AA...', '.A..A..A..A..', '.B..B..B..B..', '.............', '...A.....A...', '....AAAAA....']),
  hurt: led(['.A..A..A..A..', '..AA....AA...', '..AA....AA...', '.A..A..A..A..', '.............', '...A.A.A.A...']),
  focus: led(['.A.........A.', '.AAA.....AAA.', '..AA.....AA..', '..BB.....BB..', '.............', '....AAAAA....']),
  surprise: led(['..AA....AA...', '.A..A..A..A..', '.A..A..A..A..', '..AA....AA...', '......A......', '.....A.A.....']),
  talk: led(['..AA....AA...', '..AA....AA...', '..BB....BB...', '......A......', '...A.AAA.A...', '..AAAA.AAAA..']),
};

const clips: Record<string, Clip> = {
  idle: derive(BIPED_CLIPS.idle, {
    tracks: { crouch: [0, 0, 11, 0, 12, 1, 23, 1], headY: [0, 0, 6, 0, 8, 1, 14, 1, 16, 0], aN: [0, 4, 12, 0], bN: [0, 24, 12, 30], aF: [0, 6, 12, 2], bF: [0, 24, 12, 30], flap: [0, 0, 12, 1] },
  }),
  walk: derive(BIPED_CLIPS.walk, { tracks: { bN: [0, 40, 4, 52], bF: [0, 52, 4, 40], headX: [0, 0, 1, -1, 3, 0, 5, -1, 7, 0] } }),
  run: derive(BIPED_CLIPS.run, { tracks: { lean: [0, 4] } }),
  jump: BIPED_CLIPS.jump,
  fly: derive(BIPED_CLIPS.fly, {
    tracks: { lean: [0, 4], y: [0, -12, 6, -14], fNx: [0, -3, 6, -4], fNy: [0, -1], fFx: [0, -5, 6, -4], fFy: [0, -1], aN: [0, -34, 6, -40], bN: [0, 10], aF: [0, 34, 6, 40], bF: [0, 6], burst: [0, 1] },
    fx: [
      { kind: 'jet', start: 0, life: 12, x: 41, y: 81, size: 9, back: true, follow: true },
      { kind: 'jet', start: 0, life: 12, x: 48, y: 81, size: 9, back: true, follow: true },
    ],
    note: { ja: '足裏の噴射で浮く', en: 'Hovers on jets from the feet' },
  }),
  attack: derive(BIPED_CLIPS.attack, {
    tracks: {
      aF: [0, 6, 3, -20, 4, 84, 5, 90, 8, 90, 11, 6], bF: [0, 24, 3, 120, 4, 10, 5, 0, 8, 0, 11, 24],
      aN: [0, 4, 3, 40, 5, -50, 8, -40, 11, 4], bN: [0, 24, 3, 60, 5, 60, 11, 24],
      extra: [0, 0, 3, -1, 4, 6, 5, 13, 6, 13, 9, 3, 11, 0],
    },
    fx: [
      { kind: 'spark', start: 5, life: 4, x: 84, y: 58, size: 10 },
      { kind: 'ring', start: 5, life: 3, x: 84, y: 58, size: 11 },
    ],
  }),
  cast: derive(BIPED_CLIPS.cast, {
    fx: [
      { kind: 'charge', start: 3, life: 8, x: 72, y: 60, size: 13 },
      { kind: 'ring', start: 11, life: 4, x: 78, y: 58, size: 16 },
      { kind: 'burst', start: 11, life: 6, x: 78, y: 58, size: 14 },
    ],
  }),
  hurt: BIPED_CLIPS.hurt,
  victory: derive(BIPED_CLIPS.victory, { tracks: { extra: [3, 0, 5, 3, 9, 3, 14, 2, 17, 0] } }),
  emote: derive(BIPED_CLIPS.emote, { tracks: { flap: [0, 0, 3, 1, 12, 1, 15, 0] } }),
  'custom:selftune': {
    id: 'custom:selftune', frames: 24, loop: false,
    tracks: {
      // 胸の扉を開け、自分で調律し、震えてから姿勢を正す
      burst: [0, 0, 2, 0, 4, 1, 15, 1, 17, 0],
      headX: [0, 0, 4, 2, 6, 3, 14, 3, 16, 0], headY: [0, 0, 4, 3, 13, 3, 15, 0, 18, -5, 20, -3, 21, 0, 23, 0],
      lean: [0, 0, 5, 1, 14, 1, 16, -1, 18, 0, 23, 0], crouch: [0, 0, 5, 2, 13, 2, 16, 4, 18, -2, 20, 0, 23, 0],
      x: [13, 0, 14, 1, 15, -1, 16, 1, 17, -1, 18, 0],
      aN: [0, 4, 4, 34, 6, 46, 8, 34, 10, 46, 12, 34, 14, 40, 17, -70, 20, -60, 23, 4], bN: [0, 24, 4, 84, 14, 84, 17, 10, 23, 24],
      aF: [0, 6, 5, 20, 14, 20, 17, 80, 20, 72, 23, 6], bF: [0, 24, 5, 40, 14, 40, 17, 16, 23, 24],
      charge: [3, 0, 14, 1, 17, 0], flap: [0, 0, 14, 1, 16, 0, 18, 1, 20, 0, 23, 0],
    },
    face: [[0, 'neutral'], [3, 'focus'], [8, 'blink'], [9, 'focus'], [14, 'surprise'], [17, 'happy'], [22, 'neutral']],
    events: { 18: ['release'] },
    fx: [
      { kind: 'spark', start: 6, life: 3, x: 60, y: 62, size: 7 },
      { kind: 'spark', start: 11, life: 3, x: 60, y: 62, size: 7 },
      { kind: 'ring', start: 17, life: 5, x: 48, y: 76, size: 30, back: true },
    ],
  },
};

export const kaname: CharacterPack = {
  assetId: 'original-kaname',
  version: '1.0.0',
  name: { ja: 'カナメ', en: 'Kaname' },
  concept: { ja: '街角の修理ロボット', en: 'A street-corner repair robot' },
  structure: { ja: '硬質な箱形・画面の表情・伸縮する腕', en: 'Rigid boxes, screen face, telescopic arms' },
  palette: {
    materials: {
      shell: ['#2a3046', '#8d97ab', '#c9d0d8', '#eef1ee', '#ffffff'],
      accent: ['#4a2230', '#b8492f', '#ee7f38', '#ffb65e'],
      steel: ['#20253a', '#47506b', '#717c98', '#a9b4c8'],
      glass: ['#0f1a2c', '#16263d', '#1d3450', '#2a4a68'],
      fx: ['#2f8fd0', '#5cc8f0', '#a8f0ff', '#f4ffff'],
    },
    colors: { led: '#8ff5e8', ledD: '#3fb8b4', lamp: '#ffe07a', fxA: '#f4ffff', fxB: '#a8f0ff', fxC: '#5cc8f0' },
  },
  directions: { east: 'native', west: 'mirror', front: 'unsupported', back: 'unsupported' },
  clips,
  customNames: { 'custom:selftune': { ja: '自己調律', en: 'Self-tuning' } },
  proportions: { headTop: 25, neck: 52, ground: 80 },
  contacts: bipedContacts,
  build({ pose, follow }) {
    const j = solve(pose);
    const { x: hx, y: hy } = j.head;
    const c = j.chest, b = j.pelvis;
    const spring = follow((p) => solve(p).head, { segments: 3, lag: 1, gain: 0.9, damping: 0.9, sway: 0.9, cycles: 2 });
    const bulb = { x: hx - 6 + spring[2]!.x, y: hy - 21 + spring[2]!.y * 0.5 };

    const arm = (l: typeof j.armN, z: number, name: string, bias: number, stretch: number) => ({
      name, z, kind: 'body' as const,
      draw: (p: LayerPainter) => {
        const len = Math.max(0.01, Math.hypot(l.end.x - l.mid.x, l.end.y - l.mid.y));
        const ux = (l.end.x - l.mid.x) / len, uy = (l.end.y - l.mid.y) / len;
        const hand = { x: l.end.x + ux * stretch, y: l.end.y + uy * stretch };
        p.capsule(l.root, l.mid, 1.7, 1.7, 'steel', { bias });
        p.capsule(l.mid, hand, 1.7, 1.7, 'steel', { bias });
        p.ellipse(l.root.x, l.root.y, 3.4, 3.4, 'accent', { bias });
        const cuff = { x: hand.x - ux * 1.5, y: hand.y - uy * 1.5 };
        p.capsule(cuff, hand, 3.1, 3.4, 'shell', { bias });
        p.capsule({ x: hand.x + ux * 1 - uy * 1.8, y: hand.y + uy * 1 + ux * 1.8 }, { x: hand.x + ux * 4.2 - uy * 1.6, y: hand.y + uy * 4.2 + ux * 1.6 }, 1.4, 1.1, 'accent', { bias });
        p.capsule({ x: hand.x + ux * 1 + uy * 1.8, y: hand.y + uy * 1 - ux * 1.8 }, { x: hand.x + ux * 4.2 + uy * 1.6, y: hand.y + uy * 4.2 - ux * 1.6 }, 1.4, 1.1, 'accent', { bias });
      },
    });
    const leg = (l: typeof j.legN, z: number, name: string, bias: number) => ({
      name, z, kind: 'body' as const,
      draw: (p: LayerPainter) => {
        p.capsule(l.root, l.mid, 2, 2, 'steel', { bias });
        p.capsule(l.mid, { x: l.end.x, y: l.end.y - 1 }, 2, 2, 'steel', { bias });
        p.ellipse(l.mid.x, l.mid.y, 2.6, 2.6, 'accent', { bias });
        p.box(Math.round(l.end.x) - 4, Math.round(l.end.y) - 3, 10, 6, 2.5, 'shell', { bias });
        p.box(Math.round(l.end.x) - 4, Math.round(l.end.y) + 1, 10, 2, 0.5, 'steel', { bias: bias - 0.2 });
      },
    });

    return [
      { name: 'antenna', z: Z.accessoryBack, kind: 'body', draw: (p) => {
        p.ribbon([{ x: hx - 6, y: hy - 12 }, { x: hx - 6 + spring[0]!.x * 0.5, y: hy - 16 }, bulb], 1, 0.8, 'steel');
        p.ellipse(bulb.x, bulb.y, 2.6, 2.6, 'accent', { bias: pose.flap > 0.5 ? 0.35 : 0 });
        if (pose.flap > 0.5) p.px(bulb.x - 1, bulb.y - 1, 'lamp');
      } },
      arm(j.armF, Z.limbFar - 1, 'arm-far', -0.25, pose.extra),
      leg(j.legF, Z.limbFar, 'leg-far', -0.35),
      leg(j.legN, Z.limbFar + 2, 'leg-near', 0),
      { name: 'torso', z: Z.torso, kind: 'body', draw: (p) => {
        p.box(b.x - 6, b.y - 3, 12, 5, 1.5, 'steel');
        p.box(c.x - 9, c.y, 18, 13, 4, 'shell');
        p.markLine(c.x - 9, c.y + 10, c.x + 8, c.y + 10, 'accent.m');
        p.markLine(c.x - 9, c.y + 11, c.x + 8, c.y + 11, 'accent.d');
        const open = pose.burst > 0.5 && pose.charge > 0;
        if (open) {
          p.box(c.x, c.y + 2, 8, 7, 1, 'glass', { flat: 'd' });
          p.px(c.x + 2, c.y + 4, 'lamp'); p.px(c.x + 3, c.y + 5, 'led'); p.px(c.x + 5, c.y + 4, 'accent.l'); p.px(c.x + 4, c.y + 6, 'steel.l'); p.px(c.x + 5, c.y + 6, 'steel.l');
          p.box(c.x + 8, c.y + 1, 3, 9, 1, 'shell');
        } else {
          p.ellipse(c.x + 4, c.y + 5, 2.4, 2.4, 'glass', { flat: 'o' });
          p.px(c.x + 3, c.y + 4, 'lamp'); p.px(c.x + 4, c.y + 4, 'lamp'); p.px(c.x + 3, c.y + 5, 'lamp'); p.px(c.x + 4, c.y + 5, 'accent.l');
        }
      } },
      { name: 'neck', z: Z.torso + 2, kind: 'body', draw: (p) => p.box(Math.round((c.x + hx) / 2) - 4, Math.min(c.y - 2, hy + 11), 8, Math.max(3, c.y - hy - 10), 1, 'steel') },
      { name: 'head', z: Z.head, kind: 'body', draw: (p) => {
        p.box(hx - 15, hy - 13, 30, 25, 8, 'shell');
        p.markLine(hx - 14, hy - 7, hx - 6, hy - 7, 'shell.d');
        p.markLine(hx - 10, hy - 11, hx - 6, hy - 11, 'shell.h');
      } },
      { name: 'ear', z: Z.head + 1, kind: 'body', draw: (p) => { p.ellipse(hx - 9, hy + 1, 4, 4.6, 'accent'); p.ellipse(hx - 9, hy + 1, 1.8, 2.2, 'steel'); } },
      { name: 'visor', z: Z.face, kind: 'body', draw: (p) => {
        p.box(hx - 3, hy - 7, 18, 15, 4, 'glass');
        p.part(SCREEN[pose.face], hx, hy - 3);
        p.markLine(hx, hy - 6, hx + 4, hy - 6, 'glass.l');
      } },
      arm(j.armN, Z.limbNear, 'arm-near', 0, Math.max(0, pose.extra * 0.25)),
    ];
  },
};
