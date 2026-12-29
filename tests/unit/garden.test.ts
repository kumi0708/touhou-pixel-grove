import { describe, expect, it } from 'vitest';
import { CHARACTERS } from '../../src/catalog/catalog.ts';
import { findMap, homeOf, MAPS } from '../../src/garden/maps.ts';
import { ground, icons, lights, props } from '../../src/garden/scenery.ts';
import { DAY, Garden, MAX_TALKS, PACE, pickCast } from '../../src/garden/sim.ts';
import { hauntOf, LINES, PAIRS, pairKey, TONED_IDS, toneOf } from '../../src/garden/voices.ts';
import { DOINGS, HEIGHT, WIDTH, worldOf } from '../../src/garden/world.ts';

const DRAWN = CHARACTERS.filter((c) => c.assetId).map((c) => c.id);
const HOMES = MAPS.filter((m) => m.id !== 'common');
const dweller = (id: string) => id.split(' ').filter(Boolean);
const castOf = (map: string, seed = 1) => { const own = dweller(findMap(map)!.residents); return pickCast(DRAWN, own, own.length ? Math.max(7, own.length) : 16, seed); };

describe('箱庭の地図', () => {
  it('絵のある人物は全員、縁のある場所を1つだけ持つ', () => {
    const listed = HOMES.flatMap((m) => dweller(m.residents));
    expect([...listed].sort()).toEqual([...DRAWN].sort());
    expect(HOMES).toHaveLength(21);
    for (const id of DRAWN) expect(findMap(homeOf(id)!), id).toBeDefined();
    for (const m of HOMES) expect(dweller(m.residents).length, m.id).toBeLessThanOrEqual(24);
  });

  it.each(MAPS.map((m) => m.id))('%s: どの席も通れる所にあり、互いに歩いて行ける。食べる所と眠る所がある', (id) => {
    const world = worldOf(id), spots = world.places.flatMap((p) => (p.id === 'sleep' ? p.spots.slice(0, 1) : p.spots));
    for (const s of spots) {
      expect(world.walkable(s.x, s.y), `${s.x},${s.y}`).toBe(true);
      const path = world.findPath(spots[0]!, s)!;
      expect(path, `${s.x},${s.y}`).not.toBeNull();
      for (const p of path) expect(world.walkable(p.x, p.y)).toBe(true);
      expect(path.at(-1)).toEqual({ x: s.x, y: s.y });
    }
    expect(world.places.some((p) => (p.gives.food ?? 0) >= 0.5)).toBe(true);
    expect(world.places[0]!.id).toBe('sleep');
    // 同時に使う席どうしは、重ならない
    const seats = world.places.filter((p) => p.id !== 'sleep').flatMap((p) => p.spots);
    seats.forEach((a, i) => seats.slice(i + 1).forEach((b) => expect(Math.hypot(a.x - b.x, (a.y - b.y) * 1.4), `${a.x},${a.y} と ${b.x},${b.y}`).toBeGreaterThan(50)));
  });

  it.each(MAPS.map((m) => m.id))('%s: 景色を描け、物が箱庭の上に収まる', (id) => {
    const world = worldOf(id), base = ground(world);
    expect([base.width, base.height]).toEqual([WIDTH, HEIGHT]);
    for (const p of props(world)) {
      expect(p.x, p.kind).toBeGreaterThanOrEqual(-12);
      expect(p.x + p.picture.width, p.kind).toBeLessThanOrEqual(WIDTH + 12);
      expect(p.y - p.picture.height, p.kind).toBeGreaterThanOrEqual(-24);
      // 足もとの行が空だと、宙に浮いて見える。鬼火は浮いているので除く
      const last = p.picture.rgba.subarray((p.picture.height - 1) * p.picture.width * 4);
      if (p.kind !== 'ghostFire' && p.kind !== 'cloud') expect(last.some((v) => v > 0), p.kind).toBe(true);
    }
    expect(lights(world).length).toBeGreaterThan(0);
  });
});

