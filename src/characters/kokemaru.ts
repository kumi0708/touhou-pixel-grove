import { drawFx } from '../engine/fx.ts';
import { Z, type LayerPainter, type PixelPart } from '../engine/layer.ts';
import type { Clip, Face, Pose } from '../engine/motion.ts';
import type { CharacterPack } from '../engine/pack.ts';
import { PIVOT_X, PIVOT_Y } from '../engine/types.ts';

/** 森の精霊コケマル: 脚のない苔玉。潰れと伸びで跳ね、蔓の腕と葉を動かす非人型。 */

const REST_RX = 20, REST_RY = 18.5;

const body = (pose: Pose) => {
  const rx = REST_RX + pose.squash, ry = REST_RY - pose.squash * 0.9;
  return { x: PIVOT_X + Math.round(pose.x), y: PIVOT_Y + Math.round(pose.y) - 3 - Math.round(ry), rx, ry };
};

const clips: Record<string, Clip> = {
  idle: {
    id: 'idle', frames: 24, loop: true,
    tracks: { squash: [0, 0, 12, 1.6], aN: [0, 24, 12, 14], aF: [0, 24, 12, 16], headY: [2, 0, 14, 1], flap: [0, 0, 12, 1] },
    waves: [{ channel: 'wind', amp: 1.4, cycles: 1 }],
    face: [[0, 'neutral'], [8, 'blink'], [10, 'neutral']],
  },
  walk: {
    // 1周期で1回跳ねる。接地中は進まず、空中でだけ前進するので滑らない
    id: 'walk', frames: 8, loop: true, ease: 'linear',
    tracks: {
      y: [0, 0, 1, 0, 2, -3, 3, -6, 4, -6, 5, -3, 6, 0, 7, 0],
      squash: [0, 2, 1, 4, 2, -2, 3, -2.4, 4, -1, 5, 0, 6, 4, 7, 3], lean: [0, 0, 1, 1, 2, 3, 4, 2, 6, 1, 7, 0],
      aN: [0, 10, 1, -10, 3, 60, 5, 40, 6, 20, 7, 10], aF: [0, 10, 1, -10, 3, 60, 5, 40, 6, 20, 7, 10], wind: [0, 0, 3, 3, 6, -1],
    },
    events: { 2: ['takeoff'], 3: ['apex'], 6: ['land'] },
    rootMotion: [0, 0, 6, 6, 6, 4, 0, 0],
    note: { ja: '脚がないため、歩行は小さな跳躍に読み替える', en: 'No legs: walking is a small hop' },
  },
  run: {
    id: 'run', frames: 8, loop: true, ease: 'linear',
    tracks: {
      y: [0, 0, 1, -7, 2, -12, 3, -13, 4, -11, 5, -6, 6, 0, 7, 0],
      squash: [0, 2, 1, -3.4, 2, -2.4, 3, -0.6, 4, -1, 5, -2.4, 6, 6, 7, 5], lean: [0, 3, 1, 6, 4, 5, 6, 3, 7, 1],
      aN: [0, -20, 2, -70, 4, -50, 6, 30, 7, 0], aF: [0, -20, 2, -70, 4, -50, 6, 30, 7, 0], wind: [0, 3, 2, 6, 5, 4, 6, -1],
    },
    face: [[0, 'focus']],
    events: { 1: ['takeoff'], 3: ['apex'], 6: ['land'] },
    rootMotion: [9, 9, 9, 9, 9, 7, 0, 0],
    fx: [{ kind: 'dust', start: 6, life: 3, x: 46, y: 79, size: 20, back: true }],
    note: { ja: '走行は低く速い連続跳躍に読み替える', en: 'Running is a fast chain of long hops' },
  },
  jump: {
    id: 'jump', frames: 12, loop: false,
    tracks: {
      y: [0, 0, 2, 0, 3, -8, 4, -15, 5, -19, 6, -20, 7, -16, 8, -8, 9, 0, 11, 0],
      squash: [0, 0, 1, 4, 2, 6.5, 3, -5, 4, -4, 6, 0, 8, -4, 9, 7, 10, 2.5, 11, 0],
      aN: [0, 24, 2, -10, 4, 100, 6, 125, 8, 140, 9, 30, 11, 24], aF: [0, 24, 2, -10, 4, 100, 6, 125, 8, 140, 9, 30, 11, 24],
      flap: [0, 0, 5, 1, 8, 2, 9, 0], lean: [0, 0, 11, 0],
    },
    face: [[0, 'neutral'], [1, 'focus'], [4, 'happy'], [9, 'blink'], [10, 'neutral']],
    events: { 3: ['takeoff'], 6: ['apex'], 9: ['land'] },
    fx: [
      { kind: 'dust', start: 3, life: 3, x: 48, y: 79, size: 20, back: true },
      { kind: 'leaf', start: 9, life: 3, x: 48, y: 72, size: 32, back: true },
    ],
  },
  fly: {
    id: 'fly', frames: 12, loop: true,
    tracks: { y: [0, -10, 6, -13], squash: [0, -1.5, 6, -0.6], lean: [0, 2, 6, 3], aN: [0, 30, 6, 44], aF: [0, 30, 6, 44], flap: [0, 3] },
    face: [[0, 'neutral'], [5, 'blink'], [6, 'neutral']],
    note: { ja: '頭の双葉を回転翼のように回して浮く', en: 'Spins the twin leaves like a rotor' },
  },
  attack: {
    id: 'attack', frames: 12, loop: false,
    tracks: {
      x: [0, 0, 3, -7, 4, 3, 5, 8, 7, 7, 11, 0], y: [0, 0, 3, 0, 4, -5, 5, -2, 6, 0, 11, 0],
      squash: [0, 0, 2, 4, 3, 5.5, 4, -3, 5, 3, 7, 1, 11, 0], lean: [0, 0, 3, -5, 4, 6, 5, 9, 7, 6, 11, 0],
      aN: [0, 24, 3, -80, 4, 40, 5, 96, 7, 80, 11, 24], aF: [0, 24, 3, -80, 4, 50, 5, 100, 7, 84, 11, 24], extra: [0, 0, 3, 0, 5, 8, 7, 5, 11, 0],
    },
    face: [[0, 'focus'], [9, 'neutral']],
    events: { 5: ['impact'] },
    fx: [
      { kind: 'leaf', start: 5, life: 5, x: 74, y: 58, size: 17 },
      { kind: 'ring', start: 5, life: 3, x: 80, y: 60, size: 11 },
    ],
  },
  cast: {
    id: 'cast', frames: 18, loop: false,
    tracks: {
      squash: [0, 0, 4, 3, 10, 5, 11, -5, 13, -1, 15, 1, 17, 0], y: [10, 0, 11, -4, 13, 0], lean: [0, 0, 17, 0],
      aN: [0, 24, 4, 70, 10, 50, 11, 140, 14, 130, 17, 24], aF: [0, 24, 4, 70, 10, 50, 11, 140, 14, 130, 17, 24],
      flap: [0, 0, 10, 0.4, 11, 2, 15, 2, 17, 0], charge: [3, 0, 10, 1, 11, 0],
    },
    face: [[0, 'neutral'], [2, 'blink'], [11, 'talk'], [13, 'happy'], [16, 'neutral']],
    events: { 11: ['release'] },
    fx: [
      { kind: 'glow', start: 3, life: 8, x: 48, y: 51, size: 27, back: true },
      { kind: 'charge', start: 4, life: 7, x: 48, y: 27, size: 13 },
      { kind: 'leaf', start: 11, life: 6, x: 48, y: 46, size: 40 },
      { kind: 'burst', start: 11, life: 5, x: 48, y: 34, size: 24, back: true },
    ],
  },
  hurt: {
    id: 'hurt', frames: 6, loop: false, ease: 'linear',
    tracks: { x: [0, -3, 1, -7, 2, -6, 3, -3, 4, -1, 5, 0], y: [0, -2, 1, -3, 2, 0, 5, 0], squash: [0, -3, 1, -1, 2, 5, 3, 3, 4, -1, 5, 0], lean: [0, -5, 1, -8, 2, -5, 3, -1, 4, 1, 5, 0], aN: [0, 80, 1, 110, 2, 60, 5, 24], aF: [0, 80, 1, 110, 2, 60, 5, 24], flap: [0, 1, 5, 0] },
    face: [[0, 'hurt'], [4, 'neutral']],
    events: { 0: ['impact'] },
    fx: [{ kind: 'leaf', start: 0, life: 5, x: 58, y: 48, size: 20 }],
  },
  victory: {
    id: 'victory', frames: 18, loop: false,
    tracks: {
      y: [0, 0, 1, 0, 3, -9, 4, -10, 6, 0, 7, 0, 9, -7, 10, -7, 12, 0, 17, 0],
      squash: [0, 0, 1, 5, 2, -4, 4, 0, 5, -3, 6, 5, 7, 3, 8, -4, 10, 0, 11, -3, 12, 5, 14, -1, 17, 0],
      lean: [0, 0, 3, -4, 6, 0, 9, 4, 12, 0, 17, 0], aN: [0, 24, 2, 130, 14, 130, 17, 24], aF: [0, 24, 2, 130, 14, 130, 17, 24], flap: [0, 0, 3, 2, 14, 2, 17, 0],
    },
    face: [[0, 'neutral'], [1, 'happy'], [16, 'neutral']],
    events: { 2: ['takeoff'], 4: ['apex'], 6: ['land'], 8: ['takeoff'], 10: ['apex'], 12: ['land'] },
    fx: [{ kind: 'leaf', start: 6, life: 8, x: 48, y: 44, size: 38, back: true }],
  },
  emote: {
    id: 'emote', frames: 16, loop: false,
    tracks: {
      lean: [0, 0, 3, -5, 6, 5, 9, -5, 12, 4, 15, 0], squash: [0, 0, 3, 1.5, 4, 0, 6, 1.5, 7, 0, 9, 1.5, 10, 0, 12, 1.5, 15, 0],
      aN: [0, 24, 3, 110, 6, 60, 9, 110, 12, 60, 15, 24], aF: [0, 24, 3, 60, 6, 110, 9, 60, 12, 110, 15, 24], flap: [0, 0, 3, 1, 12, 1, 15, 0],
    },
    face: [[0, 'neutral'], [2, 'happy'], [13, 'blink'], [14, 'neutral']],
    fx: [{ kind: 'note', start: 3, life: 9, x: 72, y: 36, size: 13 }],
  },
  'custom:bloom': {
    id: 'custom:bloom', frames: 28, loop: false,
    tracks: {
      // 縮こまって震え、ひと伸びして全身に花を咲かせ、花びらを払って戻る
      squash: [0, 0, 3, 4, 8, 6, 11, 6.5, 13, -5, 15, 1, 17, -1, 21, 0.5, 23, 3, 25, -1, 27, 0],
      x: [6, 0, 7, 1, 8, -1, 9, 1, 10, -1, 11, 1, 12, 0, 21, 0, 22, 2, 23, -2, 24, 2, 25, 0], y: [12, 0, 13, -5, 14, -3, 15, 0],
      lean: [0, 0, 13, 0, 18, 3, 21, -2, 27, 0],
      aN: [0, 24, 4, 8, 11, 4, 13, 145, 20, 125, 23, 30, 27, 24], aF: [0, 24, 4, 8, 11, 4, 13, 145, 20, 125, 23, 30, 27, 24],
      flap: [0, 0, 4, -1, 11, -1, 13, 2, 21, 2, 27, 0],
      extra: [0, 0, 11, 0, 13, 1, 15, 2, 17, 3, 21, 3, 23, 1.4, 25, 0, 27, 0],
    },
    face: [[0, 'neutral'], [3, 'blink'], [12, 'surprise'], [14, 'happy'], [21, 'hurt'], [24, 'blink'], [26, 'neutral']],
    events: { 13: ['release'] },
    fx: [
      { kind: 'glow', start: 5, life: 7, x: 48, y: 52, size: 26, back: true },
      { kind: 'leaf', start: 22, life: 6, x: 48, y: 52, size: 40 },
    ],
  },
};

