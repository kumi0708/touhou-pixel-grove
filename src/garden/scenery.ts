import { hashString } from '../engine/prng.ts';
import type { Air, GroundId, Plot, PropKind, WaterId } from './maps.ts';
import { HEIGHT, WIDTH, type World } from './world.ts';

/**
 * 箱庭の景色。人物と同じ3px角の粒を並べて描く。画像ファイルは使わない。
 * ここではRGBAの画素だけを作り、canvasには触れない。
 */
const G = 3;
export type Picture = { width: number; height: number; rgba: Uint8ClampedArray<ArrayBuffer> };
export type Prop = { kind: PropKind; picture: Picture; x: number; y: number };

const rgbOf = new Map<string, readonly [number, number, number]>();
function rgb(hex: string): readonly [number, number, number] {
  let c = rgbOf.get(hex);
  if (!c) rgbOf.set(hex, c = [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16)) as unknown as [number, number, number]);
  return c;
}

class Cells {
  readonly w: number;
  readonly h: number;
  readonly data: (string | undefined)[];
  constructor(w: number, h: number) { this.w = w; this.h = h; this.data = Array<string | undefined>(w * h); }
  at(x: number, y: number) { return x < 0 || y < 0 || x >= this.w || y >= this.h ? undefined : this.data[y * this.w + x]; }
  set(x: number, y: number, c: string | undefined) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.data[y * this.w + x] = c; }
  rect(x: number, y: number, w: number, h: number, c: string) { for (let v = 0; v < h; v++) for (let u = 0; u < w; u++) this.set(x + u, y + v, c); return this; }
  oval(cx: number, cy: number, rx: number, ry: number, c: string | ((u: number, v: number) => string | undefined)) {
    for (let v = -Math.ceil(ry); v <= ry; v++) for (let u = -Math.ceil(rx); u <= rx; u++) {
      if ((u / rx) ** 2 + (v / ry) ** 2 <= 1) { const k = typeof c === 'string' ? c : c(u, v); if (k) this.set(cx + u, cy + v, k); }
    }
    return this;
  }
  rows(x: number, y: number, art: readonly string[], legend: Record<string, string>) {
    art.forEach((row, v) => { for (let u = 0; u < row.length; u++) if (legend[row[u]!]) this.set(x + u, y + v, legend[row[u]!]!); });
    return this;
  }
  /** soft は地面用。粒の凹凸を弱めて、人物より目立たせない */
  picture(soft = false): Picture {
    const width = this.w * G, height = this.h * G, rgba = new Uint8ClampedArray(width * height * 4);
    const lit = soft ? 0.05 : 0.2, dark = soft ? 0.965 : 0.84;
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      const c = this.data[y * this.w + x];
      if (!c) continue;
      const [r, g, b] = rgb(c);
      const edge = soft ? 0 : !this.at(x, y - 1) || !this.at(x - 1, y) ? 1 : !this.at(x, y + 1) || !this.at(x + 1, y) ? -1 : 0;
      for (let v = 0; v < G; v++) for (let u = 0; u < G; u++) {
        const corner = u === 0 && v === 0, low = u === 2 || v === 2, high = u === 0 || v === 0;
        const up = (corner ? lit * 2 : high && !low ? lit : 0) + (edge > 0 ? lit : 0), k = (low && !high ? dark : 1) * (edge < 0 ? dark : 1);
        const at = ((y * G + v) * width + x * G + u) * 4;
        [r, g, b].forEach((ch, i) => { rgba[at + i] = (ch + (255 - ch) * up) * k; });
        rgba[at + 3] = 255;
      }
    }
    return { width, height, rgba };
  }
}

const noise = (x: number, y: number, salt: string) => (hashString(`${salt}${x},${y}`) % 1000) / 1000;
/** なめらかな模様 */
function cloud(x: number, y: number, size: number, salt: string): number {
  const gx = Math.floor(x / size), gy = Math.floor(y / size), fx = x / size - gx, fy = y / size - gy;
  const n = (i: number, j: number) => noise(gx + i, gy + j, salt);
  return (n(0, 0) * (1 - fx) + n(1, 0) * fx) * (1 - fy) + (n(0, 1) * (1 - fx) + n(1, 1) * fx) * fy;
}

type Tri = readonly [string, string, string];
/** 地面の色: 芝などの3色、道とそのふち、台の断面3色、草の色、花の色 */
const GROUNDS: Record<GroundId, { base: Tri; road: readonly [string, string]; side: Tri; tuft: string; flowers: readonly string[]; dense?: number }> = {
  grass: { base: ['#6fa35c', '#79ad62', '#84b86a'], road: ['#d8c294', '#c2ab7c'], side: ['#9a7450', '#7c5b40', '#5f4633'], tuft: '#5c914e', flowers: ['#ffffff', '#ffb6cc', '#ffe27a', '#b9a4f4'] },
  forest: { base: ['#4c7a58', '#558562', '#5f906a'], road: ['#a8926c', '#8f7a58'], side: ['#7c6048', '#5f4a3a', '#48382e'], tuft: '#3c6a4a', flowers: ['#c8a0f0', '#8ce0d0', '#f0b0d8', '#f0e08c'], dense: 420 },
  autumn: { base: ['#94a052', '#a3aa5a', '#b0b264'], road: ['#d8b888', '#c09e70'], side: ['#9a7050', '#7c563e', '#5f4232'], tuft: '#7c8a44', flowers: ['#e8743c', '#e8b040', '#d8503c', '#f0d070'], dense: 420 },
  cavern: { base: ['#74667c', '#7e7086', '#887a90'], road: ['#a8929c', '#8e7a86'], side: ['#5f5268', '#4c4254', '#3a3242'], tuft: '#645870', flowers: ['#b08ad8', '#d87a9c', '#8a9ae0', '#b08ad8'], dense: 150 },
  hell: { base: ['#94605a', '#a06a60', '#ac7468'], road: ['#c89c84', '#ae846e'], side: ['#7c4a48', '#603a3a', '#482c30'], tuft: '#7c4c4a', flowers: ['#e8404c', '#f06858', '#e8404c', '#ffc0a0'], dense: 240 },
  lunar: { base: ['#b4bacc', '#bec4d4', '#c8cddc'], road: ['#eceef6', '#d4d8e6'], side: ['#8f97ae', '#727a94', '#575e78'], tuft: '#a2a9be', flowers: ['#ffffff', '#ffe9a0', '#d0e4ff', '#ffffff'], dense: 120 },
  cloud: { base: ['#d4e4f2', '#e0ecf6', '#ecf4fa'], road: ['#f8f2e0', '#e4dcc4'], side: ['#b4cce4', '#9ab4d4', '#849fc4'], tuft: '#c0d6ea', flowers: ['#ffffff', '#ffd0de', '#fff0b0', '#ffffff'], dense: 160 },
  asphalt: { base: ['#86a878', '#90b080', '#9ab88a'], road: ['#8c92a0', '#747a8a'], side: ['#8a7a68', '#6c6054', '#524a42'], tuft: '#749668', flowers: ['#ffffff', '#ffe27a', '#ffffff', '#ffb6cc'], dense: 160 },
  violet: { base: ['#6c5c98', '#7666a2', '#8070ac'], road: ['#b8a4d8', '#9c88c0'], side: ['#57487e', '#443866', '#342a50'], tuft: '#5c4c88', flowers: ['#ff9cd0', '#8ce8f0', '#ffe27a', '#c8b0ff'] },
  garden: { base: ['#5f9a64', '#68a46c', '#72ae74'], road: ['#e0d4bc', '#c8baa0'], side: ['#94704f', '#765840', '#5a4434'], tuft: '#4f8a56', flowers: ['#ffffff', '#ff9cb4', '#ffffff', '#f0c8e0'], dense: 180 },
  bamboo: { base: ['#749c5a', '#7ea662', '#88b06a'], road: ['#ccc090', '#b4a878'], side: ['#8c7450', '#6e5a40', '#544532'], tuft: '#628a4c', flowers: ['#ffffff', '#d8e8a0', '#ffffff', '#c8b0ec'], dense: 380 },
  ruins: { base: ['#6a9c78', '#74a680', '#7eb08a'], road: ['#d0c8b0', '#b6ad94'], side: ['#8a8070', '#6c6458', '#524c44'], tuft: '#588a68', flowers: ['#8ce8d8', '#ffe27a', '#f0a0c8', '#a0c0ff'], dense: 360 },
};
const WATERS: Record<WaterId, { rim: readonly [string, string]; deep: Tri }> = {
  pond: { rim: ['#a9aeb8', '#8f95a3'], deep: ['#7cc4dc', '#5aaed2', '#4699c4'] }, mist: { rim: ['#a4b4a8', '#8a9c94'], deep: ['#a8d8e4', '#84c0d8', '#66a8cc'] },
  blood: { rim: ['#7c5a5c', '#604648'], deep: ['#d8505a', '#b83c4c', '#982e42'] }, spring: { rim: ['#8a8494', '#6e6878'], deep: ['#bcecd8', '#9cdcc8', '#7cc8b8'] },
  silver: { rim: ['#ffffff', '#d4dcec'], deep: ['#d8ecfa', '#b8d8f2', '#98c2e8'] }, river: { rim: ['#b4a48c', '#988a76'], deep: ['#84c4d4', '#60a8c4', '#4a90b4'] },
  magic: { rim: ['#5c4c80', '#463a66'], deep: ['#e0a0f0', '#b87ce0', '#9460cc'] },
};
/** 道の折れ線。単位は粒 */
const ROADS: Record<World['spec']['road'], { lines: readonly (readonly (readonly [number, number])[])[]; plaza: readonly [x: number, y: number, rx: number, ry: number] | null }> = {
  plaza: { lines: [[[200, 72], [200, 168]], [[64, 70], [74, 92], [120, 120], [200, 128]], [[334, 72], [318, 98], [262, 118], [200, 128]], [[200, 146], [150, 158], [100, 160]], [[200, 146], [246, 160], [268, 166]], [[110, 118], [70, 122], [34, 124]], [[262, 130], [246, 140], [200, 146]]], plaza: [200, 148, 36, 20] },
  avenue: { lines: [[[200, 72], [200, 192]], [[64, 74], [90, 100], [200, 112]], [[334, 74], [310, 100], [200, 112]], [[200, 158], [120, 154], [60, 150]], [[200, 158], [270, 150], [350, 138]]], plaza: [200, 150, 24, 12] },
  trail: { lines: [[[64, 74], [90, 96], [140, 104], [200, 96], [260, 104], [334, 78]], [[200, 74], [200, 96], [180, 126], [196, 150], [240, 166], [262, 186]], [[180, 126], [120, 136], [100, 160], [130, 184]], [[196, 150], [270, 140], [330, 130], [370, 140]]], plaza: null },
  none: { lines: [], plaza: null },
};
const CROPS: Record<Plot['kind'], { soil: readonly [string, string]; leaf: readonly string[]; fruit: readonly string[] }> = {
  crops: { soil: ['#8d6546', '#76523a'], leaf: ['#7cc05c', '#5cae5c'], fruit: ['#fbfbff', '#f08a3c', '#e8505c', '#b07ae0', '#ffd24c'] },
  roses: { soil: ['#5a8a56', '#4c7a4c'], leaf: ['#3f8a50', '#357a48'], fruit: ['#e8344c', '#ff7a94', '#e8344c', '#ffffff', '#c82840'] },
  herbs: { soil: ['#7c6a4a', '#68583e'], leaf: ['#8cc87c', '#5cae7c'], fruit: ['#d8f0b8', '#c8a0f0', '#ffffff', '#8ce0d0', '#f0e08c'] },
  sunflowers: { soil: ['#7c9a4c', '#6c8a44'], leaf: ['#4f9448', '#458640'], fruit: ['#ffce3c', '#ffce3c', '#ffb52c', '#ffce3c', '#ffb52c'] },
  lilies: { soil: ['#8c5650', '#784846'], leaf: ['#6c8a54', '#5c7a4c'], fruit: ['#f0303c', '#e02434', '#f0303c', '#ff6a5c', '#e02434'] },
  sand: { soil: ['#ece6d8', '#d4ccba'], leaf: [], fruit: [] },
  suzuran: { soil: ['#5a8a56', '#4c7a4c'], leaf: ['#4f9448', '#458640'], fruit: ['#ffffff'] },
  violets: { soil: ['#6e6078', '#5e5268'], leaf: ['#6a9a74', '#5a8a68'], fruit: ['#b08ae8', '#e88ab4', '#8a9af0', '#b08ae8', '#f0d0f0'] },
};

