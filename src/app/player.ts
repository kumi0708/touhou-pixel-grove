import { Animator, type AnimatorEvent } from '../engine/animator.ts';
import { CELL, type Direction } from '../engine/types.ts';
import { engine, scheduler } from './context.ts';
import { h } from './dom.ts';
import { onSettings, settings } from './settings.ts';

/** 詳細画面とモーション検証で使う、停止・シークのできる再生器。 */
export class Player {
  readonly assetId: string;
  readonly canvas: HTMLCanvasElement;
  readonly animator: Animator;
  direction: Direction;
  playing = settings.motion;
  /** フレームが変わるたびに呼ばれる */
  onFrame: (events: AnimatorEvent[]) => void = () => {};
  onPlayState: () => void = () => {};
  private readonly ctx: CanvasRenderingContext2D;
  private readonly client: { element: Element; rate: number; tick: (steps: number) => void };
  private readonly remove: () => void;
  private readonly off: () => void;
  private motionSetting = settings.motion;

  constructor(assetId: string, motion: string, frame: number, direction: Direction) {
    this.assetId = assetId;
    this.direction = direction;
    this.animator = new Animator(engine.pack(assetId).clips, direction);
    this.animator.loopOneShots = true;
    this.animator.seek(motion, frame);
    this.canvas = h('canvas', { width: CELL, height: CELL, class: 'sprite', role: 'img' });
    this.ctx = this.canvas.getContext('2d')!;
    this.client = { element: this.canvas, rate: 0, tick: (steps) => { const events = this.animator.advance(steps); this.draw(events); } };
    this.remove = scheduler.add(this.client);
    this.off = onSettings(() => {
      if (this.motionSetting !== settings.motion) {
        this.motionSetting = settings.motion;
        this.setPlaying(settings.motion);
      }
      this.sync();
      this.draw();
    });
    this.sync();
  }

  private sync(): void {
    this.client.rate = this.playing ? settings.speed : 0;
    scheduler.wake();
  }

  draw(events: AnimatorEvent[] = []): void {
    const { motion, frame } = this.animator;
    engine.render(this.ctx, { assetId: this.assetId, motion, frame, direction: this.direction, seed: 1, showFx: settings.showFx });
    this.onFrame(events);
  }

  setPlaying(value: boolean): void {
    this.playing = value;
    this.sync();
    this.onPlayState();
  }

  seek(motion: string, frame = 0): void {
    this.animator.seek(motion, frame);
    this.draw();
  }

  step(delta: number): void {
    this.setPlaying(false);
    const n = this.animator.clip.frames;
    this.seek(this.animator.motion, (this.animator.frame + delta + n) % n);
  }

  destroy(): void {
    this.remove();
    this.off();
  }
}

/** Space で再生/停止、←→ でコマ送り。入力欄の操作は横取りしない。 */
export function bindKeys(player: Player): () => void {
  const onKey = (e: KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const target = e.target as HTMLElement;
    if (target.closest('input, select, textarea')) return;
    if (e.key === ' ' && !target.closest('button, a')) player.setPlaying(!player.playing);
    else if (e.key === 'ArrowRight') player.step(1);
    else if (e.key === 'ArrowLeft') player.step(-1);
    else return;
    e.preventDefault();
  };
  document.addEventListener('keydown', onKey);
  return () => document.removeEventListener('keydown', onKey);
}
