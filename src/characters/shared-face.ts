import type { LayerPainter, PixelPart } from '../engine/layer.ts';
import type { Face } from '../engine/motion.ts';

/** 独自デザイン用に描いた共通の表情部品。K=線 W=白 E=瞳 e=瞳の明部 */
const legend = { K: 'line', W: 'white', E: 'iris.m', e: 'iris.l', R: 'mouth', T: 'mouthL', B: 'blush' } as const;
const eye = (rows: string[], ax = 0): PixelPart => ({ rows, legend, anchor: { x: ax, y: 0 } });

type EyeSet = { near: PixelPart; far: PixelPart };

const OPEN: EyeSet = {
  near: eye(['.KKK.', 'KKKKK', 'KWWEK', 'KWEEK', '.EEe.', '.Eee.']),
  far: eye(['KKK.', 'KKKK', 'WWEK', 'WEEK', 'EEe.', 'Eee.']),
};

const EYES: Record<Face, EyeSet> = {
  neutral: OPEN,
  talk: OPEN,
  blink: {
    near: eye(['.....', '.....', '.....', 'K...K', '.KKK.', '.....']),
    far: eye(['....', '....', '....', 'K..K', '.KK.', '....']),
  },
  happy: {
    near: eye(['.....', '.KKK.', 'KK.KK', 'K...K', '.....', '.....']),
    far: eye(['....', '.KK.', 'KKKK', 'K..K', '....', '....']),
  },
  hurt: {
    near: eye(['.....', 'KK...', '.KKK.', '..KKK', '.KK..', 'KK...']),
    far: eye(['....', '..KK', '.KK.', 'KK..', '.KK.', '..KK']),
  },
  focus: {
    near: eye(['KK...', '.KKKK', 'KKKKK', 'KWEEK', '.EEe.', '.....']),
    far: eye(['..KK', 'KKK.', 'KKKK', 'WEEK', 'EEe.', '....']),
  },
  surprise: {
    near: eye(['KKKKK', 'KWWWK', 'KWEEK', 'KWEEK', 'KWWWK', '.KKK.']),
    far: eye(['KKKK', 'KWWK', 'WEEK', 'WEEK', 'WWWK', '.KK.']),
  },
};

const MOUTHS: Record<Face, PixelPart> = {
  neutral: eye(['K..', '.K.']),
  blink: eye(['K..', '.K.']),
  happy: eye(['KKKK', 'RTTK', '.RR.']),
  talk: eye(['KKK', 'RRR', '.T.']),
  hurt: eye(['.KK.', 'K..K']),
  focus: eye(['KKK']),
  surprise: eye(['.K.', 'KRK', '.K.']),
};

/** 頭中心からの相対位置で、右斜め前を向いた顔を描く。 */
export function drawFace(p: LayerPainter, face: Face, hx: number, hy: number, options: { blush?: boolean } = {}): void {
  const set = EYES[face];
  p.part(set.near, hx - 1, hy + 1);
  p.part(set.far, hx + 8, hy + 1);
  p.part(MOUTHS[face], hx + 5, hy + 8);
  if (options.blush !== false) {
    p.px(hx - 2, hy + 8, 'blush'); p.px(hx - 1, hy + 8, 'blush');
    p.px(hx + 10, hy + 8, 'blush');
  }
}
