import type { FxCue } from './fx.ts';
import { FPS, type Direction, type FrameEvent, type MotionDescription } from './types.ts';

/**
 * ポーズを構成する数値チャンネル。
 *  x,y       : 全身の移動（yは上が負）
 *  crouch    : 足を接地したまま腰を下げる量
 *  lean      : 頭の高さでの前傾px（正が前）
 *  headX/Y   : 頭だけの遅れ・うなずき
 *  aN,bN     : 手前の腕の肩角度・肘角度（度。0が真下、90が前方水平）
 *  aF,bF     : 奥の腕
 *  fNx,fNy   : 手前の足の前後位置・持ち上げ量 / fFx,fFy は奥の足
 *  squash    : 正で潰れ、負で伸びる（非人型の全身変形）
 *  prop      : 持ち物の角度（度）
 *  wind      : 布や髪が後方へ流れる量
 *  flap      : 羽ばたき・葉・プロペラなど付属物の開き
 *  charge    : 溜めの量 0..1 / burst : 解放からの経過 0..1
 *  extra     : 素材固有の自由チャンネル
 */
export const CHANNELS = [
  'x', 'y', 'crouch', 'lean', 'headX', 'headY',
  'aN', 'bN', 'aF', 'bF', 'fNx', 'fNy', 'fFx', 'fFy',
  'squash', 'prop', 'wind', 'flap', 'charge', 'burst', 'extra',
] as const;
export type Channel = (typeof CHANNELS)[number];

export type Face = 'neutral' | 'blink' | 'happy' | 'hurt' | 'focus' | 'surprise' | 'talk';

export type Pose = Record<Channel, number> & {
  face: Face;
  frame: number;
  /** クリップ内の位相 0..1（ループの継ぎ目で連続する） */
  phase: number;
};

export type Wave = {
  channel: Channel;
  amp: number;
  /** 1ループ中の周期数。継ぎ目を保つため整数にする */
  cycles: number;
  /** 0..1 の位相 */
  phase?: number;
};

/** `[frame, value, frame, value, ...]` */
export type Track = readonly number[];

export type Clip = {
  id: string;
  frames: number;
  loop: boolean;
  ease?: 'linear' | 'smooth';
  tracks: Partial<Record<Channel, Track>>;
  waves?: readonly Wave[];
  face?: readonly (readonly [number, Face])[];
  events?: Readonly<Record<number, readonly FrameEvent[]>>;
  /** iフレーム目からi+1フレーム目へ進むときの前進px（root motion） */
  rootMotion?: readonly number[];
  fx?: readonly FxCue[];
  /** 非人型で動きを読み替えている場合の説明 */
  note?: { ja: string; en: string };
};

const smooth = (t: number): number => t * t * (3 - 2 * t);

function sampleTrack(track: Track, frame: number, clip: Clip): number {
  const n = track.length;
  if (n === 0) return 0;
  const first = track[0]!, last = track[n - 2]!;
  let f0: number, v0: number, f1: number, v1: number;
  if (frame < first || frame > last) {
    if (!clip.loop) return frame < first ? track[1]! : track[n - 1]!;
    // ループでは最後のキーから先頭のキーへ補間する
    f0 = last; v0 = track[n - 1]!;
    f1 = first + clip.frames; v1 = track[1]!;
    if (frame < first) frame += clip.frames;
  } else {
    let i = 0;
    while (i + 2 < n && track[i + 2]! <= frame) i += 2;
    f0 = track[i]!; v0 = track[i + 1]!;
    if (i + 2 >= n || f0 === frame) return v0;
    f1 = track[i + 2]!; v1 = track[i + 3]!;
  }
  if (f1 === f0) return v0;
  const t = (frame - f0) / (f1 - f0);
  return v0 + (v1 - v0) * (clip.ease === 'linear' ? t : smooth(t));
}

/** 範囲外のフレーム番号を、ループなら巻き戻し、one-shotなら端で止める。 */
export function resolveFrame(clip: Pick<Clip, 'frames' | 'loop'>, frame: number): number {
  if (clip.loop) return ((frame % clip.frames) + clip.frames) % clip.frames;
  return Math.max(0, Math.min(clip.frames - 1, frame));
}