const FLOWER = ['.PP.', 'PYYP', 'PYYP', '.PP.'];
const legend = { P: 'petal.l', Y: 'fxA', p: 'petal.m', K: 'line', W: 'white', E: 'iris', R: 'petal.d', B: 'petal.m' };
const flower: PixelPart = { rows: FLOWER, legend, anchor: { x: 2, y: 2 } };
const bud: PixelPart = { rows: ['.p.', 'pPp', '.p.'], legend, anchor: { x: 1, y: 1 } };
const SPOTS = [[-14, -8], [-5, -16], [8, -15], [-17, 3], [15, -7], [-10, 9], [1, -12], [-11, -1]] as const;

const eye = (rows: string[]): PixelPart => ({ rows, legend, anchor: { x: 1, y: 2 } });
const DOT = eye(['.KK.', 'KWKK', 'KKKK', 'KKEK', '.KK.']);
const EYES: Record<Face, PixelPart> = {
  neutral: DOT, talk: DOT,
  blink: eye(['....', '....', 'K..K', '.KK.', '....']),
  happy: eye(['....', '.KK.', 'K..K', '....', '....']),
  hurt: eye(['K...', '.KK.', '..KK', '.KK.', 'K...']),
  focus: eye(['....', 'KK..', 'KWKK', 'KKEK', '.KK.']),
  surprise: eye(['.KK.', 'KWWK', 'KWKK', 'KKKK', '.KK.']),
};
const mouth = (rows: string[]): PixelPart => ({ rows, legend, anchor: { x: 1, y: 0 } });
const MOUTHS: Record<Face, PixelPart> = {
  neutral: mouth(['K..K', '.KK.']), blink: mouth(['K..K', '.KK.']), focus: mouth(['.KK.', 'K..K']),
  happy: mouth(['KKKK', 'KRRK', '.KK.']), talk: mouth(['.KK.', 'KRRK', '.KK.']), hurt: mouth(['.K.K', 'K.K.']), surprise: mouth(['.KK.', 'KRRK', '.KK.']),
};