export function ground(world: World): Picture {
  const { spec } = world, look = GROUNDS[spec.ground], GRASS: readonly string[] = look.base, [SAND, SAND_EDGE] = look.road, id = spec.id;
  const c = new Cells(WIDTH / G, HEIGHT / G), top = 34, bottom = 196;
  const inside = (x: number, y: number) => {
    const dx = Math.max(10 - x, x - (c.w - 11), 0), dy = Math.max(top + 8 - y, y - (bottom - 8), 0);
    return x >= 2 && x < c.w - 2 && y >= top && y < bottom && dx * dx + dy * dy <= 66;
  };
  for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) {
    if (inside(x, y)) c.set(x, y, GRASS[Math.min(2, Math.floor(cloud(x, y, 18, id) * 2 + noise(x, y, 'g') * 0.9))]!);
    // 箱庭の台。地面の下に断面を見せる
    else if (y >= 150) for (let d = 1; d <= 11; d++) if (inside(x, y - d)) { c.set(x, y, d < 2 ? look.tuft : look.side[d < 6 ? 0 : d < 10 ? 1 : 2]!); break; }
  }
  const mx = (x: number) => (spec.mirror ? c.w - x : x);
  const dab = (x: number, y: number, r: number, paint: string) => c.oval(mx(x), y, r, r * 0.72, (u, v) => (inside(Math.round(mx(x) + u), Math.round(y + v)) ? paint : undefined));
  const { lines, plaza } = ROADS[spec.road];
  for (const [grow, paint] of [[1.4, SAND_EDGE], [0, SAND]] as const) {
    for (const road of lines) for (let i = 1; i < road.length; i++) {
      const [ax, ay] = road[i - 1]!, [bx, by] = road[i]!, n = Math.ceil(Math.hypot(bx - ax, by - ay) / 2);
      for (let s = 0; s <= n; s++) dab(ax + ((bx - ax) * s) / n, ay + ((by - ay) * s) / n, 7 + grow + noise(s, i, 'r') * 1.2, paint);
    }
    if (plaza) c.oval(mx(plaza[0]), plaza[1], plaza[2] + grow, plaza[3] + grow, paint);
  }
  if (spec.pave) for (let y = 74; y < (spec.road === 'avenue' ? 180 : 124); y += 5) c.rect(195 + (y % 2), y, 10, 3, '#b9bcc4').rect(195 + (y % 2), y + 2, 10, 1, '#9da1ac');
  const w = world.water;
  if (w) {
    const px = w.x / G, py = w.y / G, rx = w.rx / G, ry = w.ry / G, { rim, deep } = WATERS[w.kind];
    c.oval(px, py, rx + 2, ry + 2, (u, v) => rim[noise(Math.floor((u + 199) / 3), Math.floor((v + 99) / 2), 's') > 0.4 ? 0 : 1]);
    c.oval(px, py + 0.5, rx - 0.5, ry - 0.5, (u, v) => { const d = (u / rx) ** 2 + (v / ry) ** 2 + cloud(u + 190, v + 90, 9, 'w') * 0.35; return deep[d > 1 ? 0 : d > 0.6 ? 1 : 2]; });
    if (w.kind === 'pond' || w.kind === 'mist') {
      for (const [u, v] of [[-0.55, 0.45], [0.45, -0.4], [0.62, 0.35], [-0.35, -0.45]] as const) c.rows(px + u * rx, py + v * ry, ['.LLLL.', 'LLLLl.', '.llll.'], { L: '#6fbf6a', l: '#559c55' });
      c.rows(px + 0.47 * rx, py - 0.4 * ry - 2, ['.p.', 'pwp', '.p.'], { p: '#f29cb8', w: '#fff0f4' });
    } else for (let i = 0; i < 9; i++) c.rect(px + (noise(i, 3, 'v') * 1.4 - 0.7) * rx, py + (noise(i, 4, 'v') * 1.3 - 0.65) * ry, 4 + (i % 4), 1, deep[0]);
  }
  const plot = world.plot;
  if (plot) {
    const x0 = Math.round(plot.x / G), y0 = Math.round(plot.y / G), pw = Math.round(plot.w / G), ph = Math.round(plot.h / G), { soil, leaf, fruit } = CROPS[plot.kind];
    if (plot.kind === 'sand') {
      // 枯山水。石を囲んで砂の筋を引く
      const rocks = [[0.28, 0.45], [0.72, 0.6]].map(([u, v]) => [x0 + u! * pw, y0 + v! * ph] as const);
      for (let y = 0; y < ph; y++) for (let x = 0; x < pw; x++) { const d = Math.min(...rocks.map(([rx, ry]) => Math.hypot(x0 + x - rx, (y0 + y - ry) * 1.3))); c.set(x0 + x, y0 + y, (d < 13 ? Math.floor(d) % 3 === 0 : y % 3 === 0) ? soil[1] : soil[0]); }
      for (const [rx, ry] of rocks) c.oval(rx, ry, 4, 2.6, '#8f95a3').oval(rx - 0.6, ry - 0.8, 2.6, 1.4, '#b4b9c4');
      c.rect(x0 - 1, y0 - 1, pw + 2, 1, '#a8a090').rect(x0 - 1, y0 + ph, pw + 2, 1, '#a8a090').rect(x0 - 1, y0, 1, ph, '#a8a090').rect(x0 + pw, y0, 1, ph, '#a8a090');
    } else {
      for (let y = 0; y < ph; y++) for (let x = 0; x < pw; x++) c.set(x0 + x, y0 + y, soil[y % 8 < 5 ? 0 : 1]);
      for (let r = 0; r * 8 < ph - 4; r++) for (let x = 3; x < pw - 3; x += 6) {
        const g = leaf[r % leaf.length]!, f = fruit[(plot.kind === 'crops' ? r : r * 3 + x / 3) % fruit.length | 0]!;
        if (plot.kind === 'sunflowers') c.rows(x0 + x - 1, y0 - 3 + r * 8, ['.fff.', 'ffbff', '.fff.', '..g..', '.ggg.'], { f, b: '#7a4c2c', g });
        else if (plot.kind === 'lilies') c.rows(x0 + x - 1, y0 - 2 + r * 8, ['f.f.f', '.fff.', '..g..', '..g..'], { f, g });
        else c.rows(x0 + x, y0 - 1 + r * 8, plot.kind === 'roses' ? ['.f.', 'gfg', 'ggg'] : ['g.g', 'ggg', '.f.'], { g, f });
      }
    }
  }
  if (world.mat) {
    const [px, py, color] = world.mat, x = Math.round(px / G), y = Math.round(py / G), [r, g, b] = rgb(color);
    const shade = (k: number) => `#${[r, g, b].map((v) => Math.min(255, Math.round(v * k)).toString(16).padStart(2, '0')).join('')}`;
    c.oval(x, y, 36, 8, (u, v) => (noise(u + 50, v + 50, 'p') > 0.86 ? '#ffd0de' : undefined));
    c.rect(x - 23, y - 4, 46, 9, color).rect(x - 23, y - 4, 46, 1, shade(1.3)).rect(x - 23, y + 4, 46, 1, shade(0.75));
  }
  // 草むらと小さな花
  for (let i = 0; i < (look.dense ?? 260); i++) {
    const x = Math.floor(noise(i, 1, id) * c.w), y = 52 + Math.floor(noise(i, 2, id) * 142);
    if (!GRASS.includes(c.at(x, y) ?? '') || !GRASS.includes(c.at(x + 2, y + 2) ?? '')) continue;
    if (i % 4 === 0) c.rows(x, y, ['.f.', 'fyf', '.f.'], { f: look.flowers[(i / 4) % 4]!, y: '#f0b54a' });
    else c.rows(x, y, ['g.g', 'g.g'], { g: look.tuft });
  }
  return c.picture(true);
}

