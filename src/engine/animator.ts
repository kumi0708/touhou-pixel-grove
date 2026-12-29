import { describeClip, type Clip } from './motion.ts';
import type { Direction } from './types.ts';

export type AnimState = 'idle' | 'locomotion' | 'airborne' | 'action' | 'reaction';

export function stateOf(motion: string): AnimState {
  if (motion === 'idle') return 'idle';
  if (motion === 'walk' || motion === 'run') return 'locomotion';
  if (motion === 'jump' || motion === 'fly') return 'airborne';
  if (motion === 'hurt') return 'reaction';
  return 'action';
}

export type AnimatorEvent = { motion: string; frame: number; name: string };

/**
 * idle を基点にした状態機械。
 *  - ループ動作（idle / 移動 / 飛行）はいつでも切り替えられる
 *  - one-shot は最後まで再生する。途中の要求は1件だけ予約し、完了時に移る
 *  - reaction だけは one-shot を中断できる
 */
export class Animator {
  private readonly clips: Record<string, Clip>;
  private readonly direction: Direction;
  motion = 'idle';
  frame = 0;
  /** 現在の動作に入ってからの累計フレーム（root motionの計算用） */
  elapsed = 0;
  queued: string | null = null;
  /** true なら one-shot も繰り返す */
  loopOneShots = false;

  constructor(clips: Record<string, Clip>, direction: Direction = 'east') {
    this.clips = clips;
    this.direction = direction;
  }

  get state(): AnimState {
    return stateOf(this.motion);
  }

  get clip(): Clip {
    return this.clips[this.motion]!;
  }

  /** 受理して即座に切り替えたら true、予約に回したら false。 */
  request(motion: string): boolean {
    if (!this.clips[motion]) throw new Error(`未登録のモーション: ${motion}`);
    const interruptible = this.clip.loop || (stateOf(motion) === 'reaction' && this.state !== 'reaction');
    if (!interruptible) {
      this.queued = motion;
      return false;
    }
    if (motion === this.motion && this.clip.loop) return true;
    this.enter(motion);
    return true;
  }

  /** 状態遷移を通さずに、任意の動作とフレームへ直接移る（図鑑のシーク用）。 */
  seek(motion: string, frame = 0): void {
    if (!this.clips[motion]) throw new Error(`未登録のモーション: ${motion}`);
    this.enter(motion);
    this.frame = this.elapsed = Math.max(0, Math.min(this.clip.frames - 1, Math.floor(frame) || 0));
  }

  private enter(motion: string): void {
    this.motion = motion;
    this.frame = 0;
    this.elapsed = 0;
    this.queued = null;
  }

  /** 現在フレームのイベント名。 */
  eventsAt(frame = this.frame): string[] {
    return describeClip(this.clip, this.direction).events[frame] ?? [];
  }

  /** steps フレーム進め、通過した全フレームのイベントを順に返す。 */
  advance(steps = 1): AnimatorEvent[] {
    const out: AnimatorEvent[] = [];
    for (let i = 0; i < steps; i++) {
      const clip = this.clip;
      if (this.frame + 1 < clip.frames) {
        this.frame++;
        this.elapsed++;
      } else if (clip.loop || (this.loopOneShots && !this.queued)) {
        this.frame = 0;
        this.elapsed++;
      } else {
        this.enter(this.queued ?? 'idle');
      }
      for (const name of this.eventsAt()) out.push({ motion: this.motion, frame: this.frame, name });
    }
    return out;
  }
}
