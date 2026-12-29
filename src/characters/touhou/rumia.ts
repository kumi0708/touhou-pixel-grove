import { BIPED_CLIPS } from '../../engine/clips/biped.ts';
import { derive } from '../../engine/clips/derive.ts';
import { Z } from '../../engine/layer.ts';
import type { CharacterPack } from '../../engine/pack.ts';
import { bipedContacts } from '../../engine/rig/biped.ts';
import { arm, bodice, body, bow, FLY_FEET, head, layer, legs, skirt } from './kit.ts';

/** ルーミア（二次創作）: 金の短髪と赤いリボン。両腕を広げる癖を動きの軸にする。 */

export const rumia: CharacterPack = {
  assetId: 'fanart-rumia', version: '1.0.0',
  name: { ja: 'ルーミア', en: 'Rumia' },
  concept: { ja: '宵闇の妖怪', en: 'The youkai of dusk' },
  structure: { ja: '人型・短い髪・広げた両腕', en: 'Biped, short hair, outstretched arms' },
  palette: {
    materials: {
      skin: ['#5a2b2e', '#d98a70', '#f6c09c', '#ffe0c2'],
      hair: ['#5c3418', '#c08a34', '#f2c558', '#ffe690', '#fff6c4'],
      black: ['#100d18', '#24202f', '#393448', '#5c556e'],
      cloth: ['#4b4460', '#a9a9c6', '#dcdfee', '#ffffff'],
      red: ['#48101f', '#a01f36', '#d8343f', '#f2685a'],
      fx: ['#24202f', '#4a3a66', '#7a5ca0', '#c8a8e8'],
    },
    colors: { line: '#2b1a1c', white: '#ffffff', 'iris.m': '#a01f36', 'iris.l': '#f2685a', mouth: '#8c2434', mouthL: '#f08a74', blush: '#f2977e', fxA: '#e8d4ff', fxB: '#a87ed0', fxC: '#5a4080' },
  },
  directions: { east: 'native', west: 'mirror', front: 'unsupported', back: 'unsupported' },
  clips: {
    ...BIPED_CLIPS,
    walk: derive(BIPED_CLIPS.walk, { tracks: { aN: [0, -66, 4, -54], bN: [0, -6], aF: [0, 74, 4, 64], bF: [0, 4] } }),
    fly: derive(BIPED_CLIPS.fly, { tracks: { aN: [0, -86, 6, -94], bN: [0, -4], aF: [0, 88, 6, 96], bF: [0, 2], lean: [0, 2], ...FLY_FEET }, note: { ja: '両腕を横に広げて漂う', en: 'Drifts with both arms held out' } }),
    'custom:balance': {
      id: 'custom:balance', frames: 28, loop: false,
      tracks: {
        // 片足立ちで両腕を広げ、左右にふらつき、最後は元気よく両足で着地する
        fNy: [0, 0, 3, 6, 20, 6, 22, 0], fNx: [0, 0, 3, -2, 20, -3, 22, 0, 27, 0], fFx: [0, 0, 3, -3, 20, -3, 22, 0],
        lean: [0, 0, 3, 0, 7, 6, 11, -6, 15, 5, 18, -3, 20, 0, 27, 0], headX: [0, 0, 7, 1, 11, -1, 15, 1, 19, 0],
        aN: [0, 8, 3, -88, 7, -112, 11, -62, 15, -108, 18, -76, 22, -130, 25, -100, 27, 8], bN: [0, 14, 3, -4, 25, -4, 27, 14],
        aF: [0, 10, 3, 88, 7, 62, 11, 112, 15, 68, 18, 98, 22, 130, 25, 100, 27, 10], bF: [0, 16, 3, 4, 25, 4, 27, 16],
        crouch: [0, 0, 3, 0, 7, 1, 11, 1, 15, 2, 20, 0, 22, 3, 24, 0], wind: [0, 0, 7, 2, 11, -2, 15, 2, 19, 0, 27, 0],
      },
      face: [[0, 'neutral'], [3, 'focus'], [6, 'surprise'], [9, 'focus'], [10, 'surprise'], [13, 'focus'], [21, 'happy'], [26, 'neutral']],
      events: { 22: ['land'] },
      fx: [{ kind: 'dust', start: 22, life: 3, x: 48, y: 79, size: 13, back: true }],
    },
  },
  customNames: { 'custom:balance': { ja: '両手を広げてふらふら', en: 'Wobbly balance' } },
  proportions: { headTop: 24, neck: 52, ground: 80 },
  contacts: bipedContacts,
  build(ctx) {
    const k = body(ctx), { hx, hy, c, b, j } = k, d = k.hair[1]!;
    return [
      layer('back-hair', Z.headBack, (p) => {
        p.ellipse(hx - 6 + d.x * 0.3, hy + 6, 9.5, 8, 'hair', { bias: -0.2 });
        for (const [x, y] of [[-14, 11], [-9, 14], [-4, 14]] as const) p.capsule({ x: hx + x + 2, y: hy + 6 }, { x: hx + x + d.x * 0.6, y: hy + y }, 3.2, 1.2, 'hair', { bias: -0.15 });
      }),
      ...legs(k, 'cloth', 'red', 'skin'),
      arm(j.armF, { kind: 'long', mat: 'cloth' }, true),
      layer('dress', Z.torso, (p) => { skirt(p, k, { mat: 'black', trim: 'cloth', length: 7, width: 10 }); bodice(p, k, 'black', 'cloth'); p.markLine(c.x, c.y, b.x, b.y - 4, 'black.o'); }),
      layer('collar', Z.torso + 3, (p) => { p.capsule({ x: c.x - 4, y: c.y + 0.5 }, { x: c.x + 5, y: c.y + 0.5 }, 1.8, 1.8, 'cloth'); p.poly([{ x: c.x + 2, y: c.y + 1 }, { x: c.x + 5, y: c.y + 1 }, { x: c.x + 5, y: c.y + 7 }, { x: c.x + 3, y: c.y + 8 }], 'red'); }),
      ...head(k, { hair: 'hair', side: 11, volume: 0.4, fringe: [[-5, 2], [-2, 1], [0, -1], [3, 2], [5, -1], [8, 1.5], [10, -1], [12.5, 1]] }),
      layer('ribbon', Z.face + 2, (p) => bow(p, hx - 7, hy - 7, 6.5, 5, 'red', undefined)),
      arm(j.armN, { kind: 'long', mat: 'cloth' }, false),
    ];
  },
};