function roof(c: Cells, x0: number, y0: number, w: number, h: number, inset: number, [tile, dark, ridge]: Tri): void {
  for (let i = 0; i < h; i++) {
    const cut = Math.round(inset * (1 - i / (h - 1)) ** 1.5);
    for (let x = cut; x < w - cut; x++) c.set(x0 + x, y0 + i, i < 2 ? ridge : i === h - 1 || (x + (Math.floor(i / 3) % 2) * 2) % 4 === 0 || i % 3 === 0 ? dark : tile);
  }
}
const RED_ROOF: Tri = ['#c0603c', '#a34c30', '#8a3e28'], SLATE: Tri = ['#5f7488', '#4c5e70', '#3c4a5a'], TEAL: Tri = ['#5c8a7a', '#487062', '#38584e'], THATCH: Tri = ['#c8a468', '#b08c54', '#8f6e40'];
const BLACK_ROOF: Tri = ['#5a5668', '#484456', '#383444'], PURPLE: Tri = ['#8068a8', '#68548c', '#503f70'], GOLDEN: Tri = ['#e0b44c', '#c89838', '#a47a28'], CRIMSON: Tri = ['#a83444', '#8c2a3a', '#6c202e'], JADE: Tri = ['#4c9a84', '#3c806e', '#2e6456'], BLUE: Tri = ['#5478b0', '#446498', '#34507c'];

/** 和風の家 */
function house(tile: Tri, wall = '#f0e6d2', post = '#7a5438'): Cells {
  const c = new Cells(62, 58);
  c.rect(5, 22, 52, 34, wall).rect(4, 55, 54, 3, '#8f95a3');
  for (const x of [5, 20, 39, 54]) c.rect(x, 22, 3, 33, post);
  c.rect(5, 38, 52, 2, post).rect(23, 34, 16, 21, '#a8764a').rect(24, 35, 14, 20, '#c89460').rect(31, 35, 1, 20, '#8a5e3c').rect(28, 45, 2, 2, '#5c3e2a').rect(33, 45, 2, 2, '#5c3e2a');
  for (const x of [9, 43]) { c.rect(x, 27, 10, 9, post).rect(x + 1, 28, 8, 7, '#bfe0ec').rect(x + 4, 28, 1, 7, post).rect(x + 1, 31, 8, 1, post); }
  roof(c, 0, 0, 62, 24, 12, tile);
  return c;
}
function hut(): Cells {
  const c = new Cells(46, 46);
  c.rect(5, 18, 36, 27, '#a87c50');
  for (let y = 20; y < 45; y += 4) c.rect(5, y, 36, 1, '#8a6240');
  c.rect(17, 26, 12, 19, '#6a4830').rect(18, 27, 10, 18, '#7c5638').rect(26, 35, 1, 2, '#ffd24c').rect(7, 27, 7, 7, '#6a4830').rect(8, 28, 5, 5, '#ffe08a').rect(32, 27, 7, 7, '#6a4830').rect(33, 28, 5, 5, '#ffe08a').rect(4, 44, 38, 2, '#8f95a3');
  roof(c, 0, 0, 46, 20, 10, THATCH);
  return c;
}
/** 三角屋根の洋風の家 */
function cottage(tile: Tri, wall: string, trim: string, door: string): Cells {
  const c = new Cells(62, 62);
  c.rect(7, 26, 48, 34, wall).rect(6, 59, 50, 3, '#8f95a3').rect(46, 4, 6, 16, '#a86a54').rect(45, 3, 8, 2, '#8a5444');
  for (let i = 0; i < 28; i++) { const half = 3 + i; for (let u = -half; u < half; u++) c.set(31 + u, i, i < 2 ? tile[2] : Math.abs(u) > half - 3 ? trim : (u + (Math.floor(i / 3) % 2) * 2 + 60) % 4 === 0 || i % 3 === 0 ? tile[1] : tile[0]); }
  c.oval(31, 17, 5, 5, trim).oval(31, 17, 4, 4, '#ffe9a8').rect(31, 13, 1, 9, trim).rect(27, 17, 9, 1, trim);
  c.oval(31, 42, 7, 6, trim).rect(24, 42, 14, 17, trim).oval(31, 42, 6, 5, door).rect(25, 42, 12, 17, door).rect(34, 50, 2, 2, '#ffd24c');
  for (const x of [10, 42]) c.rect(x, 36, 10, 12, trim).rect(x + 1, 37, 8, 10, '#bfe4f0').rect(x + 5, 37, 1, 10, trim).rect(x + 1, 41, 8, 1, trim).rect(x - 1, 48, 12, 2, '#a8764a').rows(x, 46, ['f.g.f.g.f.', 'gggggggggg'], { f: '#ff8cae', g: '#5cae5c' });
  return c;
}

/** 横に長い和風の建物。社、寺、屋敷に使う */
function hall(o: { tile: Tri; wall: string; post: string; inner?: string; rope?: boolean; box?: boolean; two?: boolean; gold?: boolean; screen?: boolean }): Cells {
  const h = o.two ? 4 : 0, c = new Cells(80, 68 + h);
  if (o.two) { c.rect(20, 11, 40, 7, o.wall); for (const x of [20, 34, 44, 57]) c.rect(x, 11, 3, 7, o.post); roof(c, 12, 0, 56, 12, 10, o.tile); }
  c.rect(8, 28 + h, 64, 30, o.wall).rect(4, 58 + h, 72, 4, '#a86a44').rect(2, 62 + h, 76, 6, '#a9aeb8').rect(2, 65 + h, 76, 1, '#8f95a3');
  for (const x of [8, 24, 52, 68]) c.rect(x, 28 + h, 4, 30, o.post);
  c.rect(8, 28 + h, 64, 3, o.post).rect(28, 34 + h, 24, 24, '#6a4a34').rect(30, 36 + h, 20, 22, '#54392a').rect(34, 38 + h, 12, 14, o.inner ?? '#f0d890').rect(39, 38 + h, 1, 14, '#54392a').rect(34, 44 + h, 12, 1, '#54392a');
  for (const x of [13, 57]) { c.rect(x, 36 + h, 10, 14, o.post).rect(x + 1, 37 + h, 8, 12, o.screen === false ? '#ffe08a' : '#fffaf0'); for (let i = 0; i < 3; i++) c.rect(x + 1, 40 + h + i * 3, 8, 1, '#c8b89a'); }
  if (o.rope) { c.rect(26, 32 + h, 28, 3, '#e8c878').rect(26, 34 + h, 28, 1, '#c09a50'); for (const x of [30, 38, 46]) c.rows(x, 35 + h, ['ww.', '.ww', 'ww.', '.w.'], { w: '#ffffff' }); c.rect(39, 40 + h, 2, 9, '#d8443c').oval(40, 38 + h, 2, 2, '#ffd24c'); }
  if (o.box) { c.rect(31, 52 + h, 18, 12, '#9a6a40').rect(31, 52 + h, 18, 2, '#c89460').rect(31, 58 + h, 18, 1, '#6a4428'); for (let x = 33; x < 48; x += 3) c.rect(x, 54 + h, 1, 3, '#6a4428'); }
  if (o.two) roof(c, 0, 17, 80, 17, 10, o.tile);
  else roof(c, 0, 0, 80, 30, 16, o.tile);
  if (o.gold !== false) c.rect(36, 0, 8, 3, '#ffd24c');
  return c;
}

