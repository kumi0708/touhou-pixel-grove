import { createRng, hashString } from '../engine/prng.ts';
import type { Point } from '../engine/types.ts';
import { hauntOf, LINES, MUTE, pairKey, PAIRS, toneOf } from './voices.ts';
import type { ActId, Need, Place, Spot, Text, Topic, World } from './world.ts';

/** 1日の長さ。12fpsで4分 */
export const DAY = 2880;
/** 1コマで進む距離。歩く動作の歩幅と同じなので、足が滑らない */
export const PACE = 3;
/** 同時に開く会話の数。吹き出しが読める範囲に抑える */
export const MAX_TALKS = 4;

export type Talk = { a: Resident; b: Resident; lines: { who: Resident; text: Text }[]; at: number; since: number };
export type Resident = {
  id: string; x: number; y: number; facing: 'east' | 'west';
  act: ActId; moving: boolean; since: number; until: number;
  needs: Record<Need, number>;
  talk: Talk | null;
  friends: Map<string, number>;
  /** 会いに来る人を待っている間は、その場を離れない */
  awaited: number;
  path: Point[]; place: Place | null; spot: Spot | null; target: Resident | null; quietUntil: number;
};
export type GardenEvent =
  | { kind: 'line'; hour: number; who: string; to: string; text: Text }
  | { kind: 'act'; hour: number; who: string; act: ActId };

const DECAY: Record<Need, number> = { food: 1 / (DAY * 0.45), rest: 1 / (DAY * 0.9), social: 1 / (DAY * 0.14), fun: 1 / (DAY * 0.3) };
const NEEDS = Object.keys(DECAY) as Need[];
const near = (a: Point, b: Point) => Math.hypot(a.x - b.x, (a.y - b.y) * 1.4);
const inHours = (hour: number, [from, to]: readonly [number, number]) => (hour >= from && hour < to) || hour + 24 < to;

/** 箱庭の暮らし。種とコマ数だけで決まり、画面や時計には依存しない。 */
export class Garden {
  readonly world: World;
  readonly residents: Resident[] = [];
  readonly events: GardenEvent[] = [];
  talks: Talk[] = [];
  tick = 0;
  /** 指定すると、その時刻のまま進まない */
  fixedHour: number | null = null;
  private readonly rng: () => number;
  private readonly startHour: number;

  constructor(world: World, cast: readonly string[], seed: number, startHour = 8) {
    this.world = world;
    this.startHour = startHour;
    this.rng = createRng(seed);
    for (const id of cast) this.add(id);
  }

  get hour(): number {
    return this.fixedHour ?? (this.startHour + (this.tick / DAY) * 24) % 24;
  }

  find(id: string): Resident | undefined {
    return this.residents.find((r) => r.id === id);
  }

  /** 家の中にいて見えない */
  hidden(r: Resident): boolean {
    return r.act === 'sleep' && !r.moving;
  }

  add(id: string): Resident {
    const known = this.find(id);
    if (known) return known;
    const at = this.freePoint(null) ?? this.world.points[0]!;
    const r: Resident = {
      id, x: at.x, y: at.y, facing: this.rng() < 0.5 ? 'east' : 'west', act: 'rest', moving: false, since: this.tick, until: this.tick + Math.floor(this.rng() * 24),
      needs: { food: 0.4 + this.rng() * 0.6, rest: 0.5 + this.rng() * 0.5, social: this.rng() * 0.8, fun: this.rng() * 0.8 },
      talk: null, friends: new Map(), awaited: 0, path: [], place: null, spot: null, target: null, quietUntil: 0,
    };
    this.residents.push(r);
    return r;
  }

  remove(id: string): void {
    const r = this.find(id);
    if (!r) return;
    if (r.talk) this.endTalk(r.talk);
    for (const other of this.residents) if (other.target === r) this.stop(other);
    if (r.target) r.target.awaited = 0;
    this.residents.splice(this.residents.indexOf(r), 1);
  }

  step(): void {
    this.tick++;
    for (const r of this.residents) {
      for (const n of NEEDS) r.needs[n] = Math.max(0, r.needs[n] - DECAY[n]);
      if (r.talk) continue;
      if (r.moving) this.walk(r);
      else if (this.tick >= r.until && this.tick >= r.awaited) this.decide(r);
      else if (r.place) for (const [n, v] of Object.entries(r.place.gives) as [Need, number][]) r.needs[n] = Math.min(1, r.needs[n] + v / 200);
    }
    for (const talk of [...this.talks]) this.advance(talk);
    if (this.tick % 12 === 0) this.neighbours();
  }

  private push(event: GardenEvent): void {
    this.events.push(event);
    if (this.events.length > 60) this.events.shift();
  }