describe('箱庭の暮らし', () => {
  it.each(MAPS.map((m) => m.id))('%s: 1日を通して、通れない所に入らず、会話が起き、同じ席を取り合わない', (id) => {
    const world = worldOf(id), garden = new Garden(world, castOf(id), 1), spoke = new Set<string>(), acts = new Set<string>();
    let last = new Map(garden.residents.map((r) => [r.id, { x: r.x, y: r.y }]));
    let inside = true, smooth = true, seats = true, talks = true, stacked = 0;
    for (let i = 0; i < DAY; i++) {
      garden.step();
      const used = garden.residents.flatMap((r) => (r.spot ? [r.spot] : []));
      seats &&= new Set(used).size === used.length;
      talks &&= garden.talks.length <= MAX_TALKS && garden.talks.every((t) => t.a.talk === t && t.b.talk === t && !t.a.moving && !t.b.moving && t.a !== t.b);
      for (const r of garden.residents) {
        const p = last.get(r.id)!;
        smooth &&= Math.hypot(r.x - p.x, r.y - p.y) <= PACE + 1e-6;
        // 席の前後では、ます目の角をかすめることがある
        inside &&= [0, 14, -14].some((dx) => [0, 14, -14].some((dy) => world.walkable(r.x + dx, r.y + dy)));
        if (r.talk) spoke.add(r.id);
        acts.add(r.act);
      }
      const still = garden.residents.filter((r) => !r.moving && !garden.hidden(r));
      stacked += still.filter((a, k) => still.slice(k + 1).some((b) => Math.abs(a.x - b.x) < 30 && Math.abs(a.y - b.y) < 26)).length;
      last = new Map(garden.residents.map((r) => [r.id, { x: r.x, y: r.y }]));
    }
    expect({ inside, smooth, seats, talks }).toEqual({ inside: true, smooth: true, seats: true, talks: true });
    // 立ち止まっている人どうしが重なるのは、ごくまれにとどめる
    expect(stacked / DAY).toBeLessThan(0.03);
    expect(spoke.size).toBe(garden.residents.length);
    expect(acts.size).toBeGreaterThanOrEqual(8);
  });

  it('同じ種なら同じ暮らしになり、違う種では変わる', () => {
    const run = (seed: number) => { const g = new Garden(worldOf('common'), castOf('common', 3), seed); for (let i = 0; i < 1500; i++) g.step(); return JSON.stringify([g.residents.map((r) => [r.id, r.x, r.y, r.act]), g.events]); };
    expect(run(4)).toBe(run(4));
    expect(run(4)).not.toBe(run(5));
  });

  it('会話や待ち合わせの途中で人を入れ替えても、残された人が止まらない', () => {
    const garden = new Garden(worldOf('village'), castOf('village'), 2);
    for (let i = 0; i < DAY; i++) {
      garden.step();
      if (i % 60 === 0) {
        const gone = garden.talks[0]?.a ?? garden.residents.find((r) => r.target) ?? garden.residents[0]!;
        garden.remove(gone.id);
        expect(garden.talks.some((t) => t.a === gone || t.b === gone)).toBe(false);
        expect(garden.residents.some((r) => r.target === gone)).toBe(false);
        garden.add(gone.id);
      }
    }
    expect(garden.residents).toHaveLength(22);
    expect(garden.residents.every((r) => garden.tick - r.since < 1200)).toBe(true);
  });

  it('時刻を止めても暮らしは続き、夜は星を見て、昼は見ない', () => {
    const seen = (hour: number) => { const g = new Garden(worldOf('common'), castOf('common'), 7); g.fixedHour = hour; let stars = false; for (let i = 0; i < DAY; i++) { g.step(); stars ||= g.residents.some((r) => r.act === 'stars'); } expect(g.hour).toBe(hour); return stars; };
    expect([seen(12), seen(22)]).toEqual([false, true]);
  });
});

describe('せりふ', () => {
  it('話しぶりと好みのIDは台帳にあり、好みの場所はその人の住処にもある', () => {
    for (const id of TONED_IDS) expect(DRAWN, id).toContain(id);
    expect(new Set(TONED_IDS).size).toBe(TONED_IDS.length);
    const missing = DRAWN.filter((id) => { const at = hauntOf(id); return at && !worldOf(homeOf(id)!).places.some((p) => p.id === at); });
    expect(missing).toEqual([]);
  });

  it('せりふは空でなく、吹き出しに収まる長さで、2人だけの会話は鍵の順に並ぶ', () => {
    const texts = [...Object.values(LINES).flatMap(({ bye, ...topics }) => [bye, ...Object.values(topics).flat()]), ...Object.values(PAIRS).flat(2).map(([, ja, en]) => [ja, en] as const)];
    for (const [ja, en] of texts) {
      expect(ja.length, ja).toBeGreaterThan(1);
      expect(ja.length, ja).toBeLessThanOrEqual(22);
      expect(en.length, en).toBeLessThanOrEqual(52);
    }
    for (const key of Object.keys(PAIRS)) {
      const [a, b] = key.split('|') as [string, string];
      expect(pairKey(b, a)).toBe(key);
      expect(DRAWN).toEqual(expect.arrayContaining([a, b]));
    }
    expect(toneOf('ext-001')).toBe('mute');
    for (const { topic } of Object.values(DOINGS)) expect(LINES.casual[topic]).toHaveLength(2);
  });

  it('手に持つ絵は、していることの一覧にあるものだけ', () => {
    for (const id of icons().keys()) expect(Object.keys(DOINGS)).toContain(id);
  });
});
