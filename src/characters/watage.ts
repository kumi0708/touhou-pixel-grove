import { Z, type LayerPainter, type PixelPart } from '../engine/layer.ts';
import type { Clip, Face, Pose } from '../engine/motion.ts';
import type { CharacterPack } from '../engine/pack.ts';
import { PIVOT_X, PIVOT_Y } from '../engine/types.ts';

/** 浮遊するヤマネのワタゲ: たんぽぽの綿毛にぶら下がって漂う。振り子と尾の追従を検証する。 */

/** 体が地面から浮く高さ */
const HOVER = 7;
const REST_TOP = 24;

/** 綿毛（吊り元）と体の位置。体は綿毛から遅れて振れる。 */
const puffOf = (pose: Pose) => ({ x: PIVOT_X + Math.round(pose.x + pose.headX), y: REST_TOP + Math.round(pose.y + pose.headY) });
const bodyOf = (pose: Pose) => ({ x: PIVOT_X + Math.round(pose.x + pose.lean), y: PIVOT_Y - HOVER - 15 + Math.round(pose.y + pose.crouch) });

const clips: Record<string, Clip> = {
  idle: {
    id: 'idle', frames: 24, loop: true,
    tracks: { aN: [0, 0], fNx: [0, 0, 12, 1], fFx: [0, 1, 12, 0] },
    waves: [
      { channel: 'y', amp: 2, cycles: 1 }, { channel: 'lean', amp: 2, cycles: 1, phase: 0.25 },
      { channel: 'headX', amp: 1, cycles: 1, phase: 0.4 }, { channel: 'flap', amp: 0.6, cycles: 2 },
    ],
    face: [[0, 'neutral'], [13, 'blink'], [15, 'neutral']],
  },
  walk: {
    id: 'walk', frames: 8, loop: true, ease: 'linear',
    tracks: { headX: [0, 4, 4, 5], lean: [0, -1, 4, 1], fNx: [0, 3, 2, 0, 4, -3, 6, 0], fNy: [0, 0, 2, 0, 6, 2], fFx: [0, -3, 2, 0, 4, 3, 6, 0], fFy: [2, 2, 4, 0, 6, 0], wind: [0, 3] },
    waves: [{ channel: 'y', amp: 1.6, cycles: 1 }, { channel: 'flap', amp: 0.7, cycles: 1 }],
    rootMotion: [2, 2, 2, 2, 2, 2, 2, 2],
    note: { ja: '接地しないため、歩行は足で宙をかく低速の漂いに読み替える', en: 'Never touches the ground: walking is a slow paddle through the air' },
  },
  run: {
    id: 'run', frames: 8, loop: true, ease: 'linear',
    tracks: { headX: [0, 9, 4, 10], headY: [0, 6], lean: [0, -6, 4, -5], crouch: [0, -3], fNx: [0, -6, 4, -5], fNy: [0, 4, 4, 5], fFx: [0, -5, 4, -6], fFy: [0, 6, 4, 4], wind: [0, 9, 4, 8], squash: [0, 2], extra: [0, 0] },
    waves: [{ channel: 'y', amp: 1.8, cycles: 2 }, { channel: 'flap', amp: 1, cycles: 2 }],
    face: [[0, 'focus']],
    rootMotion: [6, 6, 6, 6, 6, 6, 6, 6],
    fx: [{ kind: 'speed', start: 0, life: 8, x: 30, y: 58, size: 14, back: true }],
    note: { ja: '走行は綿毛を前へ倒した高速の滑空に読み替える', en: 'Running is a fast glide with the puff tilted forward' },
  },
  jump: {
    id: 'jump', frames: 12, loop: false,
    tracks: {
      // 一度沈み込んで足先が地面に触れ、反動で高く上がる
      y: [0, 0, 1, 3, 2, 6, 3, 2, 4, -5, 5, -7, 6, -8, 7, -7, 8, -3, 9, 5, 10, 2, 11, 0],
      headY: [0, 0, 2, 5, 3, -3, 6, 0, 8, -3, 9, 3, 11, 0], squash: [0, 0, 2, 4, 3, -3, 6, 1, 8, -2, 9, 4, 10, 1, 11, 0],
      crouch: [0, 0, 2, 1, 3, 2, 6, 0, 9, 1, 11, 0], fNy: [0, 0, 3, -2, 6, 4, 8, 0, 11, 0], fFy: [0, 0, 3, -2, 6, 5, 8, 0, 11, 0], fNx: [0, 0, 6, 2, 11, 0], fFx: [0, 1, 6, 3, 11, 1],
      flap: [0, 0, 2, -2, 5, 2, 9, -1, 11, 0],
    },
    face: [[0, 'neutral'], [1, 'focus'], [4, 'happy'], [9, 'blink'], [10, 'neutral']],
    events: { 3: ['takeoff'], 6: ['apex'], 9: ['land'] },
    fx: [{ kind: 'dust', start: 2, life: 3, x: 48, y: 79, size: 12, back: true }, { kind: 'seed', start: 4, life: 6, x: 48, y: 34, size: 18, back: true }],
  },
  fly: {
    id: 'fly', frames: 12, loop: true,
    tracks: { y: [0, -5, 6, -7], headX: [0, 5, 6, 6], lean: [0, -3, 6, 0], wind: [0, 5, 6, 3], fNx: [0, -3, 6, -1], fNy: [0, 2, 6, 3], fFx: [0, -1, 6, -3], fFy: [0, 3, 6, 1], squash: [0, 0, 3, 1.4, 6, 0, 9, 1.4] },
    waves: [{ channel: 'flap', amp: 1.6, cycles: 2 }],
    face: [[0, 'happy'], [6, 'neutral'], [9, 'blink'], [10, 'happy']],
    fx: [{ kind: 'seed', start: 0, life: 12, x: 34, y: 40, size: 16, back: true }],
  },
  attack: {
    id: 'attack', frames: 12, loop: false,
    tracks: {
      // 綿毛を支点に大きく振れて、尾で打つ
      x: [0, 0, 3, -5, 5, 2, 8, 1, 11, 0], lean: [0, 0, 2, -7, 3, -10, 4, 0, 5, 7, 6, 7, 8, 3, 11, 0], crouch: [0, 0, 3, -5, 4, 0, 5, -4, 8, 0, 11, 0],
      headX: [0, 0, 3, 3, 5, -3, 11, 0], extra: [0, 0, 3, 0.4, 4, 1, 7, 1, 9, 0.4, 11, 0], fNx: [0, 0, 3, -4, 5, 5, 11, 0], fNy: [0, 0, 5, 3, 11, 0], fFx: [0, 1, 3, -4, 5, 6, 11, 1], fFy: [0, 0, 5, 5, 11, 0],
      squash: [0, 0, 3, 1, 5, -1, 11, 0], wind: [0, 0, 4, 5, 5, 3, 11, 0],
    },
    face: [[0, 'focus'], [9, 'neutral']],
    events: { 5: ['impact'] },
    fx: [{ kind: 'slash', start: 4, life: 3, x: 50, y: 48, size: 34, angle: 30 }, { kind: 'spark', start: 5, life: 4, x: 82, y: 60, size: 9 }],
  },
  cast: {
    id: 'cast', frames: 18, loop: false,
    tracks: {
      y: [0, 0, 5, -2, 10, -3, 11, 3, 13, 0, 17, 0], squash: [0, 0, 4, -1, 10, -3.4, 11, 4, 14, 1, 17, 0], headY: [0, 0, 10, 2, 11, -3, 14, 0], lean: [0, 0, 5, -2, 10, -3, 11, 3, 14, 1, 17, 0],
      charge: [3, 0, 10, 1, 11, 0], flap: [0, 0, 4, 1, 6, -1, 8, 1, 10, -1, 11, 2, 17, 0], fNx: [0, 0, 11, 3, 17, 0], fFx: [0, 1, 11, 4, 17, 1], fNy: [0, 0, 10, 2, 11, 0, 17, 0], fFy: [0, 0, 10, 2, 11, 0, 17, 0],
    },
    face: [[0, 'neutral'], [2, 'blink'], [10, 'focus'], [11, 'talk'], [14, 'happy'], [16, 'neutral']],
    events: { 11: ['release'] },
    fx: [
      { kind: 'glow', start: 3, life: 8, x: 48, y: 24, size: 15, back: true },
      { kind: 'seed', start: 11, life: 7, x: 52, y: 30, size: 34 },
      { kind: 'burst', start: 11, life: 5, x: 48, y: 26, size: 20, back: true },
    ],
  },
  hurt: {
    id: 'hurt', frames: 6, loop: false, ease: 'linear',
    tracks: { x: [0, -2, 1, -4, 2, -3, 4, -1, 5, 0], lean: [0, -6, 1, -10, 2, -6, 3, 3, 4, 3, 5, 0], headX: [0, 1, 1, 2, 3, -1, 5, 0], y: [0, -1, 1, -3, 2, 1, 3, 3, 4, 1, 5, 0], squash: [0, -2, 1, 2, 3, 2, 5, 0], fNy: [0, 3, 1, 5, 3, 1, 5, 0], fFy: [0, 5, 1, 3, 3, 0, 5, 0], fNx: [0, 4, 3, -2, 5, 0], fFx: [0, 5, 3, -1, 5, 1] },
    face: [[0, 'hurt'], [4, 'neutral']],
    events: { 0: ['impact'] },
    fx: [{ kind: 'seed', start: 0, life: 6, x: 48, y: 30, size: 24 }, { kind: 'spark', start: 0, life: 3, x: 62, y: 56, size: 9 }],
  },
  victory: {
    id: 'victory', frames: 18, loop: false,
    tracks: {
      y: [0, 0, 2, 3, 5, -9, 8, -7, 11, -9, 14, -6, 17, 0], headY: [0, 0, 2, 3, 4, -1, 6, 0], lean: [0, 0, 5, -5, 8, 5, 11, -5, 14, 4, 17, 0],
      squash: [0, 0, 2, 3, 4, -2, 6, 1, 17, 0], flap: [0, 0, 4, 2, 6, -1, 8, 2, 10, -1, 12, 2, 14, 0, 17, 0],
      fNx: [0, 0, 5, 3, 8, -3, 11, 3, 14, -2, 17, 0], fFx: [0, 1, 5, -3, 8, 3, 11, -3, 14, 3, 17, 1], fNy: [0, 0, 5, 2, 8, 1, 11, 2, 17, 0], fFy: [0, 0, 5, 1, 8, 2, 11, 1, 17, 0],
    },
    face: [[0, 'neutral'], [2, 'happy'], [16, 'neutral']],
    events: { 3: ['takeoff'], 5: ['apex'] },
    fx: [{ kind: 'spark', start: 5, life: 5, x: 48, y: 42, size: 32, back: true }, { kind: 'seed', start: 9, life: 7, x: 48, y: 30, size: 24, back: true }],
  },
  emote: {
    id: 'emote', frames: 16, loop: false,
    tracks: { extra: [0, 0, 3, 0.6, 5, 0.2, 7, 0.6, 9, 0.2, 11, 0.6, 15, 0], lean: [0, 0, 3, 3, 12, 3, 15, 0], headX: [0, 0, 3, -2, 12, -2, 15, 0], flap: [0, 0, 3, 2, 5, -1, 7, 2, 9, -1, 11, 2, 15, 0], fNx: [0, 0, 4, 2, 6, -1, 8, 2, 10, -1, 15, 0], fFx: [0, 1, 4, -1, 6, 3, 8, -1, 10, 3, 15, 1] },
    face: [[0, 'neutral'], [2, 'happy'], [6, 'talk'], [9, 'happy'], [13, 'blink'], [14, 'neutral']],
    fx: [{ kind: 'note', start: 4, life: 8, x: 70, y: 46, size: 14 }],
  },
  'custom:drift': {
    id: 'custom:drift', frames: 30, loop: false,
    tracks: {
      // 綿毛を吹き飛ばして落ち、尾を回して踏ん張り、新しい綿毛で浮き上がる
      extra: [0, 0, 8, 0, 9, 1, 18, 1, 21, 0, 29, 0], charge: [0, 0, 3, 0, 7, 0.4, 8, 1, 9, 0, 29, 0],
      aN: [0, 0, 6, 0, 8, 4, 9, 7, 10, 10, 11, 12, 19, 12, 22, 7, 25, 2, 27, 0, 29, 0],
      y: [0, 0, 5, -5, 8, -6, 11, 0, 13, 6, 18, 6, 21, 2, 25, -5, 29, 0], crouch: [0, 0, 13, 0], headY: [0, 0, 4, 1, 6, -1, 8, 0],
      squash: [0, 0, 5, -1, 7, 2, 8, -2, 12, -2, 13, 4, 15, 0, 18, 3, 20, -3, 23, 1, 29, 0],
      lean: [0, 0, 5, -3, 8, 2, 10, -3, 12, 3, 13, 0, 23, 0, 25, 3, 27, -2, 29, 0],
      flap: [0, 0, 5, 1, 8, 2, 10, -2, 11, 2, 12, -2, 13, 0, 15, 2, 17, 0, 19, 2, 29, 0],
      fNx: [0, 0, 9, 3, 10, -3, 11, 3, 12, -3, 13, 0, 29, 0], fFx: [0, 1, 9, -3, 10, 3, 11, -3, 12, 3, 13, 1, 29, 1],
    },
    face: [[0, 'neutral'], [3, 'focus'], [7, 'talk'], [9, 'surprise'], [13, 'hurt'], [15, 'blink'], [17, 'focus'], [21, 'happy'], [28, 'neutral']],
    events: { 8: ['release'], 13: ['land'], 20: ['takeoff'] },
    fx: [
      { kind: 'seed', start: 8, life: 10, x: 48, y: 28, size: 40 },
      { kind: 'dust', start: 13, life: 3, x: 48, y: 79, size: 14 },
      { kind: 'stars', start: 13, life: 5, x: 48, y: 42, size: 15 },
      { kind: 'spark', start: 24, life: 5, x: 48, y: 28, size: 20, back: true },
    ],
  },
};

