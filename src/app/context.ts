import { RightsGate } from '../catalog/rights.ts';
import { PACKS, RIGHTS } from '../characters/registry.ts';
import { SpriteEngine } from '../engine/renderer.ts';
import { Scheduler } from '../engine/scheduler.ts';
import { MOTION_IDS } from '../engine/types.ts';
import { Exporter } from '../export/exporter.ts';

/** アプリ全体で1つだけ持つエンジン・時計・権利判定。 */
export const gate = new RightsGate(RIGHTS);
export const engine = new SpriteEngine(PACKS.filter((p) => gate.allows(p.assetId, 'preview')));
export const scheduler = new Scheduler();
export const exporter = new Exporter(engine, gate);

/** 共通10モーションと固有クリップ1つ以上が揃っているか。 */
export function motionsComplete(assetId: string): boolean {
  if (!engine.has(assetId)) return false;
  const ids = Object.keys(engine.pack(assetId).clips);
  return MOTION_IDS.every((m) => ids.includes(m)) && ids.some((m) => m.startsWith('custom:'));
}
