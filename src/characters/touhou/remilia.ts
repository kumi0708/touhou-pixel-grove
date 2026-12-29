import { BIPED_CLIPS } from '../../engine/clips/biped.ts';
import { derive } from '../../engine/clips/derive.ts';
import { Z } from '../../engine/layer.ts';
import type { CharacterPack } from '../../engine/pack.ts';
import { arms, B, body, contacts, cube, DIRECTIONS, dress, FLY_FEET, grid, head, headTop, layer, legs, lowered, mobCap, PROPORTIONS, SKIN, small, strand, tones, wings, type WingColumn } from './kit.ts';

/** レミリア・スカーレット（二次創作）: こうもりの翼、柔らかい帽子、日傘。 */

const L = { H: 'hair', S: 'skin', P: 'pink', R: 'red', W: 'lace' };
const HEAD = [
  '..HHHHHHH..',
  '.HHHHHHHHH.',
  'HHHHHHHHHHH',
  'HHHSHHSHHHH',
  'HHSSHSSSSHH',
  'HHSSSSSSSHH',
  'HHSSSSSSSHH',
  'HHHSSSSSHHH',
];
const CAP = ['...PPPPPPP...', '..PPPPPPPPP..', '.PPPPPPPPPPP.', '.RRRRRRRRRRR.', 'PWPWPWPWPWPWP'];
const DRESS = ['PPRPP', 'PRRRP', 'PPRPP', 'PPPPPPP', 'RPPPPPPPR', 'PRPRPRPRP'];
const V = 'wing', E = 'bone';
/** 上端に骨、下端がぎざぎざの膜 */
const WINGS: readonly WingColumn[] = [[3, E, V, V], [4, E, V, V, V], [6, E, V, V, V, V], [8, E, V, V, V, V, V, V], [10, E, V, V, V, V, V, V], [10, E, E, V, V, V, V, V, V], [9, E, E, V, V]];
/** 開いた日傘。骨の位置が違う2枚を交互に出して、回っているように見せる */
const CANOPY = [
  ['......WWRWW......', '...WWRWWRWWRWW...', '.WWRWWWWRWWWWRWW.', 'WWRWWWWWRWWWWWRWW', 'RR.RRR.RRR.RRR.RR'],
  ['......WRWRW......', '...WRWWWWWWWRW...', '.WRWWWRWWWRWWWRW.', 'WRWWWWRWWWRWWWWRW', 'R.RRR.RRRRR.RRR.R'],
];
const FURLED = ['..W..', '.WRW.', '.WRW.', '.WRW.'];

export const remilia: CharacterPack = {
  assetId: 'fanart-remilia', version: '2.0.0',
  name: { ja: 'レミリア・スカーレット', en: 'Remilia Scarlet' },
  concept: { ja: '紅い館の主', en: 'Mistress of the scarlet manor' },
  structure: { ja: '人型・羽ばたく大きな翼・帽子・日傘', en: 'Biped, large flapping wings, cap, parasol' },
  palette: {
    materials: {
      skin: SKIN, hair: tones('#a4b2e4'), pink: tones('#f6bccb'), red: tones('#d42c3c'), wing: tones('#74508a', 0.18), bone: small('#4c3058'),
      lace: small('#f8eef2'), wood: small('#98604c'), eye: small('#c0202c'),
      fx: ['#a01f36', '#d8343f', '#f2685a', '#ffd8d0'],
    },
    colors: { line: '#3c2444', white: '#ffffff', mouth: '#b02c38', blush: '#f8aeb0', fxA: '#fff0e8', fxB: '#ff9a90', fxC: '#d8343f' },
  },
  directions: DIRECTIONS,
  clips: lowered({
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
  }),
  customNames: { 'custom:parasol': { ja: '日傘をさす', en: 'Open the parasol' } },
  proportions: PROPORTIONS,
  contacts,
  build(ctx) {
    const { pose } = ctx, held = pose.extra > 0.05;
    const k = body(ctx, held), { hx, hy } = k, open = pose.extra > 0.6;
    const roof = headTop(k) - (open ? 4 : 0) * B, pole = k.handF.x, spin = Math.abs(Math.round(pose.charge)) % 2;
    return [
      wings(k, WINGS),
      ...(held ? [layer('canopy', open ? Z.head + 5 : Z.headBack - 5, (p) => grid(p, open ? CANOPY[spin]! : FURLED, L, open ? hx + 6 : pole, roof))] : []),
      layer('back-hair', Z.headBack + 1, (p) => {
        for (const x of [-14, -10, 10, 14]) strand(p, { x: hx + x, y: hy + 14 }, ['hair', 'hair'], k.hair);
      }),
      ...legs(k, 'red', 'lace'),
      dress(k, DRESS, L),
      ...head(k, HEAD, L),
      mobCap(k, CAP, L),
      layer('cap-bow', Z.head + 4, (p) => grid(p, ['RR.RR', 'RRRRR', 'RR.RR'], L, hx - 16, headTop(k) + 2)),
      ...(held ? [layer('pole', Z.limbNear - 3, (p) => { for (let y = k.handF.y + B; y > headTop(k) + (open ? 8 : 2); y -= B) cube(p, { x: pole, y }, 'wood'); })] : []),
      ...arms(k, ['pink', 'skin', 'skin']),
    ];
  },
};
