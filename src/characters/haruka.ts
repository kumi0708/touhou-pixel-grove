import { BIPED_CLIPS } from '../engine/clips/biped.ts';
import { derive } from '../engine/clips/derive.ts';
import { Z, type LayerPainter, type PixelPart } from '../engine/layer.ts';
import { limitChain, type Clip, type Pose } from '../engine/motion.ts';
import type { CharacterPack } from '../engine/pack.ts';
import { bipedContacts, solveBiped } from '../engine/rig/biped.ts';
import { drawFace } from './shared-face.ts';

/** 冒険者ハルカ: 背嚢・ゴーグル・片側だけの荷物。左右非対称の描き分けを検証する人型。 */

const RAD = Math.PI / 180;

const MAP: PixelPart = {
  anchor: { x: 1, y: 6 },
  legend: { k: 'leather.o', p: 'cloth.m', l: 'cloth.l', d: 'cloth.d', r: 'coat.m', g: 'pack.l' },
  rows: [
    'kkkkkkkkkkkkkk',
    'kllllklllpklpk',
    'klglpklrlpklpk',
    'klgglkprrlkgpk',
    'kllgpklrlpkgpk',
    'kplllkllgpklpk',
    'kppplkpggpkppk',
    'kdpppkpppdkpdk',
    'kkkkkkkkkkkkkk',
  ],
};

const clips: Record<string, Clip> = {
  ...BIPED_CLIPS,
  idle: derive(BIPED_CLIPS.idle, { tracks: { bN: [0, 30, 12, 38], aN: [0, -2, 12, -6] } }),
  fly: derive(BIPED_CLIPS.fly, {
    tracks: { lean: [0, 3], aN: [0, -30, 6, -42], bN: [0, 30], aF: [0, 60, 6, 74], bF: [0, 40], fNx: [0, -2, 6, -4], fNy: [0, 1, 6, 3], fFx: [0, -4, 6, -1], fFy: [0, 5, 6, 3], flap: [0, 1] },
    waves: [],
    note: { ja: '背嚢から竹とんぼ型の回転翼を出して浮く', en: 'Hovers with a spinning rotor that unfolds from the backpack' },
  }),
  attack: derive(BIPED_CLIPS.attack, {
    tracks: {
      extra: [0, 0, 1, 1, 10, 1, 11, 0], prop: [0, -20, 2, -70, 3, -96, 4, 40, 5, 92, 7, 98, 10, 30, 11, 0],
      aF: [0, 10, 2, 84, 3, 104, 4, 96, 5, 66, 8, 58, 11, 10], bF: [0, 16, 3, 30, 5, 8, 11, 16],
      aN: [0, 8, 3, 34, 5, -60, 8, -44, 11, 8],
    },
    fx: [
      { kind: 'slash', start: 4, life: 3, x: 54, y: 58, size: 28, angle: 10 },
      { kind: 'dust', start: 5, life: 4, x: 78, y: 79, size: 13 },
    ],
  }),
  cast: derive(BIPED_CLIPS.cast, {
    fx: [
      { kind: 'charge', start: 3, life: 8, x: 70, y: 62, size: 13 },
      { kind: 'burst', start: 11, life: 6, x: 77, y: 56, size: 16 },
      { kind: 'stars', start: 11, life: 6, x: 77, y: 56, size: 11 },
    ],
  }),
  'custom:mapcheck': {
    id: 'custom:mapcheck', frames: 26, loop: false,
    tracks: {
      // 地図を広げて読み、見比べ、行き先を指さして跳ねる
      extra: [0, 0, 3, 0, 4, 2, 16, 2, 17, 0], crouch: [0, 0, 3, 1, 9, 2, 14, 1, 16, 3, 17, -1, 19, 0, 25, 0],
      y: [16, 0, 17, -3, 18, -4, 19, -2, 20, 0],
      lean: [0, 0, 5, 3, 9, 4, 13, 2, 16, 0, 18, 5, 22, 4, 25, 0],
      headX: [0, 0, 5, 1, 7, 2, 10, -1, 13, 2, 16, 0, 25, 0], headY: [0, 0, 5, 2, 9, 2, 12, 0, 13, 1, 16, 0, 25, 0],
      aN: [0, -2, 4, 48, 15, 48, 17, -50, 22, -46, 25, -2], bN: [0, 30, 4, 44, 9, 50, 15, 40, 17, 96, 22, 96, 25, 30],
      aF: [0, 10, 4, 60, 15, 62, 17, 100, 22, 96, 25, 10], bF: [0, 16, 4, 24, 15, 24, 17, 2, 22, 2, 25, 16],
      fFx: [15, 0, 18, 3, 23, 3, 25, 0], fNx: [15, 0, 18, -3, 23, -3, 25, 0], fNy: [16, 0, 18, 3, 20, 0], fFy: [16, 0, 18, 2, 20, 0, 23, 0, 24, 1, 25, 0],
      wind: [0, 0, 17, 0, 19, 4, 22, 0, 25, 0],
    },
    face: [[0, 'neutral'], [4, 'focus'], [9, 'blink'], [10, 'neutral'], [13, 'surprise'], [17, 'happy'], [23, 'neutral']],
    events: { 17: ['takeoff'], 18: ['apex'], 20: ['land'] },
    fx: [
      { kind: 'spark', start: 13, life: 4, x: 80, y: 46, size: 9 },
      { kind: 'dust', start: 20, life: 3, x: 48, y: 79, size: 12, back: true },
    ],
  },
};