function shopfront(o: { tile: Tri; cloth: readonly [string, string]; mark: readonly string[]; goods: 'books' | 'junk' | 'bottles' }): Cells {
  const c = new Cells(66, 60);
  c.rect(5, 22, 56, 35, '#e4d6b8').rect(4, 57, 58, 3, '#8f95a3');
  for (const x of [5, 32, 58]) c.rect(x, 22, 3, 35, '#5c4636');
  c.rect(8, 30, 24, 27, '#4a382c');
  for (let s = 0; s < 3; s++) {
    c.rect(9, 38 + s * 8, 22, 1, '#a8764a');
    if (o.goods === 'books') for (let x = 9; x < 31; x += 2) { const n = Math.floor(noise(x, s, 'b') * 2); c.rect(x, 32 + s * 8 + n, 2, 6 - n, ['#d8504c', '#4a86b8', '#5cae5c', '#e8b84c', '#9468b4', '#e8e0d0'][hashString(`${x}/${s}`) % 6]!); }
    else if (o.goods === 'bottles') for (let x = 10; x < 30; x += 4) c.rows(x, 32 + s * 8, ['.c.', '.b.', 'bbb', 'bwb', 'bwb', 'bbb'], { b: ['#7a4a2c', '#4c8a5c', '#d8d0c0'][(x / 2 + s) % 3 | 0]!, w: '#ffffff', c: '#d8b088' });
    else for (let x = 9; x < 28; x += 7) c.rows(x, 33 + s * 8, [['.gggg', 'gkkkg', 'gkwkg', 'ggggg', '.y.y.'], ['..r..', '.rrr.', 'rrwrr', '.rrr.', '..b..'], ['bbbbb', 'bwwwb', 'bwywb', 'bwwwb', 'bbbbb']][(x + s) % 3]!, { g: '#8f95a3', k: '#3a4454', w: '#fbfbff', y: '#ffd24c', r: '#d8504c', b: '#a8764a' });
  }
  c.rect(35, 30, 23, 27, '#6a4e3a').rect(36, 40, 21, 17, '#4a382c');
  for (let i = 0; i < 4; i++) c.rect(35 + i * 6, 29, 5, 12, o.cloth[i % 2]!);
  c.rows(43, 31, o.mark, { w: '#fbfbff' });
  roof(c, 0, 0, 66, 24, 10, o.tile);
  return c;
}
const BOOK = ['...w...', 'wwwwwww', '..www..', '.w.w.w.', 'w..w..w', '.wwwww.', '...w...'], SAKE = ['...w...', '..www..', '..www..', '.wwwww.', '.wwwww.', '.wwwww.', '..www..'], STAR = ['...w...', '...w...', 'wwwwwww', '.wwwww.', '..www..', '.ww.ww.', '.w...w.'];

/** 塔のある洋館 */
function mansion(o: { brick: readonly [string, string]; trim: string; tile: Tri; glass: string; emblem: 'clock' | 'eye' | 'moon' | 'star' }): Cells {
  const c = new Cells(98, 80);
  const brick = (x: number, y: number, w: number, h: number) => { for (let v = 0; v < h; v++) for (let u = 0; u < w; u++) c.set(x + u, y + v, v % 4 === 3 || (u + (Math.floor(v / 4) % 2) * 4) % 8 === 7 ? o.brick[1] : o.brick[0]); };
  const spire = (cx: number, top: number, h: number, half: number) => { for (let i = 0; i < h; i++) { const r = Math.max(0.5, ((i + 1) / h) * half); for (let u = Math.ceil(-r); u < r; u++) c.set(cx + u, top + i, i % 4 === 3 ? o.tile[1] : u > r * 0.4 ? o.tile[1] : o.tile[0]); } c.rect(cx - 1, top - 3, 2, 3, '#ffd24c'); };
  const pane = (x: number, y: number, h = 9) => c.oval(x + 2.5, y + 2, 3, 2.6, o.trim).rect(x, y + 2, 6, h, o.trim).oval(x + 2.5, y + 2, 2, 1.6, o.glass).rect(x + 1, y + 2, 4, h - 1, o.glass).rect(x + 1, y + 5, 4, 1, o.trim);
  brick(7, 40, 84, 38);
  for (let i = 0; i < 12; i++) c.rect(4 + Math.max(0, 6 - i), 29 + i, 90 - Math.max(0, 6 - i) * 2, 1, i < 2 ? o.tile[2] : i % 3 === 0 ? o.tile[1] : o.tile[0]);
  c.rect(6, 40, 86, 2, o.trim).rect(5, 76, 88, 4, '#a9aeb8');
  for (const x of [2, 82]) { brick(x, 34, 14, 43); spire(x + 7, 12, 22, 9); c.rect(x, 34, 14, 2, o.trim); pane(x + 4, 42); pane(x + 4, 60); }
  brick(37, 22, 24, 56); spire(49, 4, 20, 14); c.rect(36, 23, 26, 2, o.trim).rect(36, 41, 26, 2, o.trim);
  c.oval(49, 32, 7, 7, '#ffd24c').oval(49, 32, 5.6, 5.6, o.emblem === 'eye' ? '#f7c8dc' : '#fffaf0');
  if (o.emblem === 'clock') c.rect(49, 28, 1, 5, '#3a3444').rect(49, 32, 4, 1, '#3a3444');
  else if (o.emblem === 'eye') c.oval(49, 32, 3, 3, '#d8406c').oval(49, 32, 1, 1, '#4a2438');
  else if (o.emblem === 'moon') c.oval(49, 32, 3.6, 3.6, '#8a70c0').oval(51, 31, 3, 3, '#fffaf0');
  else c.rows(46, 29, STAR, { w: '#8a5ad0' });
  for (const x of [20, 29, 63, 72]) { pane(x, 45); pane(x, 61); }
  c.oval(49, 60, 7, 6, o.trim).rect(42, 60, 15, 17, o.trim).oval(49, 60, 5.6, 5, '#6a3e30').rect(43, 60, 13, 17, '#7c4a38').rect(49, 56, 1, 21, '#54302a').rect(47, 67, 1, 2, '#ffd24c').rect(51, 67, 1, 2, '#ffd24c');
  // 塔の先が箱庭の上に収まるよう、れんがだけの段を抜いて背を低くする
  const plain = [57, 58, 73, 74, 75], low = new Cells(c.w, c.h - plain.length);
  c.data.forEach((k, i) => { const y = Math.floor(i / c.w); if (k && !plain.includes(y)) low.set(i % c.w, y - plain.filter((v) => v < y).length, k); });
  return low;
}
/** 逆さまの城。上下を返すので、屋根の先が地面を向く */
function castle(): Cells {
  const c = new Cells(86, 70);
  for (let i = 0; i < 14; i++) c.rect(12 - Math.floor(i / 2), 56 + i, 62 + Math.floor(i / 2) * 2, 1, i % 4 === 3 ? '#858b99' : '#a9aeb8');
  for (const [y, w, wall] of [[42, 58, 14], [24, 42, 12], [8, 26, 10]] as const) {
    const x = 43 - w / 2;
    c.rect(x, y, w, wall, '#fbf6ea');
    for (let u = 4; u < w - 5; u += 8) c.rect(x + u, y + 4, 4, 5, '#ffe08a').rect(x + u + 2, y + 4, 1, 5, '#8a5c3e');
    roof(c, x - 5, y - 6, w + 10, 7, 5, BLACK_ROOF);
  }
  c.rect(30, 1, 3, 4, '#ffd24c').rect(53, 1, 3, 4, '#ffd24c');
  const turned = new Cells(c.w, c.h - 1);
  c.data.forEach((k, i) => { if (k) turned.set(i % c.w, c.h - 1 - Math.floor(i / c.w), k); });
  return turned;
}
function pyramid(): Cells {
  const c = new Cells(98, 66);
  for (let s = 0; s < 7; s++) { const w = 26 + s * 12, x = 49 - w / 2, y = 4 + s * 9; for (let v = 0; v < 9; v++) for (let u = 0; u < w; u++) c.set(x + u, y + v, v === 0 ? '#e8dcbc' : v === 8 || (u + (s % 2) * 5) % 10 === 9 ? '#a89a7c' : u > w * 0.72 ? '#b8aa8a' : '#cabc9a'); }
  c.rect(38, 44, 22, 22, '#8a7c60').rect(41, 47, 16, 19, '#3a3040').rect(45, 52, 8, 14, '#7ce0d0').rect(47, 55, 4, 11, '#c8fff0').rect(36, 42, 26, 3, '#e8dcbc');
  for (const x of [22, 70]) c.rows(x, 50, ['ttt', 't.t', 'ttt', '.t.', 't.t'], { t: '#5cc4b4' });
  c.oval(49, 14, 5, 3, '#7ce0d0').oval(49, 14, 2, 1.6, '#2e6a64').rect(44, 0, 10, 4, '#e8c050');
  return c;
}
function campus(): Cells {
  const c = new Cells(98, 72);
  c.rect(4, 22, 90, 48, '#d4d8e0').rect(34, 8, 30, 62, '#e4e8ee').rect(2, 20, 94, 3, '#a0a6b4').rect(32, 6, 34, 3, '#a0a6b4').rect(2, 69, 94, 3, '#8f95a3').rect(48, 0, 2, 6, '#8f95a3').rect(45, 2, 8, 1, '#d8504c');
  for (let y = 27; y < 62; y += 10) for (const x of [7, 16, 25, 68, 77, 86]) c.rect(x, y, 6, 6, noise(x, y, 'l') > 0.62 ? '#ffe9a0' : '#84b4dc').rect(x, y + 5, 6, 1, '#6494c0');
  for (const y of [25, 35]) c.rect(38, y, 22, 6, '#84b4dc').rect(45, y, 1, 6, '#e4e8ee').rect(52, y, 1, 6, '#e4e8ee');
  c.oval(49, 16, 5, 5, '#fbfbff').rect(49, 12, 1, 5, '#3a3444').rect(49, 16, 3, 1, '#3a3444').rect(40, 50, 18, 20, '#5a7ca4').rect(41, 52, 7, 18, '#a8d4f0').rect(50, 52, 7, 18, '#a8d4f0').rect(38, 47, 22, 3, '#7c8494');
  return c;
}
/** 工房。歯車と煙突のある建物 */
function lab(): Cells {
  const c = new Cells(66, 60);
  c.rect(5, 22, 56, 36, '#8aa4b0').rect(4, 57, 58, 3, '#8f95a3').rect(48, 2, 7, 20, '#6e7c8a').rect(47, 1, 9, 3, '#54606c');
  for (let x = 9; x < 60; x += 8) c.rect(x, 24, 1, 33, '#748e9a');
  c.rect(24, 34, 18, 23, '#54606c').rect(26, 36, 14, 21, '#3e4854').rect(26, 40, 14, 1, '#ffd24c').rect(26, 46, 14, 1, '#ffd24c').rect(9, 32, 11, 9, '#54606c').rect(10, 33, 9, 7, '#a8f0d0');
  c.oval(52, 38, 6, 6, '#e0a040').oval(52, 38, 2, 2, '#54606c'); for (const [u, v] of [[-7, -1], [6, -1], [-1, -7], [-1, 6]] as const) c.rect(52 + u, 38 + v, 2, 2, '#e0a040');
  roof(c, 0, 8, 66, 15, 6, BLUE);
  return c;
}

