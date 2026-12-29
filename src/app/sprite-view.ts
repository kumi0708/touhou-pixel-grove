import { hashString } from '../engine/prng.ts';
import { CELL, type Direction } from '../engine/types.ts';
import { engine, scheduler } from './context.ts';
import { h } from './dom.ts';
import { onSettings, settings } from './settings.ts';

/** カードや一覧で使う、操作のない動くプレビュー。開始位置はIDから決めて同期を避ける。 */
export function spriteView(options: {
  assetId: string; motion?: string; label: string; class?: string; direction?: Direction; seed?: string;
}): { canvas: HTMLCanvasElement; setMotion: (motion: string) => void; destroy: () => void } {
  const canvas = h('canvas', { width: CELL, height: CELL, class: `sprite ${options.class ?? ''}`, role: 'img', 'aria-label': options.label });
  const ctx = canvas.getContext('2d')!;
  const offset = hashString(options.seed ?? options.assetId);
  let motion = options.motion ?? 'idle';
  let frame = 0;
  const reset = () => { frame = offset % engine.clip(options.assetId, motion).frames; };
  const draw = () => {
    const clip = engine.clip(options.assetId, motion);
    // 1回動作は間を置いて繰り返す
    const cycle = clip.loop ? clip.frames : clip.frames + 10;
    engine.render(ctx, { assetId: options.assetId, motion, frame: frame % cycle, direction: options.direction ?? 'east', seed: 1, showFx: settings.showFx });
  };
  const client = { element: canvas as Element, rate: settings.motion ? 1 : 0, phase: (offset % 5) / 5, tick: (steps: number) => { frame += steps; draw(); } };
  reset();
  draw();
  const remove = scheduler.add(client);
  const off = onSettings(() => { client.rate = settings.motion ? 1 : 0; scheduler.wake(); draw(); });
  return {
    canvas,
    setMotion: (next) => { motion = next; reset(); draw(); },
    destroy: () => { remove(); off(); },
  };
}