  private begin(r: Resident, act: ActId, length: number): void {
    r.act = act;
    r.moving = false;
    r.path = [];
    r.since = this.tick;
    r.until = this.tick + Math.round(length);
  }

  private stop(r: Resident): void {
    if (r.target) r.target.awaited = 0;
    r.target = r.place = r.spot = null;
    this.begin(r, 'rest', 18 + this.rng() * 30);
  }

  private walk(r: Resident): void {
    let left = PACE;
    while (left > 0 && r.path.length) {
      const to = r.path[0]!, dx = to.x - r.x, dy = to.y - r.y, d = Math.hypot(dx, dy);
      if (Math.abs(dx) > 1) r.facing = dx > 0 ? 'east' : 'west';
      if (d <= left) { r.x = to.x; r.y = to.y; r.path.shift(); left -= d; }
      else { r.x += (dx / d) * left; r.y += (dy / d) * left; left = 0; }
    }
    if (r.path.length) return;
    const other = r.target;
    if (other) {
      r.target = null;
      other.awaited = 0;
      this.begin(r, 'rest', 40);
      if (near(r, other) < 130 && this.canTalk(other) && this.roomToTalk(r, other)) this.startTalk(r, other);
      return;
    }
    if (r.spot) r.facing = r.spot.facing;
    this.begin(r, r.act, r.act === 'stroll' ? 24 + this.rng() * 60 : r.act === 'sleep' ? 260 + this.rng() * 160 : 130 + this.rng() * 170);
    if (r.act !== 'stroll') this.push({ kind: 'act', hour: this.hour, who: r.id, act: r.act });
  }

  /** 足りないもの、時間帯、好みから、次にすることを選ぶ。 */
  private decide(r: Resident): void {
    const { hour } = this, last = r.act;
    let best = 0.25 + this.rng() * 0.35, choice: (() => boolean) | null = null;
    const offer = (score: number, go: () => boolean) => { if (score > best) { best = score; choice = go; } };
    const asleep = this.residents.filter((o) => o.act === 'sleep').length, beds = Math.max(1, Math.floor(this.residents.length / 4));
    for (const place of this.world.places) {
      const open = inHours(hour, place.hours);
      if ((place.strict && !open) || (place.id === 'sleep' && asleep >= beds)) continue;
      const free = place.spots.filter((s) => !this.residents.some((o) => o !== r && (o.spot === s || (place.id !== 'sleep' && this.crowds(o, s)))));
      if (!free.length) continue;
      const spot = free.reduce((a, b) => (near(r, a) <= near(r, b) ? a : b));
      let score = this.rng() * 0.35 + (open ? 0.2 : -0.25) + (hauntOf(r.id) === place.id ? 0.3 : 0) - near(r, spot) / 2600 - (last === place.id ? 0.6 : 0);
      for (const [n, v] of Object.entries(place.gives) as [Need, number][]) score += (1 - r.needs[n]) * v;
      offer(score, () => this.go(r, place.id, spot, place, spot));
    }
    if (this.talks.length < MAX_TALKS) {
      for (const o of this.residents) {
        if (o === r || !this.canTalk(o) || near(r, o) > 520) continue;
        const score = (1 - r.needs.social) * 1.1 + this.rng() * 0.35 + Math.min(0.3, (r.friends.get(o.id) ?? 0) * 0.08) + (PAIRS[pairKey(r.id, o.id)] ? 0.2 : 0) - near(r, o) / 1500;
        offer(score, () => this.visit(r, o));
      }
    }
    if ((choice as (() => boolean) | null)?.()) return;
    const to = this.freePoint(r);
    if (!to || !this.go(r, 'stroll', to)) this.stop(r);
  }

  private go(r: Resident, act: ActId, to: Point, place: Place | null = null, spot: Spot | null = null): boolean {
    const path = this.world.findPath(r, to);
    if (!path) return false;
    Object.assign(r, { act, moving: true, path, place, spot, since: this.tick });
    return true;
  }

  private visit(r: Resident, o: Resident): boolean {
    const side = r.x <= o.x ? -1 : 1;
    for (const s of [side, -side]) for (const dy of [0, 12, -12]) {
      const at = { x: o.x + s * 66, y: o.y + dy };
      if (!this.world.walkable(at.x, at.y) || this.residents.some((x) => x !== r && x !== o && this.crowds(x, at))) continue;
      if (!this.go(r, 'visit', at)) continue;
      r.target = o;
      o.awaited = this.tick + 400;
      return true;
    }
    return false;
  }

  /** その人がいる所、または向かっている所に近すぎるか */
  private crowds(o: Resident, at: Point): boolean {
    return !this.hidden(o) && near(o.path.at(-1) ?? o, at) < 50;
  }