function tree(leaf: Tri, w = 48, h = 52, trunk: readonly [string, string] = ['#8a5c3e', '#6c4630']): Cells {
  const c = new Cells(w, h), m = w / 2;
  for (let y = Math.floor(h * 0.55); y < h; y++) { const t = y > h - 4 ? h - y > 2 ? 1 : 2 : 0; c.rect(m - 3 - t, y, 7 + t * 2, 1, trunk[0]).rect(m + 2, y, 2, 1, trunk[1]); }
  const puffs = [[0, 0.3, 0.32, 0.28], [-0.26, 0.42, 0.24, 0.2], [0.26, 0.42, 0.24, 0.2], [0, 0.5, 0.34, 0.18], [-0.14, 0.2, 0.2, 0.18], [0.16, 0.2, 0.2, 0.18]] as const;
  for (const [x, y, rx, ry] of puffs) c.oval(m + x * w, y * h, rx * w, ry * h, leaf[1]);
  const shape = c.data.map((k) => k === leaf[1]);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (shape[y * w + x]) {
    const v = cloud(x, y, 6, leaf[0]) + (y / h - 0.3) * 1.2 + (x / w - 0.5) * 0.4;
    c.set(x, y, v > 0.72 ? leaf[2] : v < 0.34 ? leaf[0] : leaf[1]);
  }
  return c;
}
const PINE: Tri = ['#6cb068', '#4f9458', '#3d7a4c'], SAKURA: Tri = ['#ffd6e2', '#f7b2c8', '#e58fae'], MAPLE: Tri = ['#f58a4c', '#e0603c', '#b8442f'], GINKGO: Tri = ['#ffe07a', '#f0c040', '#cc9a2c'], LEAFY: Tri = ['#98cc6c', '#78b454', '#5c9844'], DARK: Tri = ['#4c8a6c', '#386e58', '#285446'], GHOSTLY: Tri = ['#fbeef8', '#ecc8e4', '#c89cc8'], PEACH: Tri = ['#a4d884', '#80c070', '#5ea05c'];
function peach(): Cells {
  const c = tree(PEACH, 50, 52);
  for (const [x, y] of [[12, 18], [22, 9], [34, 14], [18, 27], [30, 25], [40, 23]] as const) c.rows(x, y, ['.pp.', 'pqpp', 'pppp', '.pp.'], { p: '#ff9cac', q: '#ffd0d4' });
  return c;
}
function deadTree(): Cells {
  const c = new Cells(40, 50), limb = (x: number, y: number, dx: number, n: number) => { for (let i = 0; i < n; i++) c.rect(x + dx * i, y - i, 2, 2, i > n - 4 ? '#7c6a74' : '#64545e'); };
  c.rect(17, 18, 6, 32, '#64545e').rect(21, 18, 2, 32, '#50424c').rect(15, 47, 10, 3, '#50424c');
  limb(17, 30, -1, 13); limb(21, 26, 1, 15); limb(18, 20, -0.6, 17); limb(20, 18, 0.5, 15); limb(9, 22, -0.4, 8); limb(30, 17, 0.4, 8);
  return c;
}
function bamboo(): Cells {
  const c = new Cells(30, 66);
  for (const [x, top, col, joint] of [[4, 8, '#7cb85c', '#a4d47c'], [11, 2, '#8cc468', '#b4e08c'], [18, 10, '#6cac54', '#98cc74'], [24, 5, '#84bc60', '#acd884']] as const) {
    c.rect(x, top, 3, 66 - top, col);
    for (let y = top + 6; y < 66; y += 9) c.rect(x, y, 3, 1, joint).rect(x, y + 1, 3, 1, '#5c9448');
    for (let i = 0; i < 4; i++) { const s = i % 2 ? 1 : -1, y = top + 2 + i * 6; c.rows(s > 0 ? x + 2 : x - 5, y, s > 0 ? ['.ll..', 'lllll', '..lll'] : ['..ll.', 'lllll', 'lll..'], { l: i % 2 ? '#5ca04c' : '#78b85c' }); }
  }
  return c;
}
function crystal(): Cells {
  const c = new Cells(30, 34);
  const shard = (cx: number, top: number, half: number, [a, b, d]: Tri) => { for (let y = top; y < 33; y++) { const r = Math.min(half, (y - top) * 0.7 + 0.5); for (let u = Math.ceil(-r); u < r; u++) c.set(cx + u, y, u < -r * 0.25 ? a : u < r * 0.35 ? b : d); } };
  shard(8, 13, 4, ['#d0f8ff', '#8cdcf0', '#5cb4d8']); shard(23, 15, 4, ['#ffd8f0', '#f0a0d8', '#c878b8']); shard(15, 1, 6, ['#ece0ff', '#b89cf0', '#8c70cc']);
  return c.rect(3, 31, 25, 3, '#8f95a3');
}

function torii(): Cells {
  const c = new Cells(42, 38), red = '#e0483c', deep = '#b83830';
  for (const x of [6, 32]) c.rect(x, 4, 4, 32, red).rect(x + 3, 4, 1, 32, deep).rect(x - 1, 34, 6, 4, '#4a4454');
  c.rect(3, 11, 36, 3, red).rect(3, 13, 36, 1, deep).rect(1, 2, 40, 4, red).rect(1, 5, 40, 1, deep).rect(0, 0, 42, 2, '#4a4454').rect(19, 6, 4, 6, '#ffd24c');
  return c;
}
function ironGate(): Cells {
  const c = new Cells(62, 34);
  for (const x of [2, 50]) c.rect(x, 6, 10, 28, '#b04a4c').rect(x, 12, 10, 1, '#8c3a3e').rect(x, 20, 10, 1, '#8c3a3e').rect(x - 1, 4, 12, 3, '#e8dcc8').oval(x + 5, 2, 2, 2, '#ffd24c');
  // 開いた扉
  for (const [x, s] of [[12, 1], [49, -1]] as const) for (let i = 0; i < 4; i++) c.rect(x + s * i * 2, 9 + i, 1, 23 - i, '#4a4454');
  return c.rect(12, 13, 7, 1, '#4a4454').rect(43, 13, 7, 1, '#4a4454');
}
const door = (panel: string, dark: string): Cells => new Cells(18, 32).rect(0, 0, 18, 32, '#e8c050').rect(0, 30, 18, 2, '#a47a28').rect(2, 2, 14, 28, dark).rect(3, 3, 12, 26, panel).rect(5, 5, 8, 9, dark).rect(6, 6, 6, 7, panel).rect(5, 17, 8, 10, dark).rect(6, 18, 6, 8, panel).rect(13, 15, 2, 2, '#ffe27a').rows(7, 8, ['.y.', 'yyy', '.y.'], { y: '#ffe27a' });

