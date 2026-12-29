import type { Clip } from '../motion.ts';

/** 共通クリップを土台に、素材ごとの差分だけを上書きする。tracks はチャンネル単位で置き換える。 */
export function derive(base: Clip, patch: Partial<Omit<Clip, 'tracks'>> & { tracks?: Clip['tracks'] }): Clip {
  return { ...base, ...patch, tracks: { ...base.tracks, ...patch.tracks } };
}