const legend = { K: 'line', W: 'white', N: 'nose', R: 'pink.m' };
const eye = (rows: string[]): PixelPart => ({ rows, legend, anchor: { x: 1, y: 2 } });
const DOT = eye(['.KK.', 'KWKK', 'KKKK', 'KKWK', '.KK.']);
const EYES: Record<Face, PixelPart> = {
  neutral: DOT, talk: DOT,
  blink: eye(['....', '....', 'K..K', '.KK.', '....']), happy: eye(['....', '.KK.', 'K..K', '....', '....']),
  hurt: eye(['K...', '.KK.', '..KK', '.KK.', 'K...']), focus: eye(['....', 'KK..', 'KWKK', 'KKKK', '.KK.']),
  surprise: eye(['.KK.', 'KWWK', 'KWKK', 'KWWK', '.KK.']),
};
const mouth = (rows: string[]): PixelPart => ({ rows, legend, anchor: { x: 1, y: 0 } });
const MOUTHS: Record<Face, PixelPart> = {
  neutral: mouth(['NN.', 'K..']), blink: mouth(['NN.', 'K..']), focus: mouth(['NN.', 'KK.']), hurt: mouth(['NN.', 'K.K', '.K.']),
  happy: mouth(['NN.', 'KRK', '.K.']), talk: mouth(['NN.', '.R.', '.K.']), surprise: mouth(['NN.', '.K.', 'KRK', '.K.']),
};

