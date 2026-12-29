import { BIPED_CLIPS } from '../../engine/clips/biped.ts';
import { derive } from '../../engine/clips/derive.ts';
import { Z } from '../../engine/layer.ts';
import { limitChain } from '../../engine/motion.ts';
import type { CharacterPack } from '../../engine/pack.ts';
import { bipedContacts } from '../../engine/rig/biped.ts';
import { arm, axis, bodice, body, bow, chestOf, FLY_FEET, head, layer, legs, skirt } from './kit.ts';

/** 魂魄妖夢（二次創作）: 銀の短髪に黒いリボン、緑の服、背の刀、寄り添う白い霊。 */

export const youmu: CharacterPack = {
  assetId: 'fanart-youmu', version: '1.0.0',
  name: { ja: '魂魄妖夢', en: 'Youmu Konpaku' },
  concept: { ja: '庭師の剣士', en: 'The swordswoman gardener' },
  structure: { ja: '人型・腰に差した刀・尾を引く霊体', en: 'Biped, sheathed sword, trailing spirit' },
  palette: {
    materials: {
      skin: ['#5a2b2e', '#d98a70', '#f6c09c', '#ffe0c2'],
      hair: ['#3c4260', '#8892b0', '#c4cede', '#edf2fa', '#ffffff'],
      green: ['#10302a', '#22604a', '#388a62', '#74c088'],
      cloth: ['#4b4a66', '#a9b0cb', '#dde3f0', '#ffffff'],
      black: ['#14121e', '#2a2838', '#403e54', '#74728e'],
      steel: ['#28324a', '#7888a8', '#bccade', '#ffffff'],
      spirit: ['#7088b0', '#b0c8e4', '#dcecfa', '#ffffff'],
      sheath: ['#2a1420', '#5c2430', '#8c3c40', '#c46c5c'],
      fx: ['#7888a8', '#bccade', '#dcecfa', '#ffffff'],
    },
    colors: { line: '#23283c', white: '#ffffff', 'iris.m': '#2c6a72', 'iris.l': '#7cc8c4', mouth: '#a8333a', mouthL: '#f08a74', blush: '#f2977e', fxA: '#ffffff', fxB: '#c8f0ff', fxC: '#74c0a8' },
  },
  directions: { east: 'native', west: 'mirror', front: 'unsupported', back: 'unsupported' },
  clips: {
    ...BIPED_CLIPS,
    fly: derive(BIPED_CLIPS.fly, { tracks: FLY_FEET }),
    attack: derive(BIPED_CLIPS.attack, {
      tracks: {
        x: [0, 0, 3, -3, 5, 0, 8, 0, 11, 0],
        extra: [0, 0, 1, 1, 10, 1, 11, 0], prop: [0, -40, 2, -36, 3, -30, 4, 60, 5, 112, 8, 108, 10, 0, 11, -40],
        aF: [0, 10, 2, 128, 3, 136, 4, 96, 5, 62, 8, 60, 11, 10], bF: [0, 16, 3, 24, 5, 6, 8, 10, 11, 16],
        aN: [0, 8, 2, 78, 3, 84, 4, 80, 5, 60, 8, 58, 11, 8], bN: [0, 14, 3, 20, 5, 26, 8, 28, 11, 14],
      },
      fx: [{ kind: 'slash', start: 4, life: 4, x: 52, y: 54, size: 32, angle: 6 }],
    }),
    'custom:kata': {
      id: 'custom:kata', frames: 30, loop: false,
      tracks: {
        // 抜いて正眼に構え、面打ち、返す刀で切り上げ、残心を取って納める
        extra: [0, 0, 2, 0, 3, 1, 26, 1, 27, 0], prop: [0, -40, 3, -40, 5, 30, 8, 34, 10, -28, 11, 40, 12, 104, 14, 108, 16, 140, 17, 60, 18, 8, 20, 4, 23, 36, 25, 30, 27, -40],
        aF: [0, 10, 3, 130, 5, 66, 8, 62, 10, 138, 11, 104, 12, 66, 14, 60, 16, 44, 17, 90, 18, 122, 20, 118, 23, 60, 25, 60, 27, 126, 29, 10], bF: [0, 16, 5, 20, 8, 22, 10, 20, 12, 6, 16, 6, 18, 10, 23, 22, 27, 30, 29, 16],
        aN: [0, 8, 5, 56, 8, 52, 10, 84, 11, 80, 12, 60, 14, 54, 16, 36, 17, 70, 18, 86, 20, 84, 23, 50, 25, 50, 27, 20, 29, 8], bN: [0, 14, 5, 48, 8, 50, 10, 16, 12, 30, 16, 30, 18, 10, 23, 50, 27, 20, 29, 14],
        lean: [0, 0, 5, 1, 8, 1, 10, -3, 12, 6, 15, 6, 16, 7, 18, -2, 21, -1, 24, 1, 29, 0], crouch: [0, 0, 5, 2, 8, 2, 10, 1, 12, 4, 15, 4, 18, 1, 23, 2, 29, 0],
        fNx: [0, 0, 5, -4, 26, -4, 29, 0], fFx: [0, 0, 5, 3, 10, 3, 12, 7, 16, 7, 18, 5, 26, 4, 29, 0], fFy: [9, 0, 11, 3, 12, 0], headY: [0, 0, 12, 2, 16, 2, 18, 0], wind: [0, 0, 10, -2, 12, 5, 15, 1, 18, 4, 22, 0, 29, 0],
      },
      face: [[0, 'neutral'], [3, 'focus'], [21, 'blink'], [23, 'focus'], [27, 'happy'], [29, 'neutral']],
      events: { 12: ['impact'] },
      fx: [{ kind: 'slash', start: 11, life: 3, x: 54, y: 54, size: 30, angle: 6 }, { kind: 'dust', start: 12, life: 3, x: 56, y: 79, size: 10, back: true }, { kind: 'leaf', start: 17, life: 7, x: 66, y: 40, size: 14 }],
    },
  },
  customNames: { 'custom:kata': { ja: '剣の型', en: 'Sword form' } },
  proportions: { headTop: 24, neck: 52, ground: 80 },
  contacts: bipedContacts,
  build(ctx) {
    const k = body(ctx), { hx, hy, c, b, j, pose } = k, d = k.hair[1]!;
    const drawn = pose.extra > 0.5, blade = axis(j.armF.end, pose.prop), waist = axis({ x: b.x + 1, y: b.y - 3 }, 68);
    const drift = ctx.follow(chestOf, { segments: 5, lag: 1, gain: 0.6, damping: 0.9, sway: 2.2, cycles: 1 });
    // 霊は背中の後ろに頭を隠し、尾だけを引く。離れて浮く塊にはしない
    const spirit = limitChain([{ x: b.x - 6, y: b.y + 2 }, ...drift.map((q, i) => ({ x: b.x - 12 - i * 4.6 + q.x, y: b.y + 2 - Math.sin(i * 0.8) * 5 + q.y * 0.6 }))], 6);
    return [
      layer('spirit', Z.accessoryBack - 2, (p) => { p.ribbon(spirit, 5.5, 1.2, 'spirit'); p.ellipse(spirit[2]!.x, spirit[2]!.y, 6.2, 5.6, 'spirit', { bias: 0.1 }); }),
      layer('back-hair', Z.headBack, (p) => {
        p.ellipse(hx - 6 + d.x * 0.3, hy + 6, 9.2, 8, 'hair', { bias: -0.3 });
        for (const [x, y] of [[-14, 11], [-9, 14], [-4, 14]] as const) p.capsule({ x: hx + x + 2, y: hy + 6 }, { x: hx + x + d.x * 0.6, y: hy + y }, 3.1, 1.5, 'hair', { bias: -0.25 });
      }),
      ...legs(k, 'cloth', 'black', 'skin'),
      ...(drawn ? [layer('sword', Z.limbFar + 4, (p) => {
        p.capsule(blade.at(-4), blade.at(3), 1.3, 1.3, 'black');
        p.capsule(blade.at(4.5, -2), blade.at(4.5, 2), 1.1, 1.1, 'sheath');
        p.poly([blade.at(5, -1.4), blade.at(22, -1.4), blade.at(26, 0.6), blade.at(22, 1.4), blade.at(5, 1.4)], 'steel', { bias: 0.25 });
      })] : []),
      arm(j.armF, { kind: 'puff', mat: 'cloth' }, true),
      layer('dress', Z.torso, (p) => { skirt(p, k, { mat: 'green', trim: 'cloth', zigzag: 'cloth.l' }); bodice(p, k, 'green', 'cloth'); }),
      layer('sheath', Z.torso + 2, (p) => {
        p.capsule(waist.at(-21), waist.at(5), 1.6, 1.6, 'sheath');
        if (!drawn) { p.capsule(waist.at(7), waist.at(13), 1.3, 1.3, 'black'); p.capsule(waist.at(6, -1.6), waist.at(6, 1.6), 1, 1, 'steel'); }
      }),
      layer('collar', Z.torso + 3, (p) => { p.poly([{ x: c.x - 5, y: c.y - 1 }, { x: c.x + 6, y: c.y - 1 }, { x: c.x + 6, y: c.y + 2 }, { x: c.x - 5, y: c.y + 2 }], 'cloth'); bow(p, c.x + 3, c.y + 3, 4, 3, 'black'); }),
      ...head(k, { hair: 'hair', side: 11, volume: 0.2, fringe: [[-5, 2], [-2, 2.5], [1, 0], [4, 2.5], [7, 0], [9, 2], [12.5, 1]] }),
      layer('hairband', Z.head + 3, (p) => {
        p.line(hx - 4, hy - 9, hx + 1, hy - 13, 'black.m'); p.line(hx - 3, hy - 9, hx + 2, hy - 13, 'black.m');
        p.line(hx - 8, hy - 5, hx - 11, hy + 1, 'black.m'); p.line(hx - 9, hy - 5, hx - 12, hy + 1, 'black.m');
        bow(p, hx - 6, hy - 7, 6, 4.6, 'black', 'black.l');
      }),
      arm(j.armN, { kind: 'puff', mat: 'cloth' }, false),
    ];
  },
};