function parasol(cloth: readonly [string, string, string], bench: readonly [string, string], round = false): Cells {
  const c = new Cells(42, 42);
  c.rect(20, 10, 2, 22, '#8a5c3e');
  c.oval(21, 13, 20, 12, (u, v) => (v > 1 ? undefined : v > -1 ? cloth[2] : Math.abs(u) % 8 < 1 ? cloth[1] : cloth[0])).rect(19, 0, 4, 2, '#ffd24c');
  if (round) c.oval(21, 33, 15, 3, bench[0]).rect(7, 34, 29, 1, bench[1]).rect(19, 35, 4, 6, bench[1]).rect(14, 40, 14, 2, bench[1]);
  else c.rect(4, 32, 34, 5, bench[0]).rect(4, 36, 34, 1, bench[1]).rect(6, 37, 3, 5, '#7a5438').rect(33, 37, 3, 5, '#7a5438');
  c.rows(14, 28, ['..www.', '.wwwww', '.ggwww', '..www.'], { w: '#fbfbff', g: '#7cc05c' }).rows(25, 28, ['p.w.g', 'p.w.g', 'pbwbg', 'bbbbb'], { p: '#f7a2bc', w: '#fbfbff', g: '#8cc86c', b: '#a8764a' });
  return c;
}
function mushrooms(): Cells {
  const c = new Cells(26, 20);
  c.rect(6, 10, 14, 10, '#8a5c3e').rect(17, 10, 3, 10, '#6c4630').oval(13, 10, 7, 2.4, '#d8b088').oval(13, 10, 3, 1, '#b48a64');
  c.rows(3, 1, ['..RRRRR..', '.RRwRRRR.', 'RRRRRRwRR', 'RwRRRRRRR', '...ccc...', '...ccc...', '...ccc...'], { R: '#e4504a', w: '#ffffff', c: '#f6eee0' });
  c.rows(16, 10, ['.BBBB.', 'BBwBBB', 'BBBBwB', '..cc..', '..cc..', '..cc..', '..cc..'], { B: '#c88a4c', w: '#f0d0a0', c: '#f6eee0' }).rows(0, 14, ['.PPP.', 'PPPPP', '..c..', '..c..', '..c..'], { P: '#9a7ad8', c: '#f6eee0' });
  return c;
}
const lantern = (): Cells => new Cells(12, 20).rows(0, 0, ['.....gg.....', '...gggggg...', '.gggggggggg.', 'gggggggggggg', '..dddddddd..', '..gYYYYYYg..', '..gYYYYYYg..', '..gYYYYYYg..', '..dddddddd..', '.gggggggggg.', '....gggg....', '....gggg....', '....gggg....', '....gggg....', '....gggg....', '....gggg....', '...gggggg...', '..gggggggg..', '..gggggggg..', '.dddddddddd.'], { g: '#a9aeb8', d: '#858b99', Y: '#ffe08a' });
const pole = (h: number, top: Cells, color: string, foot = color): Cells => { const c = new Cells(top.w, h); for (let y = 0; y < top.h; y++) for (let x = 0; x < top.w; x++) c.set(x, y, top.at(x, y)); return c.rect(top.w / 2 - 1, top.h, 2, h - top.h, color).rect(top.w / 2 - 3, h - 2, 6, 2, foot); };
const gasLamp = (): Cells => pole(36, new Cells(10, 12).rows(0, 0, ['....kk....', '..kkkkkk..', '.kkkkkkkk.', '.kYYYYYYk.', '.kYYWWYYk.', '.kYYWWYYk.', '.kYYYYYYk.', '..kYYYYk..', '...kkkk...', '....kk....', '...kkkk...', '....kk....'], { k: '#3e3a4c', Y: '#ffe08a', W: '#fff8dc' }), '#3e3a4c');
const paperLamp = (): Cells => pole(30, new Cells(10, 14).rows(0, 0, ['....kk....', '...kkkk...', '..rrrrrr..', '.rRRRRRRr.', '.rRRYYRRr.', '.rRYYYYRr.', '.rRYYYYRr.', '.rRRYYRRr.', '.rRRRRRRr.', '..rrrrrr..', '...kkkk...', '....ww....', '....ww....', '....kk....'], { k: '#4a3a34', r: '#c83c34', R: '#f0604c', Y: '#ffe08a', w: '#f0e6d2' }), '#7a5438', '#5c3e2a');
const streetLamp = (): Cells => pole(44, new Cells(12, 6).rows(0, 0, ['..gggggggg..', '.gggggggggg.', '..WWWWWWWW..', '...WWWWWW...', '.....gg.....', '.....gg.....'], { g: '#7c8494', W: '#fff4c8' }), '#8f97a6');
const ghostFire = (): Cells => new Cells(12, 26).rows(0, 0, ['.....b......', '....bb..b...', '...bbbb.....', '..bbccbb....', '..bccccbb...', '.bbccwccb...', '.bccwwwcb...', '.bccwwwcb...', '..bccwccb...', '...bbbbb....'], { b: '#6c9cf0', c: '#a4d0ff', w: '#f0faff' });
const logs = (): Cells => new Cells(24, 9).rows(0, 0, ['', '', '......bbbbbbbbbbb.......', '....bbbeeeeeebbbbbb.....', '..ggbbbbbbbbbeeebbbgg...', '.gGGgbbeebbbbbbbbbgGGg..', 'gGGGGgggbbbbbbbggggGGGg.', '.ggGGGgGGGggGGGgGGGggg..', '...gggggggggggggggg.....'], { b: '#8a5c3e', e: '#6c4630', g: '#858b99', G: '#a9aeb8' });

