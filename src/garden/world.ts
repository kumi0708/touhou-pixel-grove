import type { Point } from '../engine/types.ts';
import { MAPS, type MapSpec, type Plot, type PropKind, type Water } from './maps.ts';

/** 箱庭の広さと、場所・通れない所・道順。描画には依存しない。 */
export const WIDTH = 1200, HEIGHT = 624, TILE = 24;
const COLS = WIDTH / TILE, ROWS = HEIGHT / TILE;

export type Text = readonly [ja: string, en: string];
export type Need = 'food' | 'rest' | 'social' | 'fun';
export type PlaceId = 'sleep' | 'tea' | 'cook' | 'field' | 'pray' | 'sweep' | 'read' | 'mushroom' | 'fish' | 'water' | 'flower' | 'play' | 'stars' | 'bath' | 'train' | 'music' | 'mochi' | 'craft';
export type ActId = PlaceId | 'stroll' | 'visit' | 'rest';
export type Topic = 'meet' | 'food' | 'tea' | 'flower' | 'book' | 'fish' | 'shrine' | 'night' | 'rumor';
export type Spot = Point & { facing: 'east' | 'west' };
type Doing = {
  gives: Partial<Record<Need, number>>;
  topic: Topic;
  /** にぎわう時間帯（始まり, 終わり）。夜をまたぐときは終わりに24を足す */
  hours: readonly [number, number];
  /** 時間外は使わない */
  strict?: boolean;
};
export type Place = Doing & { id: PlaceId; spots: Spot[] };

export const DOINGS: Record<PlaceId, Doing> = {
  sleep: { gives: { rest: 1 }, topic: 'night', hours: [20, 30] },
  tea: { gives: { food: 0.5, rest: 0.2 }, topic: 'tea', hours: [9, 17] },
  cook: { gives: { food: 0.9 }, topic: 'food', hours: [17, 25] },
  field: { gives: { fun: 0.4, food: 0.3 }, topic: 'rumor', hours: [6, 16] },
  pray: { gives: { fun: 0.4 }, topic: 'shrine', hours: [6, 18] },
  sweep: { gives: { fun: 0.4 }, topic: 'meet', hours: [6, 12] },
  read: { gives: { fun: 0.7 }, topic: 'book', hours: [10, 20] },
  mushroom: { gives: { fun: 0.5, food: 0.3 }, topic: 'food', hours: [8, 17] },
  fish: { gives: { fun: 0.6, food: 0.2 }, topic: 'fish', hours: [5, 18] },
  water: { gives: { rest: 0.4, fun: 0.3 }, topic: 'rumor', hours: [11, 18] },
  flower: { gives: { fun: 0.6 }, topic: 'flower', hours: [9, 22] },
  play: { gives: { fun: 0.9 }, topic: 'rumor', hours: [9, 18] },
  stars: { gives: { fun: 0.8, rest: 0.1 }, topic: 'night', hours: [19, 28], strict: true },
  bath: { gives: { rest: 0.6, fun: 0.4 }, topic: 'rumor', hours: [16, 26] },
  train: { gives: { fun: 0.6 }, topic: 'meet', hours: [6, 18] },
  music: { gives: { fun: 0.7 }, topic: 'rumor', hours: [13, 24] },
  mochi: { gives: { food: 0.7, fun: 0.4 }, topic: 'food', hours: [9, 22] },
  craft: { gives: { fun: 0.7 }, topic: 'rumor', hours: [9, 20] },
};

/** 物の足もとで通れない範囲（中心からのずれ, 幅, 奥行き）。奥の建物と木は、後ろへ回り込めない */
const BACK = 999;
const FEET: Partial<Record<PropKind, readonly (readonly [dx: number, w: number, depth: number])[]>> = {
  torii: [[-52, 16, 26], [52, 16, 26]], ironGate: [[-72, 48, 72], [72, 48, 72]], teahouse: [[0, 96, 38]], whiteTable: [[0, 96, 38]], purpleTable: [[0, 96, 38]], mushrooms: [[0, 54, 40]], fire: [[0, 64, 36]], fountain: [[0, 118, 54]],
  sakura: [[0, 60, 66]], saigyou: [[0, 60, 66]], maple: [[0, 60, 66]], ginkgo: [[0, 60, 66]], greenTree: [[0, 60, 66]], peach: [[0, 60, 66]], darkPine: [[0, 60, 66]], deadTree: [[0, 40, 40]], bamboo: [[0, 70, 48]], crystal: [[0, 60, 40]], hut: [[0, 140, 90]],
  mortar: [[0, 44, 28]], workbench: [[0, 70, 36]], barrels: [[0, 72, 34]], drums: [[0, 72, 36]], bell: [[0, 96, 40]], boat: [[0, 90, 24]], rock: [[0, 72, 36]], cloud: [[0, 90, 34]], stones: [[0, 40, 22]], sunflower: [[0, 40, 26]], statue: [[0, 40, 24]], vending: [[0, 40, 30]],
};
const SLIM: readonly PropKind[] = ['lantern', 'gasLamp', 'paperLamp', 'streetLamp', 'ghostFire', 'grave', 'pillar', 'doorRed', 'doorBlue', 'doorGreen', 'doorGold', 'doorViolet'];
type Block = readonly [x: number, y: number, w: number, h: number];
function blocksOf(kind: PropKind, x: number, y: number): Block[] {
  if (SLIM.includes(kind)) return [];
  const back = y <= 220, wide = kind === 'mansion' || kind === 'chireiden' || kind === 'makai' || kind === 'dreamhouse' || kind === 'pyramid' || kind === 'campus' ? 290 : 224;
  return (FEET[kind] ?? [[0, wide === 224 && kind !== 'shrine' && kind !== 'moriya' && kind !== 'hall' ? 190 : wide, BACK] as const]).map(([dx, w, depth]) => { const d = back ? BACK : depth; return [x + dx - w / 2, y - d + 3, w, d]; });
}

