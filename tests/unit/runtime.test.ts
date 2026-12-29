import { describe, expect, it, vi } from 'vitest';
import { Animator, stateOf } from '../../src/engine/animator.ts';
import { FrameCache } from '../../src/engine/cache.ts';
import { LayerPainter } from '../../src/engine/layer.ts';
import { limitChain } from '../../src/engine/motion.ts';
import { Palette } from '../../src/engine/palette.ts';
import { PixelBuffer } from '../../src/engine/pixel-buffer.ts';
import { SpriteEngine } from '../../src/engine/renderer.ts';
import { Scheduler } from '../../src/engine/scheduler.ts';
import { href, parseHash } from '../../src/app/router.ts';
import { PACKS, createEngine, input } from '../helpers/fixtures.ts';

const clips = PACKS[0]!.clips;

describe('状態機械', () => {
  it('動作を状態に分類する', () => {
    expect(['idle', 'walk', 'fly', 'attack', 'hurt', 'custom:kindle'].map(stateOf)).toEqual(['idle', 'locomotion', 'airborne', 'action', 'reaction', 'action']);
  });

  it('1回動作は最後まで再生し、完了後に待機へ戻る', () => {
    const a = new Animator(clips);
    expect(a.request('attack')).toBe(true);
    const events = a.advance(11).map((e) => e.name);
    expect(a.motion).toBe('attack');
    expect(events).toContain('impact');
    expect(events.at(-1)).toBe('done');
    a.advance(1);
    expect(a.motion).toBe('idle');
  });

  it('1回動作中の要求は1件だけ予約し、被弾は割り込む', () => {
    const a = new Animator(clips);
    a.request('cast');
    a.advance(3);
    expect(a.request('walk')).toBe(false);
    expect(a.request('jump')).toBe(false);
    expect(a.queued).toBe('jump');
    a.advance(15);
    expect(a.motion).toBe('jump');
    expect(a.request('hurt')).toBe(true);
    expect(a.state).toBe('reaction');
    expect(a.request('hurt')).toBe(false);
  });

  it('ループ動作は即座に切り替わり、同じ動作の要求で巻き戻らない', () => {
    const a = new Animator(clips);
    a.request('walk');
    a.advance(5);
    a.request('walk');
    expect(a.frame).toBe(5);
    a.advance(8);
    expect([a.frame, a.elapsed]).toEqual([5, 13]);
    expect(a.request('run')).toBe(true);
    expect(a.frame).toBe(0);
  });

  it('繰り返し設定とシークが効く', () => {
    const a = new Animator(clips);
    a.loopOneShots = true;
    a.seek('attack', 11);
    a.advance(1);
    expect([a.motion, a.frame]).toEqual(['attack', 0]);
    a.seek('walk', 999);
    expect(a.frame).toBe(7);
    a.seek('walk', Number.NaN);
    expect(a.frame).toBe(0);
    expect(() => a.seek('missing')).toThrow();
  });

  it('まとめて進めても途中のイベントを落とさない', () => {
    const one = new Animator(clips), many = new Animator(clips);
    one.request('run');
    many.request('run');
    const a = Array.from({ length: 20 }, () => one.advance(1)).flat();
    expect(many.advance(20)).toEqual(a);
    expect(a.map((e) => e.name)).toEqual(expect.arrayContaining(['footL', 'footR']));
  });
});

describe('共有スケジューラ', () => {
  function clock() {
    let time = 0, hidden = false, queued: ((t: number) => void) | null = null, id = 0;
    const s = new Scheduler({ now: () => time, hidden: () => hidden, raf: (cb) => { queued = cb; return ++id; }, caf: () => { queued = null; } });
    return {
      s, hide: (v: boolean) => { hidden = v; },
      run: (ms: number, step = 1000 / 60) => { for (let t = 0; t < ms - 1e-6; t += step) { time += step; const cb = queued; queued = null; cb?.(time); } },
      idle: () => queued === null,
    };
  }

  it('描画60fpsでも素材は12fpsで進み、30分間ずれない', () => {
    const c = clock();
    let frames = 0;
    c.s.add({ tick: (n) => { frames += n; } });
    c.run(30 * 60 * 1000);
    expect(Math.abs(frames - 30 * 60 * 12)).toBeLessThanOrEqual(1);
    expect(c.s.stats.renderFps).toBeCloseTo(60, 0);
    expect(c.s.stats.spriteFps).toBeCloseTo(12, 0);
  });

  it('倍率が効き、すべて止まると rAF も止まる', () => {
    const c = clock();
    let frames = 0;
    const client = { rate: 2, tick: (n: number) => { frames += n; } };
    const remove = c.s.add(client);
    c.run(1000);
    expect(Math.abs(frames - 24)).toBeLessThanOrEqual(1);
    client.rate = 0;
    c.run(100);
    expect(c.idle()).toBe(true);
    expect(c.s.running).toBe(false);
    client.rate = 1;
    c.s.wake();
    expect(c.s.running).toBe(true);
    remove();
    expect(c.s.size).toBe(0);
  });

  it('タブが隠れている間は止まり、戻っても早送りしない', () => {
    const c = clock();
    const tick = vi.fn();
    c.s.add({ tick });
    c.run(500);
    const before = tick.mock.calls.length;
    c.hide(true);
    c.run(60_000);
    expect(tick.mock.calls.length).toBe(before);
    c.hide(false);
    c.s.wake();
    c.run(17);
    const jumped = tick.mock.calls.slice(before).reduce((n, [v]) => n + v, 0);
    expect(jumped).toBeLessThanOrEqual(3);
  });
});