function fountain(): Cells {
  const c = new Cells(44, 36);
  c.oval(22, 29, 21, 6, '#c8ccd8').rect(1, 29, 43, 2, '#a9aeb8').oval(22, 28, 18, 4, '#7cc4dc').oval(22, 28, 12, 2.4, '#a8e0f0').rect(20, 12, 4, 17, '#c8ccd8').rect(23, 12, 1, 17, '#a9aeb8').oval(22, 13, 9, 2.6, '#c8ccd8').oval(22, 12, 7, 1.4, '#a8e0f0');
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) c.set(22 + s * (1 + i), 4 + Math.round((i - 3) ** 2 / 4), i % 2 ? '#e4f8ff' : '#a8e0f0');
  for (const s of [-1, 1]) c.rect(22 + s * 9 - (s < 0 ? 0 : 1), 14, 1, 12, '#c8f0fa');
  return c.rect(21, 2, 2, 10, '#e4f8ff');
}
function bell(): Cells {
  const c = new Cells(44, 52);
  for (const x of [6, 34]) c.rect(x, 18, 4, 32, '#8a5438').rect(x - 1, 48, 6, 4, '#8f95a3');
  c.rect(8, 20, 28, 3, '#8a5438').rect(20, 22, 3, 3, '#4a4454').oval(21.5, 27, 6, 4, '#5a8a72').rect(15, 27, 14, 13, '#5a8a72').rect(14, 38, 16, 3, '#46705c').rect(15, 31, 14, 1, '#86b49a').rect(25, 27, 3, 11, '#46705c').rect(31, 33, 10, 2, '#c89460');
  roof(c, 0, 4, 44, 16, 12, SLATE);
  return c;
}
const pillar = (): Cells => { const c = new Cells(12, 54).rect(2, 2, 8, 52, '#b8885c').rect(7, 2, 3, 52, '#98704a').oval(5.5, 2, 4, 2, '#e0bc8c').rect(1, 18, 10, 3, '#f0e0b0').rect(1, 20, 10, 1, '#d0b878'); c.rows(2, 21, ['ww.ww.', '.ww.ww', 'ww.ww.'], { w: '#ffffff' }); return c; };
const drums = (): Cells => new Cells(30, 24).rect(2, 20, 26, 4, '#8a5c3e').oval(10, 11, 9, 9, '#c83c34').oval(10, 11, 7, 7, '#f6eee0').rows(7, 8, ['.k.kk', 'kkk.k', '..k..', 'k.kkk', 'kk.k.'], { k: '#4a4454' }).rect(20, 9, 8, 11, '#c83c34').rect(20, 8, 8, 2, '#f6eee0').rect(20, 14, 8, 1, '#ffd24c').rect(22, 3, 1, 6, '#c89460').rect(25, 2, 1, 7, '#c89460');
const boat = (): Cells => new Cells(36, 10).rows(0, 2, ['..................................bb', 'bb..............................bbbb', 'bbbb.........................bbbbbbb', '.bBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBbb.', '.bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb..', '..bBBBBBBBBBBBBBBBBBBBBBBBBBBBBBb...', '...bbbbbbbbbbbbbbbbbbbbbbbbbbbbb....', '....dddddddddddddddddddddddddd......'], { b: '#8a5c3e', B: '#a8764a', d: '#6c4630' }).rect(8, 0, 1, 10, '#c89460');
const rock = (): Cells => { const c = new Cells(30, 22).oval(14, 13, 14, 9, '#8a8c98').oval(20, 15, 9, 7, '#72747f').oval(10, 9, 7, 4, '#a8aab4'); return c.rect(6, 19, 18, 2, '#72747f'); };
const cloudPuff = (): Cells => new Cells(44, 24).oval(22, 15, 21, 7, '#dce8f4').oval(14, 11, 10, 8, '#f0f6fc').oval(26, 9, 11, 8, '#ffffff').oval(35, 14, 8, 6, '#f0f6fc').rect(6, 20, 32, 2, '#c4d6ea');
const statue = (): Cells => new Cells(16, 21).rows(0, 0, ['.....gggggg.....', '....gggggggg....', '....gkgggkgg....', '....gggggggg....', '.....gddddg.....', '...rrrrrrrrrr...', '...rrrrrrrrrr...', '..gggrrrrrrggg..', '..gggggggggggg..', '..gggggddggggg..', '...gggggggggg...', '...gggggggggg...', '...gggggggggg...', '..gggggggggggg..', '..dddddddddddd..', '.gggggggggggggg.', '.gggggggggggggg.', '.dddddddddddddd.', 'gggggggggggggggg', 'gggggggggggggggg', 'dddddddddddddddd'], { g: '#a9aeb8', d: '#858b99', k: '#4a4c58', r: '#d8504c' });
const stones = (): Cells => new Cells(16, 22).oval(8, 19, 7, 3, '#8f95a3').oval(8, 14.5, 5, 2.4, '#a9aeb8').oval(7.5, 10.5, 4, 2.2, '#858b99').oval(8, 7, 2.8, 1.8, '#b4b9c4').oval(8, 4, 1.8, 1.4, '#9a9fac');
const grave = (): Cells => new Cells(12, 18).rect(3, 0, 6, 11, '#a9aeb8').rect(8, 0, 1, 11, '#858b99').rect(5, 3, 1, 6, '#6e7382').rect(1, 11, 10, 3, '#b9bdc8').rect(0, 14, 12, 4, '#8f95a3').rows(0, 9, ['r', 'g', 'g'], { r: '#ff8cae', g: '#5cae5c' }).rows(11, 9, ['w', 'g', 'g'], { w: '#ffffff', g: '#5cae5c' });
const mortar = (): Cells => new Cells(20, 20).rect(3, 8, 14, 10, '#a8764a').rect(5, 16, 10, 4, '#8a5c3e').rect(14, 8, 3, 10, '#8a5c3e').oval(10, 8, 7, 2.6, '#c89460').oval(10, 7, 5, 2, '#fffdf4').rect(12, 0, 6, 3, '#d8b088').rect(10, 2, 2, 5, '#c89460');
const workbench = (): Cells => new Cells(30, 22).rect(1, 9, 28, 4, '#a8764a').rect(1, 12, 28, 1, '#8a5c3e').rect(3, 13, 3, 9, '#7a5438').rect(24, 13, 3, 9, '#7a5438').rows(4, 3, ['.gg...', 'gggg..', 'gkkg..', 'gkkgy.', 'gggggy', 'gggggg'], { g: '#5cae8c', k: '#2e4a44', y: '#ffd24c' }).oval(20, 5, 4, 4, '#e0a040').oval(20, 5, 1.4, 1.4, '#6e5a30').rect(8, 16, 12, 6, '#d8504c').rect(8, 18, 12, 1, '#a83830');
const barrels = (): Cells => { const c = new Cells(30, 25); for (const [x, y] of [[1, 12], [15, 12], [8, 0]] as const) c.rect(x, y + 1, 13, 12, '#c89460').rect(x + 10, y + 1, 3, 12, '#a8764a').rect(x, y + 3, 13, 1, '#7a5438').rect(x, y + 10, 13, 1, '#7a5438').rect(x + 1, y, 11, 1, '#e8c890').rows(x + 4, y + 5, ['r.r', '.r.', 'r.r'], { r: '#d8443c' }); return c; };
const sunflower = (): Cells => new Cells(22, 24).rows(0, 0, ['....y..y..y...........', '...yyyyyyyyy..........', '..yyybbbbbyyy.........', '...yybBbBbyy...y..y...', '..yyybbbbbyyy.yyyyyyy.', '...yyyyyyyyy.yyybbbyyy', '....y..g..y...yybBbyy.', '.......g.....yyybbbyyy', '.......g......yyyyyyy.', '..lll..g.......y.g.y..', '.lllll.g.........g....', '..llll.g.........g....', '....lllg...lll...g....', '.......g..lllll..g....', '.......g.lllll.llg....', '.......gll....llllg...', '.......g.....llll.g...', '..lll..g..........g...', '.llllllg.......lllg...', '..lllllg......llllg...', '.......g.......lllg...', '.......gg.........g...', '......ggg........ggg..', '.....gggggg...ggggggg.'], { y: '#ffce3c', b: '#7a4c2c', B: '#5c361e', g: '#4f9448', l: '#6cb05c' });
const vending = (): Cells => new Cells(14, 28).rect(0, 0, 14, 28, '#d8443c').rect(12, 0, 2, 28, '#b03430').rect(1, 2, 10, 13, '#e8f4fc').rows(2, 3, ['r.b.y.g.', 'r.b.y.g.', 'r.b.y.g.', '........', 'g.y.r.b.', 'g.y.r.b.', 'g.y.r.b.', '........', 'b.r.g.y.', 'b.r.g.y.', 'b.r.g.y.'], { r: '#e8505c', b: '#4a86d8', y: '#ffc83c', g: '#4cae6c' }).rect(2, 20, 8, 4, '#4a2430').rect(9, 16, 2, 2, '#ffd24c');

/** すべての景色の部品。種類の一覧は maps.ts にある */
const KIT: Record<PropKind, () => Cells> = {
  house: () => house(RED_ROOF), hut, farmhouse: () => house(THATCH, '#e8dcc0'), cottage: () => cottage(BLACK_ROOF, '#e8dcc4', '#8a5c3e', '#7a4a34'), dollhouse: () => cottage(BLUE, '#fbf6ec', '#e8a0b4', '#8a5ab0'),
  shrine: () => hall({ tile: SLATE, wall: '#f6eee0', post: '#d8443c', rope: true, box: true }), moriya: () => hall({ tile: JADE, wall: '#f4ecd8', post: '#a87048', rope: true, box: true, two: true }), hall: () => hall({ tile: BLACK_ROOF, wall: '#f8f4ea', post: '#6a4a3a', gold: false }),
  eastern: () => hall({ tile: GOLDEN, wall: '#fbf2e0', post: '#c84a48', inner: '#ffd8e0' }), moonpalace: () => hall({ tile: BLUE, wall: '#f4f6fc', post: '#c8a44c', inner: '#c8e0ff', two: true }), temple: () => hall({ tile: PURPLE, wall: '#f6eee0', post: '#8a5438', box: true, two: true }),
  mausoleum: () => hall({ tile: PURPLE, wall: '#f8f0e0', post: '#c89a3c', inner: '#ffe9a0', two: true }), court: () => hall({ tile: CRIMSON, wall: '#d8c8c0', post: '#4a3a44', inner: '#ff9c6c', two: true, screen: false }),
  mansion: () => mansion({ brick: ['#c0484c', '#9c383e'], trim: '#f0dcc8', tile: CRIMSON, glass: '#ffe08a', emblem: 'clock' }), chireiden: () => mansion({ brick: ['#8a7090', '#725a78'], trim: '#e8d4e8', tile: PURPLE, glass: '#ff9cc0', emblem: 'eye' }),
  makai: () => mansion({ brick: ['#e8e4f4', '#ccc6e0'], trim: '#a08ad0', tile: PURPLE, glass: '#a8d8ff', emblem: 'star' }), dreamhouse: () => mansion({ brick: ['#e0d4b8', '#c6b898'], trim: '#8a5c3e', tile: TEAL, glass: '#bfe4f0', emblem: 'moon' }),
  castle, pyramid, campus, lab, bookshop: () => shopfront({ tile: TEAL, cloth: ['#4a7cba', '#3f6ea8'], mark: BOOK, goods: 'books' }), curio: () => shopfront({ tile: SLATE, cloth: ['#7a5ab0', '#6a4c9c'], mark: STAR, goods: 'junk' }), tavern: () => shopfront({ tile: RED_ROOF, cloth: ['#d8504c', '#c04440'], mark: SAKE, goods: 'bottles' }), school: () => hall({ tile: SLATE, wall: '#f0e6d2', post: '#7a5438', gold: false }),
  pine: () => tree(PINE), pineSmall: () => tree(PINE, 38, 42), greenTree: () => tree(LEAFY), darkPine: () => tree(DARK, 52, 58), sakura: () => tree(SAKURA, 56, 58), saigyou: () => tree(GHOSTLY, 56, 60, ['#7a6474', '#5c4a5a']), maple: () => tree(MAPLE, 52, 54), ginkgo: () => tree(GINKGO, 50, 54), peach, deadTree, bamboo, crystal,
  torii, ironGate, doorRed: () => door('#d8504c', '#a83830'), doorBlue: () => door('#4a86d8', '#3868ac'), doorGreen: () => door('#4cae6c', '#388a54'), doorGold: () => door('#f0a83c', '#c4842c'), doorViolet: () => door('#8a5ad0', '#6a42a8'),
  teahouse: () => parasol(['#e4504a', '#c03a3a', '#fbfbff'], ['#d8443c', '#a83430']), whiteTable: () => parasol(['#fbfbff', '#ff9cb4', '#ff9cb4'], ['#fbfbff', '#c8ccd8'], true), purpleTable: () => parasol(['#9a7ad8', '#7c5cb8', '#ffe9a0'], ['#c89460', '#8a5c3e'], true),
  mushrooms, lantern, gasLamp, paperLamp, streetLamp, ghostFire, fire: logs, fountain, grave, stones, mortar, workbench, barrels, sunflower, vending, bell, pillar, drums, boat, rock, cloud: cloudPuff, statue,
};