export type World = {
  id: string; name: Text; spec: MapSpec;
  props: readonly { kind: PropKind; x: number; y: number }[];
  water: Water | null; plot: Plot | null; mat: MapSpec['mat'] | null;
  places: readonly Place[];
  /** 散歩の行き先になる、通れるます目の中心 */
  points: readonly Point[];
  walkable: (x: number, y: number) => boolean;
  findPath: (from: Point, to: Point) => Point[] | null;
};

const centre = (i: number): Point => ({ x: (i % COLS) * TILE + TILE / 2, y: Math.floor(i / COLS) * TILE + TILE / 2 });

export function createWorld(spec: MapSpec): World {
  const m = (x: number) => (spec.mirror ? WIDTH - x : x);
  const turn = (s: Spot): Spot => (spec.mirror ? { x: WIDTH - s.x, y: s.y, facing: s.facing === 'east' ? 'west' : 'east' } : { ...s });
  const props = spec.props.map(([kind, x, y]) => ({ kind, x: m(x), y }));
  const water = spec.water ? { ...spec.water, x: m(spec.water.x) } : null;
  const blocks = props.flatMap((p) => blocksOf(p.kind, p.x, p.y));
  const walkable = (x: number, y: number): boolean => {
    if (x < 30 || x > WIDTH - 30 || y < 170 || y > 576) return false;
    if (water && ((x - water.x) / (water.rx + 10)) ** 2 + ((y - water.y) / (water.ry + 6)) ** 2 < 1) return false;
    return !blocks.some(([bx, by, w, h]) => x >= bx && x < bx + w && y >= by && y < by + h);
  };
  const open = Array.from({ length: COLS * ROWS }, (_, i) => { const c = centre(i); return walkable(c.x, c.y); });
  const bed = turn({ x: spec.bed[0], y: spec.bed[1], facing: 'east' });
  return {
    id: spec.id, name: spec.name, spec, props, water, walkable, mat: spec.mat ? [m(spec.mat[0]), spec.mat[1], spec.mat[2]] : null,
    plot: spec.plot ? { ...spec.plot, x: spec.mirror ? WIDTH - spec.plot.x - spec.plot.w : spec.plot.x } : null,
    places: [{ id: 'sleep', ...DOINGS.sleep, spots: Array.from({ length: 12 }, () => ({ ...bed })) }, ...spec.places.map(([id, spots]): Place => ({ id, ...DOINGS[id], spots: spots.map(turn) }))],
    points: open.flatMap((free, i) => (free ? [centre(i)] : [])),
    findPath: (from, to) => findPath(open, from, to),
  };
}
const worlds = new Map<string, World>();
/** 地図は一度だけ組み立てる。知らないIDなら共通の庭 */
export function worldOf(id: string): World {
  const spec = MAPS.find((x) => x.id === id) ?? MAPS[0]!;
  let world = worlds.get(spec.id);
  if (!world) worlds.set(spec.id, world = createWorld(spec));
  return world;
}

function tileOf(open: readonly boolean[], p: Point): number {
  const col = Math.floor(p.x / TILE), row = Math.floor(p.y / TILE), here = row * COLS + col;
  if (open[here]) return here;
  // 場所のすぐ前など、ます目の中心がふさがっている所では、いちばん近い通れるます目を使う
  let best = -1, far = Infinity;
  for (let v = -2; v <= 2; v++) for (let u = -2; u <= 2; u++) {
    const c = col + u, r = row + v, i = r * COLS + c;
    if (c < 0 || c >= COLS || r < 0 || r >= ROWS || !open[i]) continue;
    const q = centre(i), d = (q.x - p.x) ** 2 + (q.y - p.y) ** 2;
    if (d < far) { far = d; best = i; }
  }
  return best;
}

const STEPS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]] as const;

/** 通れない所を避けた道順。行けないときは null。 */
function findPath(open: readonly boolean[], from: Point, to: Point): Point[] | null {
  const start = tileOf(open, from), goal = tileOf(open, to);
  if (start < 0 || goal < 0) return null;
  const cost = new Map([[start, 0]]), came = new Map<number, number>(), done = new Set<number>();
  const g = centre(goal), guess = (i: number) => { const c = centre(i); return Math.hypot(c.x - g.x, c.y - g.y); };
  const queue = new Map([[start, guess(start)]]);
  while (queue.size) {
    let at = -1, least = Infinity;
    for (const [i, f] of queue) if (f < least) { least = f; at = i; }
    queue.delete(at);
    if (at === goal) {
      const path = [{ x: to.x, y: to.y }];
      for (let i = came.get(at); i !== undefined && i !== start; i = came.get(i)) path.unshift(centre(i));
      return path;
    }
    done.add(at);
    const col = at % COLS;
    for (const [dx, dy] of STEPS) {
      const next = at + dx + dy * COLS;
      if (col + dx < 0 || col + dx >= COLS || !open[next] || done.has(next)) continue;
      // 角をすり抜けない
      if (dx && dy && (!open[at + dx] || !open[at + dy * COLS])) continue;
      const c = cost.get(at)! + TILE * (dx && dy ? Math.SQRT2 : 1);
      if (c >= (cost.get(next) ?? Infinity)) continue;
      cost.set(next, c);
      came.set(next, at);
      queue.set(next, c + guess(next));
    }
  }
  return null;
}