/** フレーム番号だけからポーズを求める純粋関数。履歴を持たない。 */
export function evaluate(clip: Clip, rawFrame: number): Pose {
  const frame = resolveFrame(clip, rawFrame);
  const phase = frame / clip.frames;
  const pose = { frame, phase, face: 'neutral' } as Pose;
  for (const channel of CHANNELS) {
    const track = clip.tracks[channel];
    pose[channel] = track ? sampleTrack(track, frame, clip) : 0;
  }
  for (const w of clip.waves ?? []) {
    pose[w.channel] += Math.sin((phase * w.cycles + (w.phase ?? 0)) * Math.PI * 2) * w.amp;
  }
  for (const [start, face] of clip.face ?? []) if (frame >= start) pose.face = face;
  return pose;
}

/**
 * 遅れて追従する鎖（髪・布・尾）のずれ。
 * 過去フレームの基準点を引くだけで求めるので、どのフレームから描いても結果が変わらない。
 */
export function followThrough(
  clip: Clip,
  frame: number,
  anchor: (pose: Pose) => { x: number; y: number },
  options: { segments: number; lag: number; gain: number; damping: number; sway?: number; cycles?: number; phase?: number },
): { x: number; y: number }[] {
  const now = evaluate(clip, frame);
  const base = anchor(now);
  const out: { x: number; y: number }[] = [];
  for (let i = 1; i <= options.segments; i++) {
    const past = anchor(evaluate(clip, resolveFrame(clip, frame) - options.lag * i));
    const g = options.gain * options.damping ** (i - 1);
    const rate = i / options.segments;
    const wave = Math.sin((now.phase * (options.cycles ?? 1) - rate * 0.35 + (options.phase ?? 0)) * Math.PI * 2);
    out.push({
      x: (past.x - base.x) * g - now.wind * rate + wave * (options.sway ?? 0) * rate,
      y: (past.y - base.y) * g,
    });
  }
  return out;
}

/** 節の間隔を上限までに抑え、大きく振れたときに鎖が途切れるのを防ぐ。 */
export function limitChain(points: readonly { x: number; y: number }[], maxLink: number): { x: number; y: number }[] {
  const out = points.slice(0, 1);
  for (const p of points.slice(1)) {
    const a = out[out.length - 1]!;
    const d = Math.hypot(p.x - a.x, p.y - a.y);
    out.push(d <= maxLink ? p : { x: a.x + ((p.x - a.x) * maxLink) / d, y: a.y + ((p.y - a.y) * maxLink) / d });
  }
  return out;
}

export function describeClip(clip: Clip, direction: Direction = 'east'): MotionDescription {
  const events: Record<number, string[]> = {};
  for (const [frame, list] of Object.entries(clip.events ?? {})) {
    events[Number(frame)] = list.map((e) => {
      // 西向きでは手前と奥の脚が入れ替わるため、左右の足音も入れ替える
      if (direction !== 'west') return e;
      if (e === 'footL') return 'footR';
      if (e === 'footR') return 'footL';
      return e;
    });
  }
  if (!clip.loop) (events[clip.frames - 1] ??= []).push('done');
  return { frames: clip.frames, fps: FPS, loop: clip.loop, events };
}

/** 1周で進むpx。 */
export function cycleDistance(clip: Clip): number {
  return (clip.rootMotion ?? []).reduce((sum, v) => sum + v, 0);
}

/** 表示フレームまでの累積前進px（周回をまたいでも連続する）。 */
export function rootDistance(clip: Clip, elapsedFrames: number): number {
  const steps = clip.rootMotion;
  if (!steps) return 0;
  const limit = clip.loop ? elapsedFrames : Math.min(elapsedFrames, clip.frames - 1);
  const cycles = Math.floor(limit / clip.frames);
  let d = cycles * cycleDistance(clip);
  for (let i = 0; i < limit - cycles * clip.frames; i++) d += steps[i] ?? 0;
  return d;
}