const FLAMES = [
  ['....r.....', '...rr..r..', '...rrrrr..', '..rrorrr..', '.rrooorrr.', '.rroyoorr.', 'rrooyyoorr', 'rroyyyyorr', '.royywyor.', '..oywwyo..'],
  ['.....r....', '..r..rr...', '..rrrrr...', '..rrrorr..', '.rrrooorr.', '.rrooyorr.', 'rrooyyoorr', 'rroyyyyorr', '.royywyor.', '..oywwyo..'],
  ['...r......', '...rr.r...', '..rrrrrr..', '..rroorr..', '.rrooorrr.', 'rrrooyorr.', 'rrooyyoorr', 'rroyyyyorr', '.roywyyor.', '..oywwyo..'],
];
export const flames = (): Picture[] => FLAMES.map((art) => new Cells(10, 10).rows(0, 0, art, { r: '#f0503c', o: '#ff9a3c', y: '#ffd24c', w: '#fff6d0' }).picture());

const pictures = new Map<PropKind, Picture>();
/** 場所ごとの物。同じ種類の絵は使い回す */
export function props(world: World): Prop[] {
  return world.props.map(({ kind, x, y }) => {
    let picture = pictures.get(kind);
    if (!picture) pictures.set(kind, picture = KIT[kind]().picture());
    return { kind, picture, x: Math.round(x - picture.width / 2), y };
  });
}

export type Light = { x: number; y: number; r: number; color: string; flicker?: boolean };
const WARM = '255,206,120', SOFT = '255,222,150';
/** 夜に明るくなる物。[左右のずれ, 足もとからの高さ, 広がり, 色] */
const GLOW: Partial<Record<PropKind, readonly (readonly [dx: number, up: number, r: number, color: string])[]>> = {
  fire: [[0, 20, 170, '255,150,70']], lantern: [[0, 40, 74, SOFT]], gasLamp: [[0, 90, 84, SOFT]], paperLamp: [[0, 70, 78, '255,150,90']], streetLamp: [[0, 118, 96, '255,240,200']], ghostFire: [[0, 58, 78, '120,170,255']], crystal: [[0, 46, 66, '190,150,255']],
  hut: [[-34, 46, 46, WARM], [34, 46, 46, WARM]], cottage: [[0, 134, 40, WARM]], dollhouse: [[0, 134, 40, WARM]], mansion: [[0, 146, 60, WARM], [-78, 86, 70, WARM], [78, 86, 70, WARM]], chireiden: [[0, 146, 60, '255,140,190'], [-78, 86, 70, '255,140,190'], [78, 86, 70, '255,140,190']],
  makai: [[0, 146, 60, '160,190,255'], [-78, 86, 70, '160,190,255'], [78, 86, 70, '160,190,255']], dreamhouse: [[-78, 86, 70, WARM], [78, 86, 70, WARM]], pyramid: [[0, 30, 90, '110,240,220']], campus: [[0, 40, 80, '200,230,255']], castle: [[0, 110, 96, WARM]], vending: [[0, 54, 50, '220,240,255']],
};
for (const kind of ['house', 'farmhouse'] as const) GLOW[kind] = [[-44, 72, 62, WARM], [54, 72, 62, WARM]];
for (const kind of ['shrine', 'moriya', 'hall', 'eastern', 'moonpalace', 'temple', 'mausoleum', 'court', 'school'] as const) GLOW[kind] = [[0, 70, 92, WARM]];
for (const kind of ['bookshop', 'curio', 'tavern'] as const) GLOW[kind] = [[-40, 60, 80, WARM]];
export const lights = (world: World): Light[] => world.props.flatMap(({ kind, x, y }) => (GLOW[kind] ?? []).map(([dx, up, r, color]) => ({ x: x + dx, y: y - up, r, color, ...(kind === 'fire' ? { flicker: true } : {}) })));

/** 空気に漂う粒の色 */
export const AIRS: Record<Air, { colors: readonly [string, string]; rise?: boolean }> = {
  petal: { colors: ['#ffc4d6', '#fff0f5'] }, maple: { colors: ['#e8683c', '#f0b040'] }, leaf: { colors: ['#a8d080', '#d8e8a0'] }, snow: { colors: ['#ffffff', '#d8ecf8'] },
  ember: { colors: ['#ff8c4c', '#ffd070'], rise: true }, spark: { colors: ['#fff0a8', '#b8f0ff'], rise: true }, ghost: { colors: ['#e0ecff', '#f8dcf0'], rise: true },
};

const ICON_ART: Record<string, readonly [string[], Record<string, string>]> = {
  tea: [['.w.w...', '..w.w..', 'ggggg..', 'gGGGgg.', 'gGGGg.g', 'gggggg.', '.ggg...'], { w: '#ffffff', g: '#5c9a6c', G: '#a8d468' }],
  cook: [['....tt', '...oo.', '..ooo.', '.oooo.', '.ooo..', 's.o...', '.s....'], { o: '#c86c94', t: '#ffe27a', s: '#8a5c3e' }],
  field: [['..ss...', '.s..s..', 'bbbbb.b', 'bBBBbb.', 'bBBBb..', 'bbbbb..'], { s: '#8f95a3', b: '#4a86b8', B: '#7ab4e0' }],
  sweep: [['.....s', '....s.', '...s..', '..s...', 'yys...', 'yyyy..', 'yyyyy.', '.y.y.y'], { s: '#8a5c3e', y: '#e8c060' }],
  read: [['.rrr.rrr.', 'rwwwrwwwr', 'rwkwrwkwr', 'rwwwrwwwr', 'rrrrrrrrr'], { r: '#b8464c', w: '#fffaf0', k: '#8f95a3' }],
  mushroom: [['.RRR.', 'RwRRR', 'RRRwR', '.ccc.', '.ccc.', 'bbbbb', 'bBbBb', 'bbbbb'], { R: '#e4504a', w: '#ffffff', c: '#f6eee0', b: '#a8764a', B: '#c89460' }],
  play: [['.rrw.', 'rrwwb', 'rwwbb', 'wwbbb', '.wbb.'], { r: '#ea3848', w: '#ffffff', b: '#4a90f0' }],
  flower: [['.p...', 'ppo..', '.o.g.', 'w.o.g', 'ww..g', '.s.s.', '..s..'], { p: '#f7a2bc', o: '#e8b84c', g: '#8cc86c', w: '#ffffff', s: '#8a5c3e' }],
  fish: [['........ss', '......ss.l', '....ss...l', '..ss.....l', 'ss.......l', '.........l', '.........l', '.........r'], { s: '#a8764a', l: '#e8eef4', r: '#ea3848' }],
  music: [['....kkkk', '....k..k', '....k..k', '....k..k', '.kkkk.kk', 'kkkkkkkk', '.kk..kk.'], { k: '#ffd24c' }],
  train: [['......w', '.....ww', '....ww.', 'y..ww..', '.yww...', '.by....', 'b..y...'], { w: '#e8eef4', y: '#ffd24c', b: '#8a5c3e' }],
  mochi: [['.wwww.', 'wwwwww', 'wwpwpw', 'wwwwww', 'gggggg'], { w: '#ffffff', p: '#ffb6cc', g: '#7cc05c' }],
  craft: [['gg..gg', 'gg..gg', '.gggg.', '..gg..', '..rr..', '..rr..', '..rr..'], { g: '#a9b4c0', r: '#d8504c' }],
  bath: [['.w..w.', 'w..w..', '.w..w.', 'bbbbbb', 'bccccb', '.bbbb.'], { w: '#ffffff', b: '#c89460', c: '#9cdcc8' }],
  pray: [['.y.y.', 'yyyyy', 'yyoyy', '.yyy.', '..o..'], { y: '#ffd24c', o: '#c08a2c' }],
};
/** 手に持つもの。していることが、ひと目でわかるようにする */
export const icons = (): Map<string, Picture> => new Map(Object.entries(ICON_ART).map(([id, [art, legend]]) => [id, new Cells(Math.max(...art.map((r) => r.length)), art.length).rows(0, 0, art, legend).picture()]));
