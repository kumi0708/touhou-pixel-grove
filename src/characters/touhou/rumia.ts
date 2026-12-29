import { BIPED_CLIPS } from '../../engine/clips/biped.ts';
import { derive } from '../../engine/clips/derive.ts';
import { Z } from '../../engine/layer.ts';
import type { CharacterPack } from '../../engine/pack.ts';
import { arms, body, contacts, DIRECTIONS, dress, FLY_FEET, grid, head, headTop, layer, legs, lowered, PROPORTIONS, SKIN, small, strand, tones } from './kit.ts';

/** ルーミア（二次創作）: 短い髪の赤いリボン、白い袖、黒い服。 */

const L = { H: 'hair', S: 'skin', K: 'black', W: 'cloth', R: 'red' };
const HEAD = [
  '..HHHHHHH..',
  '.HHHHHHHHH.',
  'HHHHHHHHHHH',
  'HHHHSHHHSHH',
  'HHSSSHSSSHH',
  'HHSSSSSSSHH',
  'HHSSSSSSSHH',
  'HHHSSSSSHHH',
];
const DRESS = ['WWRWW', 'KKRKK', 'KKRKK', 'KKKKKKK', 'KKKKKKKKK', 'KWKWKWKWK'];

export const rumia: CharacterPack = {
  assetId: 'fanart-rumia', version: '2.0.0',
  name: { ja: 'ルーミア', en: 'Rumia' },
  concept: { ja: '宵闇の妖怪', en: 'The youkai of dusk' },
  structure: { ja: '人型・短い髪・広げた両腕', en: 'Biped, short hair, outstretched arms' },
  palette: {
    materials: {
      skin: SKIN, hair: tones('#f8cf52'), black: tones('#454056', 0.18), cloth: tones('#ecebf2'), red: tones('#dc2f38'), eye: small('#b8242c'),
      fx: ['#24202f', '#4a3a66', '#7a5ca0', '#c8a8e8'],
    },
    colors: { line: '#3a2226', white: '#ffffff', mouth: '#b02c38', blush: '#f6b49c', fxA: '#e8d4ff', fxB: '#a87ed0', fxC: '#5a4080' },
  },
  directions: DIRECTIONS,
  clips: lowered({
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
  }),
  customNames: { 'custom:balance': { ja: '両手を広げてふらふら', en: 'Wobbly balance' } },
  proportions: PROPORTIONS,
  contacts,
  build(ctx) {
    const k = body(ctx), { hx, hy } = k, lag = k.hair[0]!;
    return [
      layer('back-hair', Z.headBack + 1, (p) => {
        for (const x of [-14, -10, 10, 14]) strand(p, { x: hx + x, y: hy + 14 }, ['hair', 'hair'], k.hair);
      }),
      ...legs(k, 'red', 'cloth'),
      dress(k, DRESS, L),
      ...head(k, HEAD, L),
      layer('ribbon', Z.head + 3, (p) => grid(p, ['RR.RR', 'RRRRR', 'RR.RR'], L, hx - 14 + lag.x * 0.8, headTop(k) - 2 + lag.y * 0.8)),
      ...arms(k, ['cloth', 'cloth', 'skin']),
    ];
  },
};
