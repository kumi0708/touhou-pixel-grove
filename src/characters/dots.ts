import { Z } from '../engine/layer.ts';
import type { Clip } from '../engine/motion.ts';
import type { CharacterPack } from '../engine/pack.ts';
import { family } from './touhou/fine.ts';

/**
 * 24×24ドットの絵を、1ドット＝3px角の立方体として表示するパック。作者の原画と、このプロジェクトで描いた絵（drawn）に使う。
 * 形とコマは原画のままで、立方体の陰影だけをここで付ける。データは tools/import-dots.mjs が作る。
 */
export type DotSource = {
  assetId: string;
  name: string;
  /** このプロジェクトで描いたもの。省略時は作者の原画 */
  drawn?: boolean;
  /** 文字コード a から順に割り当てた色 */
  colors: readonly string[];
  /** 姿ごとの3コマ（立ち・手を振る・ほほえむ）。`個数+文字` の連長で、`.` は空き */
  looks: readonly (readonly string[])[];
};

const SIZE = 24, G = 3, FIRST = 97;
const LEFT = 48 - (SIZE * G) / 2, FLOOR = 80;
type Cell = { x: number; y: number; ch: string };

function decode(runs: string, id: string): Cell[] {
  const cells: Cell[] = [];
  let at = 0;
  for (const [, n, ch] of runs.matchAll(/(\d+)([^\d])/gu)) {
    for (let i = 0; i < Number(n); i++, at++) if (ch !== '.') cells.push({ x: at % SIZE, y: Math.floor(at / SIZE), ch: ch! });
  }
  if (at !== SIZE * SIZE) throw new Error(`${id}: コマの画素数が不正です`);
  return cells;
}

const hold = (...parts: readonly (readonly [frame: number, count: number])[]): number[] => parts.flatMap(([f, n]) => Array<number>(n).fill(f));
const IDLE = hold([0, 16], [2, 8]), WAVE = hold([0, 2], [1, 4], [0, 3], [1, 4], [0, 3], [2, 6], [0, 2]), LOOK = hold([0, 8], [1, 6], [0, 4], [2, 6]);

export function dotPack(src: DotSource): CharacterPack {
  const looks = src.looks.map((frames) => frames.map((f) => decode(f, src.assetId)));
  const plan: Record<string, { look: number; order: number[]; loop: boolean }> = { idle: { look: 0, order: IDLE, loop: true }, 'custom:wave': { look: 0, order: WAVE, loop: false } };
  looks.slice(1).forEach((_, i) => { plan[`custom:look${i + 2}`] = { look: i + 1, order: LOOK, loop: true }; });
  const clips = Object.fromEntries(Object.entries(plan).map(([id, { order, loop }]): [string, Clip] => [id, { id, frames: order.length, loop, tracks: {}, note: src.drawn ? { ja: 'このプロジェクトで描いた3コマ', en: 'Three frames drawn for this project' } : { ja: '作者の原画3コマ', en: 'Three frames by the artist' } }]));
  // 足もとは、最初の姿の立ちコマで決める。コマごとに合わせると、動きが上下にぶれる
  const bottom = looks.map((frames) => Math.max(...frames[0]!.map((c) => c.y)));
  const name = { ja: src.name, en: src.name };
  return {
    assetId: src.assetId, version: '1.0.0', name,
    concept: src.drawn ? { ja: '外見の資料をもとに描いたドット絵', en: 'Pixel art drawn from written descriptions' } : { ja: '作者の原画をもとにしたドット絵', en: 'Pixel art based on the artist’s originals' },
    structure: { ja: `24×24ドットの${src.drawn ? '絵' : '原画'}・3コマ`, en: '24×24 dots, three frames' },
    palette: { materials: Object.assign({}, ...src.colors.map((hex, i) => family(String.fromCharCode(FIRST + i), hex))) as Record<string, string[]> },
    directions: { east: 'native', west: 'mirror', front: 'unsupported', back: 'unsupported' },
    clips,
    customNames: Object.fromEntries(Object.keys(clips).filter((id) => id !== 'idle').map((id) => [id, id === 'custom:wave' ? { ja: '手を振る', en: 'Wave' } : { ja: `別の姿${looks.length > 2 ? Number(id.slice(11)) - 1 : ''}`, en: `Alternate look${looks.length > 2 ? ` ${Number(id.slice(11)) - 1}` : ''}` }])),
    build: ({ clip, frame }) => {
      const { look, order } = plan[clip.id]!, cells = looks[look]![order[frame]!]!;
      const has = new Set(cells.map((c) => c.y * SIZE + c.x)), top = FLOOR - (bottom[look]! + 1) * G;
      return [{
        name: 'dots', z: Z.torso, kind: 'body', outline: false,
        draw: (p) => {
          const s = p.mirrored ? 1 : -1;
          for (const { x, y, ch } of cells) {
            // 面の左上の粒を明るく、右下の粒を暗くする。左を向いても光は左上から当たる
            const open = (u: number, v: number) => x + u < 0 || x + u >= SIZE || !has.has((y + v) * SIZE + x + u);
            const tone = open(0, -1) || open(s, 0) ? 'L' : open(0, 1) || open(-s, 0) ? 'D' : '';
            p.block(LEFT + x * G, top + y * G, G, ch + tone);
          }
        },
      }];
    },
  };
}