  private freePoint(r: Resident | null): Point | null {
    for (let i = 0; i < 12; i++) {
      const p = this.world.points[Math.floor(this.rng() * this.world.points.length)]!;
      if (r && near(r, p) > 380) continue;
      const clear = (q: Point) => near(q, p) > 62;
      if (this.residents.every((o) => o === r || (clear(o) && (!o.path.length || clear(o.path[o.path.length - 1]!)))) && this.world.places.every((x) => x.spots.every(clear))) return p;
    }
    return null;
  }

  private canTalk(r: Resident): boolean {
    return !r.talk && !r.moving && !this.hidden(r) && this.tick >= r.awaited && this.tick >= r.quietUntil;
  }

  /** 吹き出しが重ならないよう、ほかの会話から離れているか */
  private roomToTalk(a: Resident, b: Resident): boolean {
    if (this.talks.length >= MAX_TALKS) return false;
    const x = (a.x + b.x) / 2, y = (a.y + b.y) / 2;
    return this.talks.every((t) => Math.abs((t.a.x + t.b.x) / 2 - x) > 230 || Math.abs((t.a.y + t.b.y) / 2 - y) > 110);
  }

  /** となりどうしで過ごしている人たちが、話し始める。 */
  private neighbours(): void {
    for (const a of this.residents) {
      if (!this.canTalk(a) || a.needs.social > 0.6) continue;
      const b = this.residents.find((o) => o !== a && this.canTalk(o) && Math.abs(o.x - a.x) >= 54 && near(a, o) < 170);
      if (b && this.roomToTalk(a, b) && this.rng() < 0.35) this.startTalk(a, b);
    }
  }

  private startTalk(a: Resident, b: Resident): void {
    a.facing = a.x <= b.x ? 'east' : 'west';
    b.facing = a.facing === 'east' ? 'west' : 'east';
    const talk: Talk = { a, b, lines: this.compose(a, b), at: 0, since: this.tick };
    a.talk = b.talk = talk;
    this.talks.push(talk);
    this.say(talk);
  }

  private compose(a: Resident, b: Resident): Talk['lines'] {
    const key = pairKey(a.id, b.id), own = PAIRS[key];
    if (own && this.rng() < 0.75) {
      const pair = a.id < b.id ? [a, b] : [b, a];
      return own[Math.floor(this.rng() * own.length)]!.map(([who, ja, en]) => ({ who: pair[who]!, text: [ja, en] }));
    }
    const { hour } = this, place = a.place ?? b.place;
    const topic: Topic = place ? place.topic : hour >= 19 || hour < 5 ? 'night' : this.rng() < 0.55 ? 'meet' : 'rumor';
    const voice = (r: Resident, part: 0 | 1 | 2): { who: Resident; text: Text } => {
      const tone = toneOf(r.id);
      if (tone === 'mute') return { who: r, text: MUTE[Math.floor(this.rng() * MUTE.length)]! };
      return { who: r, text: part === 2 ? LINES[tone].bye : LINES[tone][topic][part] };
    };
    return [voice(a, 0), voice(b, 1), voice(a, 2)];
  }

  private say(talk: Talk): void {
    const { who, text } = talk.lines[talk.at]!;
    talk.since = this.tick;
    this.push({ kind: 'line', hour: this.hour, who: who.id, to: (who === talk.a ? talk.b : talk.a).id, text });
  }

  private advance(talk: Talk): void {
    // 読み終えられる長さだけ見せる
    if (this.tick - talk.since < 26 + talk.lines[talk.at]!.text[0].length * 1.6) return;
    if (++talk.at < talk.lines.length) this.say(talk);
    else this.endTalk(talk);
  }

  private endTalk(talk: Talk): void {
    this.talks = this.talks.filter((t) => t !== talk);
    for (const [r, o] of [[talk.a, talk.b], [talk.b, talk.a]] as const) {
      r.talk = null;
      r.needs.social = Math.min(1, r.needs.social + 0.7);
      r.friends.set(o.id, (r.friends.get(o.id) ?? 0) + 1);
      r.quietUntil = this.tick + 150 + Math.floor(this.rng() * 120);
      r.until = Math.max(r.until, this.tick + 14);
      if (r.spot) r.facing = r.spot.facing;
    }
  }
}

/** 住人の顔ぶれを、種から選ぶ。must は必ず入る。 */
export function pickCast(all: readonly string[], must: readonly string[], count: number, seed: number): string[] {
  const rest = all.filter((id) => !must.includes(id)).sort((a, b) => hashString(`${seed}/${a}`) - hashString(`${seed}/${b}`) || (a < b ? -1 : 1));
  return [...must, ...rest].slice(0, count);
}
