import { FPS } from './types.ts';

export type SchedulerClient = {
  /** 経過フレーム数を受け取って描画する */
  tick: (steps: number) => void;
  /** 再生倍率。0で停止 */
  rate?: number;
  /** 0..1 の更新位相。多数を並べたとき、描画が同じ瞬間に集中しないようにずらす */
  phase?: number;
  /** IntersectionObserver の対象。省略時は常に可視とみなす */
  element?: Element;
};

type Entry = SchedulerClient & { visible: boolean; carry: number };

export type SchedulerEnv = {
  now: () => number;
  raf: (cb: (t: number) => void) => number;
  caf: (id: number) => void;
  hidden: () => boolean;
};

/** 長い停止の後にまとめて進める上限（秒）。復帰直後の早送りを防ぐ */
const MAX_DELTA = 0.25;

/** 全プレビューで1本だけ持つ時計。不可視の対象とタブ非表示中は一切処理しない。 */
export class Scheduler {
  private readonly env: SchedulerEnv;
  private readonly entries = new Set<Entry>();
  private readonly byElement = new Map<Element, Entry>();
  private readonly observer: IntersectionObserver | null;
  private handle = 0;
  private last = 0;
  readonly stats = { renderFps: 0, spriteFps: 0, visible: 0, ticks: 0 };
  private windowStart = 0;
  private windowFrames = 0;
  private windowTicks = 0;

  constructor(env: Partial<SchedulerEnv> = {}) {
    this.env = {
      now: () => performance.now(),
      raf: (cb) => requestAnimationFrame(cb),
      caf: (id) => cancelAnimationFrame(id),
      hidden: () => typeof document !== 'undefined' && document.hidden,
      ...env,
    };
    this.observer = typeof IntersectionObserver === 'undefined' ? null : new IntersectionObserver((list) => {
      for (const change of list) {
        const entry = this.byElement.get(change.target);
        if (entry) entry.visible = change.isIntersecting;
      }
      this.wake();
    }, { rootMargin: '48px' });
    if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => this.wake());
  }

  add(client: SchedulerClient): () => void {
    const entry: Entry = Object.assign(client, { visible: !client.element || !this.observer, carry: client.phase ?? 0 });
    this.entries.add(entry);
    if (client.element && this.observer) {
      this.byElement.set(client.element, entry);
      this.observer.observe(client.element);
    }
    this.wake();
    return () => {
      this.entries.delete(entry);
      if (client.element) {
        this.byElement.delete(client.element);
        this.observer?.unobserve(client.element);
      }
    };
  }

  get running(): boolean {
    return this.handle !== 0;
  }

  get size(): number {
    return this.entries.size;
  }

  private active(): boolean {
    if (this.env.hidden()) return false;
    for (const e of this.entries) if (e.visible && (e.rate ?? 1) > 0) return true;
    return false;
  }

  /** 再生倍率を変えた後などに呼ぶ。動かす対象がなければ rAF 自体を止める。 */
  wake(): void {
    if (this.handle === 0 && this.active()) {
      this.last = this.windowStart = this.env.now();
      this.windowFrames = this.windowTicks = 0;
      this.handle = this.env.raf(this.loop);
    }
  }

  private readonly loop = (): void => {
    this.handle = 0;
    if (!this.active()) {
      this.stats.visible = this.stats.renderFps = this.stats.spriteFps = 0;
      return;
    }
    const now = this.env.now();
    const dt = Math.min(MAX_DELTA, Math.max(0, (now - this.last) / 1000));
    this.last = now;
    let visible = 0;
    for (const e of this.entries) {
      const rate = e.rate ?? 1;
      if (!e.visible || rate <= 0) continue;
      visible++;
      e.carry += dt * FPS * rate;
      // 浮動小数の誤差で1フレーム遅れるのを防ぐ
      const steps = Math.floor(e.carry + 1e-9);
      if (steps > 0) {
        e.carry = Math.max(0, e.carry - steps);
        e.tick(steps);
        this.stats.ticks++;
        this.windowTicks++;
      }
    }
    this.stats.visible = visible;
    this.windowFrames++;
    const span = now - this.windowStart;
    if (span >= 1000) {
      this.stats.renderFps = (this.windowFrames * 1000) / span;
      this.stats.spriteFps = visible ? (this.windowTicks * 1000) / span / visible : 0;
      this.windowStart = now;
      this.windowFrames = this.windowTicks = 0;
    }
    this.handle = this.env.raf(this.loop);
  };
}
