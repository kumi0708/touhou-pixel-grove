import { evaluate, rootDistance } from './motion.ts';
import type { CharacterPack, GroundContact } from './pack.ts';

/** 前進量を加えた接地点（ワールド座標、東向き）。 */
export function worldContacts(pack: CharacterPack, motion: string, elapsed: number): GroundContact[] {
  const clip = pack.clips[motion]!;
  const root = rootDistance(clip, elapsed);
  return (pack.contacts?.(evaluate(clip, elapsed)) ?? []).map((c) => ({ ...c, x: c.x + root }));
}

/** 同じ部位が接地し続けている間の、ワールド座標での最大のずれ(px)。前進しない動作は null。 */
export function plantedSlip(pack: CharacterPack, motion: string): number | null {
  const clip = pack.clips[motion]!;
  if (!clip.rootMotion || !pack.contacts) return null;
  let worst = 0;
  let before = worldContacts(pack, motion, 0);
  // 継ぎ目も見るため2周分を調べる
  for (let f = 1; f <= clip.frames * 2; f++) {
    const now = worldContacts(pack, motion, f);
    for (const c of now) {
      const same = before.find((b) => b.part === c.part);
      if (same) worst = Math.max(worst, Math.abs(same.x - c.x));
    }
    before = now;
  }
  return worst;
}