export const watage: CharacterPack = {
  assetId: 'original-watage',
  version: '1.0.0',
  name: { ja: 'ワタゲ', en: 'Watage' },
  concept: { ja: '綿毛で旅するヤマネ', en: 'A dormouse that travels by dandelion puff' },
  structure: { ja: '接地しない小動物・振り子・長い尾', en: 'Floating animal, pendulum body, long tail' },
  palette: {
    materials: {
      fur: ['#3f2430', '#a5654a', '#d6946a', '#f3bf90', '#ffe2ba'],
      belly: ['#3f2430', '#d9b59a', '#f6dfc2', '#fff6e2'],
      pink: ['#5a2747', '#c0697a', '#ef9ea0', '#ffc9c0'],
      puff: ['#5a6a94', '#a9bbd8', '#dfe9f4', '#ffffff'],
      stem: ['#26402f', '#55803f', '#8ab552', '#c4dc7a'],
      fx: ['#8fa6cf', '#c4d6ee', '#eef6ff', '#ffffff'],
    },
    colors: { line: '#3f2430', white: '#ffffff', nose: '#5a2747', stripe: '#6d3d3a', fxA: '#ffffff', fxB: '#dfe9f4', fxC: '#a9bbd8' },
  },
  directions: { east: 'native', west: 'mirror', front: 'unsupported', back: 'unsupported' },
  clips,
  customNames: { 'custom:drift': { ja: '綿毛とばし', en: 'Scatter the puff' } },
  build({ pose, frame, clip, follow }) {
    const b = bodyOf(pose);
    const c = puffOf(pose);
    const rx = 14 + pose.squash * 0.7, ry = 13.5 - pose.squash * 0.7;
    const tail = follow(bodyOf, { segments: 7, lag: 1, gain: 0.75, damping: 0.86, sway: 2.6 });
    const hand = { x: b.x + 5 + Math.round((c.x - b.x) * 0.3), y: b.y - 18 };
    // extra は打撃・合図では尾の巻き上げ量、drift では綿毛を失った度合いを兼ねる
    const drifting = clip.id === 'custom:drift';
    const curl = drifting ? (frame >= 13 && frame <= 20 ? 0.8 : 0.1) : pose.extra;
    const lost = drifting ? pose.aN : 0;
    const hanging = lost < 11;
    const whip = clip.id === 'attack' ? Math.max(0, (pose.extra - 0.4) / 0.6) : 0;

    return [
      // 打撃中だけ尾を体の下から前へ回し、手前に描く
      { name: 'tail', z: whip > 0.5 ? Z.torso + 2 : Z.accessoryBack, kind: 'body', draw: (p) => {
        const root = { x: b.x - 9 + whip * 9, y: b.y + 8 + whip * 3 };
        const pts = [root, ...tail.map((d, i) => {
          const t = (i + 1) / tail.length;
          const a = Math.PI * (0.95 - t * (0.75 + curl * 0.5));
          const rest = { x: root.x - Math.sin(a * 0.5 + 0.4) * 15 * t + d.x, y: root.y + 3 * Math.sin(t * 3) - t * t * (13 + curl * 9) + d.y + pose.flap * t };
          const hit = { x: root.x + 25 * t, y: root.y + 5 * Math.sin(t * 3) - t * t * 11 };
          return { x: rest.x + (hit.x - rest.x) * whip, y: rest.y + (hit.y - rest.y) * whip };
        })];
        p.ribbon(pts, 3, 4, 'fur', { bias: -0.05 });
        p.ellipse(pts[7]!.x, pts[7]!.y, 4.2, 4.2, 'belly');
      } },
      ...(hanging ? [
        { name: 'stem', z: Z.headBack - 2, kind: 'body' as const, draw: (p: LayerPainter) => {
          const mid = { x: (c.x + hand.x) / 2 + (c.x - hand.x) * 0.2, y: (c.y + hand.y) / 2 };
          p.ribbon([{ x: c.x, y: c.y }, mid, hand, { x: hand.x - 0.5, y: hand.y + 5 }], 0.9, 1, 'stem');
        } },
        { name: 'puff', z: Z.headBack, kind: 'body' as const, outline: false, draw: (p: LayerPainter) => {
          const r = Math.max(0, 11.5 + pose.squash * 0.35 - lost);
          const spin = pose.flap * 0.06;
          if (r > 3) {
            // 綿毛は1本ずつの種の集まりなので、輪郭線ではなく外周の房で形を示す
            p.ellipse(c.x, c.y, r - 1, r - 1, 'puff', { flat: 'd' });
            p.ellipse(c.x - 0.7, c.y - 0.7, r - 2, r - 2, 'puff', { flat: 'm' });
            p.ellipse(c.x - 2, c.y - 2.4, r * 0.55, r * 0.5, 'puff', { flat: 'l' });
            const n = 20;
            for (let i = 0; i < n; i++) {
              const a = (i / n) * Math.PI * 2 + spin;
              const ux = Math.cos(a), uy = Math.sin(a);
              p.px(c.x + ux * (r - 1) - 0.5, c.y + uy * (r - 1) - 0.5, 'puff.l');
              p.px(c.x + ux * r - 0.5, c.y + uy * r - 0.5, i % 2 ? 'puff.d' : 'puff.l');
              if (i % 2 === 0) p.px(c.x + ux * (r + 1.2) - 0.5, c.y + uy * (r + 1.2) - 0.5, 'puff.m');
              if (i % 3 === 0) p.markLine(c.x + ux * 3, c.y + uy * 3, c.x + ux * (r - 3), c.y + uy * (r - 3), 'puff.d');
            }
          }
          p.ellipse(c.x - 0.5, c.y - 0.5, 2.3, 2.3, 'stem', { flat: 'd' });
          p.px(c.x - 1, c.y - 1, 'stem.l');
        } },
      ] : []),
      { name: 'ear-far', z: Z.limbFar - 2, kind: 'body', draw: (p) => {
        p.ellipse(b.x + 9 + pose.flap * 0.3, b.y - 12 - pose.flap * 0.6, 4.6, 5, 'fur', { bias: -0.2 });
      } },
      ...([['far', pose.fFx + 5, pose.fFy, -0.25], ['near', pose.fNx - 3, pose.fNy, 0]] as const).map(([name, dx, dy, bias]) => ({
        name: `foot-${name}`, z: name === 'far' ? Z.limbFar : Z.limbNear, kind: 'body' as const,
        draw: (p: LayerPainter) => {
          const y = b.y + ry - Math.round(dy) + 0.5;
          p.capsule({ x: b.x + Math.round(dx), y }, { x: b.x + Math.round(dx) + 3, y: y + 0.4 }, 2.5, 2, 'pink', { bias });
        },
      })),
      { name: 'body', z: Z.torso, kind: 'body', draw: (p) => {
        p.ellipse(b.x, b.y, rx, ry, 'fur');
        p.ellipse(b.x - 2, b.y + 3, rx - 1, ry - 2.5, 'fur');
        p.ellipse(b.x + 6, b.y + 6.5, 7.5, 6, 'belly', { bias: 0.1 });
        // 背の一本縞
        for (let i = 0; i < 9; i++) {
          const a = Math.PI * (0.86 + i * 0.052);
          p.mark(b.x + Math.cos(a) * (rx - 2.5), b.y + Math.sin(a) * (ry - 2.5), 'stripe');
          p.mark(b.x + Math.cos(a) * (rx - 3.4), b.y + Math.sin(a) * (ry - 3.4), 'stripe');
        }
        p.ellipse(b.x + 9.5, b.y + 1.5, 5, 3.8, 'belly', { bias: 0.15 });
      } },
      { name: 'ear-near', z: Z.head, kind: 'body', draw: (p) => {
        const ex = b.x - 4 + pose.flap * -0.3 - Math.max(0, pose.wind) * 0.25, ey = b.y - 12 - pose.flap * 0.7;
        p.ellipse(ex, ey, 5.4, 5.6, 'fur');
        p.ellipse(ex + 0.6, ey + 0.8, 3, 3.3, 'pink');
      } },
      { name: 'face', z: Z.face, kind: 'body', outline: false, draw: (p) => {
        p.part(EYES[pose.face], b.x + 2, b.y - 3);
        p.part(EYES[pose.face], b.x + 10, b.y - 3);
        p.part(MOUTHS[pose.face], b.x + 10, b.y + 1);
        p.mark(b.x, b.y + 2, 'pink.l'); p.mark(b.x + 1, b.y + 2, 'pink.l'); p.mark(b.x + 1, b.y + 3, 'pink.m');
      } },
      { name: 'paws', z: Z.limbNear + 2, kind: 'body', draw: (p) => {
        if (hanging) {
          p.capsule({ x: b.x + 9, y: b.y - 10 }, { x: hand.x + 1.5, y: hand.y + 1 }, 1.9, 1.9, 'fur', { bias: -0.1 });
          p.capsule({ x: b.x + 1, y: b.y - 10 }, { x: hand.x - 1, y: hand.y + 3 }, 2, 2, 'fur', { bias: 0.1 });
        } else {
          const up = frame % 2 === 0 ? 3 : -2;
          p.capsule({ x: b.x - 2, y: b.y + 3 }, { x: b.x - 5, y: b.y + 5 - up }, 2, 2, 'fur', { bias: 0.1 });
          p.capsule({ x: b.x + 11, y: b.y + 5 }, { x: b.x + 15, y: b.y + 5 + up }, 1.8, 1.9, 'fur', { bias: -0.1 });
        }
      } },
    ];
  },
};