export const kokemaru: CharacterPack = {
  assetId: 'original-kokemaru',
  version: '1.0.0',
  name: { ja: 'コケマル', en: 'Kokemaru' },
  concept: { ja: '苔むした森の精霊', en: 'A mossy forest spirit' },
  structure: { ja: '脚のない一体型・潰れと伸び・蔓の腕・双葉', en: 'Legless blob, squash and stretch, vine arms, twin leaves' },
  palette: {
    materials: {
      moss: ['#17302c', '#2f6242', '#55924a', '#93bf55', '#cfe07a'],
      wood: ['#3a2428', '#a5794f', '#d9b078', '#f4d9a0'],
      leaf: ['#17302c', '#3b8a4c', '#74bf4c', '#c2e566'],
      vine: ['#17302c', '#3d5a34', '#66803d', '#9aad54'],
      cap: ['#3a2428', '#a8443c', '#dd6b4c', '#f6a878'],
      petal: ['#5a2747', '#b84f7c', '#ef8fae', '#ffd0dc'],
      fx: ['#74bf4c', '#93bf55', '#cfe07a', '#fbffd0'],
    },
    colors: { line: '#3a2428', white: '#ffffff', iris: '#66803d', fxA: '#fbffd0', fxB: '#cfe07a', fxC: '#74bf4c' },
  },
  directions: { east: 'native', west: 'mirror', front: 'unsupported', back: 'unsupported' },
  clips,
  customNames: { 'custom:bloom': { ja: '満開', en: 'Full bloom' } },
  contacts: (pose) => (Math.round(pose.y) === 0
    ? [{ part: 'root-back', x: PIVOT_X + Math.round(pose.x) - 9, y: PIVOT_Y }, { part: 'root-front', x: PIVOT_X + Math.round(pose.x) + 9, y: PIVOT_Y }]
    : []),
  build({ pose, frame, clip, follow }) {
    const attacking = clip.id === 'attack';
    const blooming = clip.id === 'custom:bloom';
    const b = body(pose);
    const lean = (y: number) => Math.round((pose.lean * (b.y + b.ry - y)) / (b.ry * 2));
    const top = { x: b.x + lean(b.y - b.ry), y: b.y - b.ry };
    const sprout = follow((p) => { const q = body(p); return { x: q.x + p.lean, y: q.y - q.ry }; }, { segments: 3, lag: 1, gain: 0.42, damping: 0.95, sway: 1.2 });
    const tipOf = (i: number) => sprout[i]!;
    const vine = (side: -1 | 1, deg: number, z: number, name: string, bias: number) => ({
      name, z, kind: 'body' as const,
      draw: (p: LayerPainter) => {
        const ox = b.x + side * (b.rx - 3), oy = b.y + 3;
        // 攻撃時は両腕とも前（+x）へ伸ばす
        const s = attacking && pose.extra > 0.5 ? 1 : side;
        const reach = 9 + (attacking ? pose.extra : 0);
        const a = (deg * Math.PI) / 180;
        const pts = [0, 1, 2, 3].map((i) => {
          const t = i / 3, bend = a + (t - 0.4) * 0.9;
          return { x: ox + s * Math.sin(bend) * reach * t, y: oy + Math.cos(bend) * reach * t };
        });
        p.ribbon(pts, 2.1, 1.5, 'vine', { bias });
        const e = pts[3]!;
        p.ellipse(e.x + s, e.y, 2.8, 2.4, 'leaf', { bias });
      },
    });
    const leaf = (p: LayerPainter, side: number, open: number, ox: number, oy: number, bias: number) => {
      const len = 11, w = side * len * open;
      const tipX = ox + w, tipY = oy - 6 + (1 - Math.abs(open)) * -6 + pose.flap * -1.2;
      p.poly([
        { x: ox, y: oy }, { x: ox + w * 0.25, y: oy - 6 }, { x: ox + w * 0.7, y: tipY - 2 }, { x: tipX, y: tipY },
        { x: ox + w * 0.75, y: oy - 1 }, { x: ox + w * 0.3, y: oy + 1.4 },
      ], 'leaf', { bias });
      p.markLine(ox + side, oy - 1, ox + w * 0.7, tipY + 1, 'leaf.d');
    };
    const spin = pose.flap > 2.5;

    return [
      { name: 'mushrooms', z: Z.accessoryBack, kind: 'body', draw: (p) => {
        const mx = b.x - b.rx + 3 + lean(b.y - 8), my = b.y - b.ry * 0.55;
        p.capsule({ x: mx + 1, y: my + 5 }, { x: mx - 2, y: my - 1 }, 1.8, 1.6, 'wood');
        p.ellipse(mx - 2.5, my - 3, 5, 3.4, 'cap');
        p.mark(mx - 4, my - 4, 'wood.l'); p.mark(mx - 1, my - 3, 'wood.l');
        p.capsule({ x: mx - 1, y: my + 9 }, { x: mx - 4, y: my + 6 }, 1.4, 1.2, 'wood');
        p.ellipse(mx - 4.5, my + 4.6, 3.4, 2.4, 'cap');
      } },
      vine(1, pose.aF, Z.limbFar, 'vine-far', -0.2),
      { name: 'roots', z: Z.limbFar + 2, kind: 'body', draw: (p) => {
        const lift = Math.round(pose.y) < 0 ? 1.4 : 0;
        for (const [dx, bias] of [[8, -0.25], [-8, 0]] as const) {
          p.capsule({ x: b.x + dx, y: b.y + b.ry - 3 }, { x: b.x + dx + 1.5 - lift, y: PIVOT_Y + Math.round(pose.y) - 3 + lift * 0.4 }, 4, 3, 'wood', { bias: bias - 0.2 });
        }
      } },
      { name: 'body', z: Z.torso, kind: 'body', draw: (p) => {
        // 行ごとに横へずらして傾け、頂部は前後へ流れる
        const steps = 6;
        for (let i = 0; i < steps; i++) {
          const t = i / (steps - 1);
          const y = b.y + b.ry * 0.36 - t * b.ry * 0.72;
          const w = b.rx * (1 - 0.2 * t * t), h = b.ry * 0.64;
          p.ellipse(b.x + lean(y), y, w, h, 'moss');
        }
        p.ellipse(b.x + lean(b.y), b.y, b.rx * 0.98, b.ry * 0.99, 'moss');
        // 苔のふくらみと、ふちの不規則な毛羽立ち
        for (const [dx, dy, r] of [[-12, -9, 4], [-4, -14, 4.4], [7, -13, 4], [-15, 2, 3.6], [-8, 10, 3.8]] as const) {
          const k = b.rx / REST_RX, v = b.ry / REST_RY;
          p.ellipse(b.x + dx * k + lean(b.y + dy * v), b.y + dy * v, r, r * 0.72, 'moss', { bias: 0.12 });
        }
        for (const [dx, dy] of [[-16, -7], [-9, -13], [2, -16], [11, -12], [-18, 6], [-12, 13]] as const) {
          p.mark(b.x + dx + lean(b.y + dy), b.y + dy, 'moss.d'); p.mark(b.x + dx + 1 + lean(b.y + dy), b.y + dy + 1, 'moss.d');
        }
      } },
      { name: 'face-mask', z: Z.head, kind: 'body', draw: (p) => {
        const fx = b.x + 6 + lean(b.y), fy = b.y + 1;
        p.ellipse(fx, fy, 12 + pose.squash * 0.4, 10 - pose.squash * 0.4, 'wood', { bias: 0.2 });
        p.markLine(fx - 9, fy - 5, fx - 5, fy - 7, 'wood.l');
        p.mark(fx - 9, fy + 5, 'wood.d'); p.mark(fx - 8, fy + 6, 'wood.d'); p.mark(fx + 6, fy + 7, 'wood.d');
      } },
      { name: 'face', z: Z.face, kind: 'body', outline: false, draw: (p) => {
        const fx = b.x + 6 + lean(b.y), fy = b.y + 1 + Math.round(pose.headY * 0.5);
        p.part(EYES[pose.face], fx - 5, fy - 1);
        p.part(EYES[pose.face], fx + 5, fy - 1);
        p.part(MOUTHS[pose.face], fx, fy + 3);
        p.mark(fx - 8, fy + 3, 'cap.l'); p.mark(fx - 7, fy + 3, 'cap.l'); p.mark(fx + 8, fy + 3, 'cap.l'); p.mark(fx + 9, fy + 3, 'cap.l');
      } },
      { name: 'sprout', z: Z.headBack, kind: 'body', draw: (p) => {
        const h = spin ? 9 : 7;
        const q = { x: top.x + tipOf(1).x, y: top.y - h + tipOf(1).y * 0.4 };
        p.ribbon([{ x: top.x, y: top.y + 3 }, { x: top.x + tipOf(0).x * 0.5, y: top.y - 3 }, q], 1.7, 1.3, 'vine');
        const phase = [1, 0.35, -1, -0.35][frame % 4]!;
        leaf(p, -1, spin ? phase : 0.9 + pose.flap * 0.05, q.x + tipOf(2).x * 0.3, q.y + 1, 0);
        leaf(p, 1, spin ? phase : 0.85 + pose.flap * 0.05, q.x + tipOf(2).x * 0.3, q.y + 1, 0.08);
      } },
      ...(blooming && pose.extra > 0.4 ? [{ name: 'flowers', z: Z.head + 3, kind: 'body' as const, draw: (p: LayerPainter) => {
        SPOTS.forEach(([dx, dy], i) => {
          const grown = pose.extra - (i % 3) * 0.5;
          if (grown < 0.3) return;
          const y = b.y + dy * (b.ry / REST_RY);
          p.part(grown > 1 ? flower : bud, b.x + dx * (b.rx / REST_RX) + lean(y), y);
        });
        if (pose.extra > 1) p.part(flower, top.x + tipOf(1).x, top.y - 9);
      } }] : []),
      ...(blooming && pose.extra > 1.2 && pose.face === 'happy' ? [{ name: 'fx:pollen', z: Z.fxFront, kind: 'fx' as const, outline: false, draw: (p: LayerPainter) =>
        drawFx(p, { kind: 'spark', start: 0, life: 1, x: b.x, y: b.y - 6, size: 34 }, ((frame - 13) / 9) % 1, 77) }] : []),
      vine(-1, pose.aN, Z.limbNear, 'vine-near', 0),
    ];
  },
};