export const haruka: CharacterPack = {
  assetId: 'original-haruka',
  version: '1.0.1',
  name: { ja: 'ハルカ', en: 'Haruka' },
  concept: { ja: '地図を描き足す冒険者', en: 'An adventurer who fills in the map' },
  structure: { ja: '人型・大きな背嚢・左右非対称の装備', en: 'Biped, large backpack, asymmetric gear' },
  palette: {
    materials: {
      skin: ['#4a2430', '#cf8066', '#efb08a', '#ffd3ae'],
      hair: ['#3a1424', '#7d2b31', '#b8493a', '#e27c4c'],
      leather: ['#2e1a22', '#5c3a33', '#8a5c42', '#bd8a5c', '#e0b683'],
      coat: ['#3a1424', '#a33a45', '#dd5f57', '#f79a7a'],
      cloth: ['#4a2430', '#a8937f', '#dcc9a6', '#fbf0d2'],
      pack: ['#16302f', '#2c5a4c', '#4c8a63', '#8abf7c'],
      steel: ['#1f2738', '#566482', '#8fa2bd', '#d6e4ee'],
      fx: ['#8a5c42', '#bd8a5c', '#e0b683', '#fbf0d2'],
    },
    colors: {
      line: '#2e1a22', white: '#ffffff', 'iris.m': '#5c3a33', 'iris.l': '#bd8a5c',
      mouth: '#a33a45', mouthL: '#f79a7a', blush: '#f0906f', glass: '#8fe0e6', glassD: '#3b8fb0',
      fxA: '#ffffff', fxB: '#ffe58a', fxC: '#f0a94a',
    },
  },
  directions: { east: 'native', west: 'asymmetric', front: 'unsupported', back: 'unsupported' },
  clips,
  customNames: { 'custom:mapcheck': { ja: '地図を確かめる', en: 'Check the map' } },
  proportions: { headTop: 24, neck: 52, ground: 80 },
  contacts: bipedContacts,
  build({ pose, facing, frame, follow }) {
    const j = solveBiped(pose);
    const { x: hx, y: hy } = j.head;
    const c = j.chest, b = j.pelvis;
    const braid = follow((p: Pose) => solveBiped(p).head, { segments: 5, lag: 1, gain: 0.85, damping: 0.85, sway: 1.6 });
    const load = follow((p: Pose) => { const k = solveBiped(p); return k.chest; }, { segments: 1, lag: 1, gain: 0.5, damping: 1 })[0]!;
    const bx = c.x - 13 + Math.round(load.x), by = c.y + Math.round(load.y);
    const toolInHand = pose.extra > 0.5 && pose.extra < 1.5;
    const mapInHand = pose.extra >= 1.5;
    const spin = Math.round(pose.flap) > 0;

    const shovel = (p: LayerPainter, ox: number, oy: number, deg: number, grip: number) => {
      const u = { x: Math.sin(deg * RAD), y: -Math.cos(deg * RAD) };
      const at = (d: number) => ({ x: ox + u.x * d, y: oy + u.y * d });
      p.capsule(at(-grip), at(14), 1.1, 1.1, 'leather', { bias: 0.1 });
      p.capsule(at(14), at(20), 3.2, 1.8, 'steel');
    };
    const leg = (l: typeof j.legN, z: number, name: string) => ({
      name, z, kind: 'body' as const,
      draw: (p: LayerPainter) => {
        const bias = z === Z.limbFar ? -0.35 : 0;
        p.capsule(l.mid, { x: l.end.x, y: l.end.y - 2 }, 2.4, 2.3, 'cloth', { bias });
        p.capsule(l.root, l.mid, 3.4, 3.2, 'pack', { bias });
        p.capsule({ x: l.end.x - 0.5, y: l.end.y }, { x: l.end.x + 3, y: l.end.y + 0.6 }, 2.8, 2.2, 'leather', { bias });
      },
    });

    return [
      ...(spin ? [{ name: 'rotor', z: Z.accessoryBack - 2, kind: 'body' as const, draw: (p: LayerPainter) => {
        p.capsule({ x: bx + 5, y: by }, { x: bx + 5, y: by - 33 }, 1, 1, 'steel');
        const w = [17, 11, 4, 11][frame % 4]!, tilt = [0, 1, 2, -1][frame % 4]!;
        p.capsule({ x: bx + 5 - w, y: by - 34 + tilt }, { x: bx + 5 + w, y: by - 34 - tilt }, 1.6, 1.6, 'coat');
        p.ellipse(bx + 5.5, by - 34, 2.2, 2.2, 'steel');
      } }] : []),
      { name: 'backpack', z: Z.accessoryBack, kind: 'body', draw: (p) => {
        if (!toolInHand) shovel(p, bx + 1, by + 4, -14, 8);
        p.box(bx, by, 13, 16, 4, 'pack');
        p.markLine(bx + 1, by + 6, bx + 12, by + 6, 'pack.d');
        p.box(bx + 1, by + 9, 7, 6, 2, 'pack', { bias: 0.12 });
        p.mark(bx + 4, by + 8, 'leather.l'); p.mark(bx + 4, by + 9, 'leather.l');
      } },
      { name: 'bedroll', z: Z.accessoryBack + 1, kind: 'body', draw: (p) => {
        p.capsule({ x: bx + 3, y: by - 2 }, { x: bx + 11, y: by - 2 }, 3.4, 3.4, 'cloth');
        p.markLine(bx + 5, by - 5, bx + 5, by + 1, 'leather.m');
      } },
      { name: 'braid', z: Z.headBack, kind: 'body', draw: (p) => {
        const pts = limitChain([{ x: hx - 11, y: hy + 5 }, ...braid.map((d, i) => ({ x: hx - 13 - i * 1.1 + d.x, y: hy + 9 + i * 3.6 + d.y }))], 4.6);
        pts.slice(0, 5).forEach((q, i) => p.ellipse(q.x, q.y, 3.6 - i * 0.25, 3 - i * 0.15, 'hair', { bias: i % 2 ? -0.12 : 0.08 }));
        const t = pts[5]!;
        p.ellipse(t.x, t.y - 1, 1.8, 1.3, 'coat');
        p.ellipse(t.x - 0.5, t.y + 1.6, 2.2, 2.2, 'hair');
      } },
      leg(j.legF, Z.limbFar, 'leg-far'),
      leg(j.legN, Z.limbFar + 2, 'leg-near'),
      ...(toolInHand ? [{ name: 'shovel', z: Z.limbFar + 4, kind: 'body' as const, draw: (p: LayerPainter) => shovel(p, j.armF.end.x, j.armF.end.y, pose.prop, 7) }] : []),
      { name: 'arm-far', z: Z.limbFar + 6, kind: 'body', draw: (p) => {
        p.capsule(j.armF.root, j.armF.mid, 2.7, 2.7, 'coat', { bias: -0.25 });
        p.capsule(j.armF.mid, j.armF.end, 2.7, 2.4, 'coat', { bias: -0.15 });
        p.ellipse(j.armF.end.x + 0.5, j.armF.end.y + 0.5, 2.6, 2.6, 'leather', { bias: 0.1 });
      } },
      { name: 'torso', z: Z.torso, kind: 'body', draw: (p) => {
        p.poly([{ x: b.x - 7, y: b.y - 2 }, { x: b.x + 7, y: b.y - 2 }, { x: b.x + 7, y: b.y + 3 }, { x: b.x - 7, y: b.y + 3 }], 'pack');
        p.poly([{ x: c.x - 5, y: c.y - 1 }, { x: c.x + 5, y: c.y - 1 }, { x: c.x + 7, y: c.y + 4 }, { x: b.x + 7, y: b.y - 1 }, { x: b.x - 7, y: b.y - 1 }, { x: c.x - 7, y: c.y + 4 }], 'coat');
        p.poly([{ x: c.x + 1, y: c.y }, { x: c.x + 6, y: c.y }, { x: b.x + 5, y: b.y - 1 }, { x: b.x + 2, y: b.y - 1 }], 'cloth');
        p.markLine(b.x - 8, b.y - 2, b.x + 8, b.y - 2, 'leather.d');
        p.mark(b.x + 4, b.y - 2, 'fxB');
        p.markLine(c.x - 2, c.y + 1, c.x - 4, b.y - 3, 'leather.m');
      } },
      // 右腰には縄、左腰には革鞄。向きによって手前に見える側だけを描く
      { name: facing === 'west' ? 'satchel-left' : 'rope-right', z: Z.torso + 2, kind: 'body', draw: (p) => {
        if (facing === 'west') {
          p.box(b.x - 6, b.y - 2, 9, 7, 2, 'leather');
          p.markLine(b.x - 6, b.y + 1, b.x + 2, b.y + 1, 'leather.d');
          p.mark(b.x - 2, b.y + 2, 'fxB');
        } else {
          p.ellipse(b.x - 3, b.y + 1.5, 3.6, 4, 'cloth');
          p.ellipse(b.x - 3, b.y + 1.5, 1.6, 2, 'cloth', { flat: 'o' });
          p.mark(b.x - 6, b.y + 1, 'cloth.d'); p.mark(b.x, b.y + 3, 'cloth.d');
        }
      } },
      { name: 'head', z: Z.head, kind: 'body', draw: (p) => {
        p.ellipse(hx - 1, hy, 14.5, 13.5, 'hair');
        p.ellipse(hx + 3.5, hy + 4, 10.7, 9.4, 'skin', { bias: 0.28 });
        p.poly([
          { x: hx - 9, y: hy + 10 }, { x: hx - 9, y: hy - 4 }, { x: hx + 12, y: hy - 6 }, { x: hx + 15, y: hy + 3 },
          { x: hx + 12, y: hy }, { x: hx + 9, y: hy + 2 }, { x: hx + 6, y: hy - 1 }, { x: hx + 2, y: hy + 1 }, { x: hx - 2, y: hy - 1 }, { x: hx - 5, y: hy + 4 }, { x: hx - 5, y: hy + 10 },
        ], 'hair');
      } },
      { name: 'cap', z: Z.head + 2, kind: 'body', draw: (p) => {
        p.poly([
          { x: hx - 15, y: hy - 2 }, { x: hx - 14, y: hy - 8 }, { x: hx - 9, y: hy - 13 }, { x: hx - 2, y: hy - 15 }, { x: hx + 6, y: hy - 14 },
          { x: hx + 12, y: hy - 9 }, { x: hx + 14, y: hy - 4 }, { x: hx + 5, y: hy - 5 }, { x: hx - 6, y: hy - 4 },
        ], 'leather');
        p.poly([{ x: hx - 14, y: hy - 3 }, { x: hx - 6, y: hy - 4 }, { x: hx - 6, y: hy + 5 }, { x: hx - 9, y: hy + 8 }, { x: hx - 13, y: hy + 5 }], 'leather');
        p.markLine(hx - 14, hy - 8, hx + 13, hy - 7, 'leather.o');
      } },
      { name: 'goggles', z: Z.head + 3, kind: 'body', draw: (p) => {
        for (const [gx, w] of [[hx - 1, 4], [hx + 8.5, 3.4]] as const) {
          p.ellipse(gx, hy - 8.5, w, 3.6, 'steel');
          p.ellipse(gx, hy - 8.5, w - 1.3, 2.3, 'steel', { flat: 'o' });
          for (let i = -1; i <= 1; i++) p.px(gx + i - 0.5, hy - 9, i < 1 ? 'glass' : 'glassD');
          p.px(gx - 1, hy - 8, 'glassD'); p.px(gx, hy - 8, 'glassD');
        }
      } },
      { name: 'face', z: Z.face, kind: 'body', outline: false, draw: (p) => drawFace(p, pose.face, hx, hy) },
      ...(mapInHand ? [{ name: 'map', z: Z.limbNear - 1, kind: 'body' as const, outline: false, draw: (p: LayerPainter) => p.part(MAP, j.armN.end.x + 1, j.armN.end.y - 2) }] : []),
      { name: 'arm-near', z: Z.limbNear, kind: 'body', draw: (p) => {
        p.capsule(j.armN.root, j.armN.mid, 2.9, 2.8, 'coat');
        p.capsule(j.armN.mid, j.armN.end, 2.8, 2.5, 'coat');
        p.ellipse(j.armN.end.x + 0.5, j.armN.end.y + 0.5, 2.7, 2.7, 'leather', { bias: 0.15 });
      } },
    ];
  },
};