describe('キャッシュ', () => {
  it('上限を超えず、使われていないものから捨てる', () => {
    const cache = new FrameCache(300);
    const item = () => new Uint8ClampedArray(100);
    for (const k of ['a', 'b', 'c']) cache.set(k, item());
    cache.get('a');
    cache.set('d', item());
    expect(cache.bytes).toBe(300);
    expect(cache.get('b')).toBeUndefined();
    expect(cache.get('a')).toBeDefined();
    expect(cache.evictions).toBe(1);
    cache.set('big', new Uint8ClampedArray(400));
    expect(cache.bytes).toBe(300);
  });

  it('全素材・全動作・全方向を描いても上限を守る', () => {
    const limit = 2 * 1024 * 1024;
    const engine = new SpriteEngine(PACKS, limit);
    for (const p of PACKS) for (const m of Object.keys(p.clips)) for (const direction of ['east', 'west'] as const) {
      for (let f = 0; f < p.clips[m]!.frames; f++) engine.frame(input(p.assetId, m, f, { direction }));
    }
    expect(engine.cache.bytes).toBeLessThanOrEqual(limit);
    expect(engine.cache.evictions).toBeGreaterThan(0);
  });
});

describe('小さな部品', () => {
  it('範囲外への描画は捨てて数える', () => {
    const b = new PixelBuffer(4, 4);
    b.set(-1, 0, 1);
    b.set(4, 4, 1);
    b.set(0, 0, 1);
    expect([b.countOpaque(), b.clipped]).toEqual([1, 2]);
  });

  it('鎖の節は上限より離れない', () => {
    const chain = limitChain([{ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 10, y: 20 }], 4);
    for (let i = 1; i < chain.length; i++) expect(Math.hypot(chain[i]!.x - chain[i - 1]!.x, chain[i]!.y - chain[i - 1]!.y)).toBeLessThanOrEqual(4.0001);
  });

  it('URLを往復でき、壊れたURLでも例外にならない', () => {
    const r = parseHash(href('entry', 'original-tomori', { m: 'custom:kindle', f: '3' }));
    expect([r.name, r.id, r.params.get('m'), r.params.get('f')]).toEqual(['entry', 'original-tomori', 'custom:kindle', '3']);
    expect(parseHash('').name).toBe('');
    expect(parseHash('#/entry/%E0%A4%A').id).toBe('%E0%A4%A');
  });

  it('未登録の素材と動作、IDの重複を拒否する', () => {
    const engine = createEngine();
    expect(() => engine.compose(input('nobody', 'idle', 0))).toThrow('未登録');
    expect(() => engine.compose(input('original-tomori', 'dance', 0))).toThrow('未登録');
    expect(() => engine.register(PACKS[0]!)).toThrow('重複');
  });
});

describe('立方体の粒', () => {
  it('左右を反転しても、左上が明るく右下が暗い', () => {
    const palette = new Palette({ materials: { cube: ['#000000', '#222222', '#666666', '#aaaaaa', '#ffffff'] }, colors: {} });
    const { d, m, l, h } = palette.material('cube');
    for (const mirror of [false, true]) {
      const painter = new LayerPainter();
      painter.begin(palette, mirror);
      painter.block(10, 20, 4, 'cube');
      const x = mirror ? 95 - 13 : 10, rows = [0, 1, 2, 3].map((v) => [0, 1, 2, 3].map((u) => painter.buffer.get(x + u, 20 + v)));
      expect(rows, String(mirror)).toEqual([[h, l, l, m], [l, m, m, d], [l, m, m, d], [m, d, d, d]]);
    }
  });

  it('奥行きは上面が明るく、側面は光の当たる向きで明るさが変わる', () => {
    const palette = new Palette({ materials: { cube: ['#000000', '#222222', '#666666', '#aaaaaa', '#ffffff'] }, colors: {} });
    const { d, l, h } = palette.material('cube');
    for (const mirror of [false, true]) {
      const painter = new LayerPainter();
      painter.begin(palette, mirror);
      painter.solid(2, () => painter.block(10, 20, 4, 'cube'));
      const at = (x: number, y: number) => painter.buffer.get(mirror ? 95 - x : x, y);
      expect(at(12, 19)).toBe(h);
      expect(at(14, 20)).toBe(mirror ? l : d);
      expect(at(9, 20)).toBe(0);
    }
  });
});
