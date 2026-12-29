import { describe, expect, it } from 'vitest';
import { characterOfAsset } from '../../src/catalog/catalog.ts';
import { plantedSlip } from '../../src/engine/analysis.ts';
import { cycleDistance, evaluate, rootDistance } from '../../src/engine/motion.ts';
import { PixelBuffer } from '../../src/engine/pixel-buffer.ts';
import { CELL, MOTION_IDS, PIVOT_Y } from '../../src/engine/types.ts';
import { CASES, PACKS, createEngine, createGate, difference, input, islands, shapeKey } from '../helpers/fixtures.ts';

const engine = createEngine();
const FRAMES = { idle: 24, walk: 8, run: 8, jump: 12, fly: 12, attack: 12, cast: 18, hurt: 6, victory: 18, emote: 16 } as const;
/** 綿毛の先は、もともと1画素ずつ離して描いている */
const LOOSE: Record<string, number> = { 'original-watage': 8 };
/** 24×24ドット・3コマの素材（作者の原画と、このプロジェクトで描いた絵）。共通10動作はない */
const isDots = (id: string) => /^(owner|fandot)-/.test(id);
const DRAWN = PACKS.filter((p) => !isDots(p.assetId)), DOTS = PACKS.filter((p) => isDots(p.assetId));
const LOOPS = ['idle', 'walk', 'run', 'fly'];
const all = (assetId: string, motion: string, extra = {}): PixelBuffer[] =>
  Array.from({ length: engine.clip(assetId, motion).frames }, (_, f) => engine.compose(input(assetId, motion, f, extra)));

describe('構成', () => {
  it('構造の異なる検証用キャラクターが5体ある', () => {
    const originals = PACKS.filter((p) => p.assetId.startsWith('original-'));
    expect(originals).toHaveLength(5);
    expect(new Set(originals.map((p) => p.structure.ja)).size).toBe(5);
  });

  it('台帳の人物に結びついた絵は、名前が台帳と一致する', () => {
    const fan = PACKS.filter((p) => p.assetId.startsWith('fanart-'));
    expect(fan).toHaveLength(8);
    for (const p of fan) expect(characterOfAsset(p.assetId)?.nameJa).toBe(p.name.ja);
    expect(PACKS.filter((p) => p.assetId.startsWith('original-')).some((p) => characterOfAsset(p.assetId))).toBe(false);
  });

  it('3コマの絵は原画117件と描き足した51件で、名前が台帳と一致し、書き出せるのは描き足した分だけ', () => {
    expect(DOTS.filter((p) => p.assetId.startsWith('owner-'))).toHaveLength(117);
    expect(DOTS.filter((p) => p.assetId.startsWith('fandot-'))).toHaveLength(51);
    const gate = createGate();
    for (const p of DOTS) {
      expect(characterOfAsset(p.assetId)?.nameJa).toBe(p.name.ja);
      expect(Object.keys(p.clips).slice(0, 2)).toEqual(['idle', 'custom:wave']);
      for (const m of Object.keys(p.clips)) if (m !== 'idle') expect(p.customNames[m]).toBeTruthy();
      expect([gate.allows(p.assetId, 'preview'), gate.allows(p.assetId, 'export')]).toEqual([true, p.assetId.startsWith('fandot-')]);
    }
  });

  it.each(DRAWN.map((p) => [p.assetId, p] as const))('%s は共通10モーションの規格と固有クリップを満たす', (_, pack) => {
    for (const m of MOTION_IDS) {
      expect(pack.clips[m]!.frames, m).toBe(FRAMES[m]);
      expect(pack.clips[m]!.loop, m).toBe(LOOPS.includes(m));
    }
    const custom = Object.keys(pack.clips).filter((m) => m.startsWith('custom:'));
    expect(custom.length).toBeGreaterThanOrEqual(1);
    for (const m of custom) expect(pack.customNames[m]).toBeTruthy();
  });

  it.each(DRAWN.map((p) => [p.assetId] as const))('%s の色数は目安の範囲に収まる', (id) => {
    const used = new Set<number>();
    for (const m of Object.keys(engine.pack(id).clips)) for (const b of all(id, m, { showFx: false })) for (const v of b.data) if (v) used.add(v);
    expect(used.size).toBeGreaterThanOrEqual(16);
    expect(used.size).toBeLessThanOrEqual(40);
  });

  it.each(PACKS.filter((p) => p.proportions).map((p) => [p.assetId, p.proportions!] as const))('%s は2頭身', (id, p) => {
    const head = p.neck - p.headTop, body = p.ground - p.neck;
    expect(head / body).toBeGreaterThan(0.85);
    expect(head / body).toBeLessThan(1.2);
    expect(p.ground - p.headTop).toBeGreaterThanOrEqual(48);
    expect(p.ground - p.headTop).toBeLessThanOrEqual(64);
    expect(engine.compose(input(id, 'idle', 0, { showFx: false })).bounds()!.y1).toBeGreaterThanOrEqual(PIVOT_Y - 1);
  });
});

describe.each(CASES)('%s / %s', (id, motion) => {
  const clip = engine.clip(id, motion);
  const east = all(id, motion, { showFx: false });
  const west = all(id, motion, { showFx: false, direction: 'west' });

  it('全フレームに絵があり、本体がセルの端で切れない', () => {
    for (const [f, b] of [...east, ...west].entries()) {
      const r = b.bounds();
      expect(r, `frame ${f}`).not.toBeNull();
      expect(b.countOpaque()).toBeGreaterThan(400);
      expect(b.clipped, `frame ${f} 見切れ`).toBe(0);
      expect(Math.min(r!.x0, r!.y0, CELL - 1 - r!.x1, CELL - 1 - r!.y1), `frame ${f} 余白`).toBeGreaterThanOrEqual(1);
    }
  });

  it('位置をそろえても形が変わる（平行移動だけではない）', () => {
    const shapes = new Set(east.map(shapeKey));
    expect(shapes.size).toBeGreaterThanOrEqual(isDots(id) ? 2 : Math.ceil(clip.frames / 2));
  });

  it.skipIf(isDots(id))('付属物が本体から離れない', () => {
    for (const [f, b] of east.entries()) {
      const [, ...loose] = islands(b);
      expect(Math.max(0, ...loose), `frame ${f}: ${loose}`).toBeLessThanOrEqual(1);
      expect(loose.length, `frame ${f}: ${loose}`).toBeLessThanOrEqual(LOOSE[id] ?? 0);
    }
  });

  it('半透明の画素がない', () => {
    const rgba = engine.frame(input(id, motion, 1));
    for (let i = 3; i < rgba.length; i += 4) expect(rgba[i] === 0 || rgba[i] === 255).toBe(true);
  });

  if (clip.loop) {
    it('ループの継ぎ目が、途中のコマ間より大きく飛ばない', () => {
      const steps = east.slice(1).map((b, i) => difference(east[i]!, b));
      expect(difference(east.at(-1)!, east[0]!)).toBeLessThanOrEqual(Math.max(...steps) * 1.25);
    });
  } else {
    it('最後のコマは待機の姿勢へ近づいている', () => {
      const idle = engine.compose(input(id, 'idle', 0, { showFx: false }));
      const far = Math.max(...east.map((b) => difference(idle, b)));
      expect(difference(idle, east.at(-1)!)).toBeLessThan(far);
    });
  }
});

describe('決定性', () => {
  it('描く順番と実行環境によらず、同じ入力から同じ画素が出る', () => {
    const other = createEngine();
    const keys = CASES.flatMap(([id, m]) => [0, 3, 5].map((f) => input(id, m, f)));
    const first = keys.map((k) => engine.compose(k).hash());
    const reversed = [...keys].reverse().map((k) => other.compose(k).hash()).reverse();
    expect(reversed).toEqual(first);
  });

  it('seed はエフェクトだけに効く', () => {
    const at = (seed: number, showFx: boolean) => all('original-tomori', 'cast', { seed, showFx }).map((b) => b.hash()).join();
    expect(at(1, false)).toBe(at(2, false));
    expect(at(1, true)).not.toBe(at(2, true));
  });

  it('キャッシュを通しても結果が変わらない', () => {
    const k = input('original-watage', 'fly', 4);
    const direct = engine.compose(k).toRgba(engine.palette(k.assetId).rgb);
    expect(engine.frame(k)).toEqual(direct);
    expect(engine.frame(k)).toBe(engine.frame({ ...k, frame: 4 + 12 }));
  });
});

describe('接地と前進', () => {
  it.each(PACKS.flatMap((p) => ['walk', 'run'].filter((m) => p.clips[m]?.rootMotion && p.contacts).map((m) => [p.assetId, m, p] as const)))(
    '%s の %s で、接地中の足がワールド座標で滑らない', (_, motion, pack) => {
      expect(plantedSlip(pack, motion)).toBe(0);
      const clip = pack.clips[motion]!;
      expect(rootDistance(clip, clip.frames * 3)).toBe(cycleDistance(clip) * 3);
      expect(Array.from({ length: clip.frames }, (_, f) => pack.contacts!(evaluate(clip, f)).length).some((n) => n > 0)).toBe(true);
    });

  it.each(PACKS.filter((p) => p.contacts).map((p) => [p.assetId, p] as const))('%s は待機と着地で地面に立ち、跳躍中は離れる', (_, pack) => {
    const { idle, jump } = pack.clips;
    for (let f = 0; f < idle!.frames; f++) {
      const c = pack.contacts!(evaluate(idle!, f));
      expect(c.length).toBeGreaterThan(0);
      for (const p of c) expect(p.y).toBe(PIVOT_Y);
    }
    const at = (name: string) => Number(Object.entries(jump!.events!).find(([, e]) => (e as string[]).includes(name))![0]);
    expect(pack.contacts!(evaluate(jump!, at('land'))).length).toBeGreaterThan(0);
    expect(pack.contacts!(evaluate(jump!, at('apex')))).toHaveLength(0);
    expect(at('takeoff')).toBeLessThan(at('apex'));
    expect(at('apex')).toBeLessThan(at('land'));
  });
});

describe('左右の向き', () => {
  const mask = (b: PixelBuffer) => Array.from(b.data, (v) => (v ? 1 : 0)).join('');
  it.each(PACKS.map((p) => [p.assetId, p] as const))('%s の左向きは宣言どおりに描かれる', (id, pack) => {
    const e = engine.compose(input(id, 'idle', 0, { showFx: false }));
    const w = engine.compose(input(id, 'idle', 0, { showFx: false, direction: 'west' }));
    if (pack.directions.west === 'mirror') expect(mask(w)).toBe(mask(e.flippedX()));
    // 光源は左上のままなので、単純な反転とは色が一致しない
    expect(w.hash()).not.toBe(e.flippedX().hash());
  });

  it('左右非対称の素材は、持ち物を描き分ける', () => {
    const names = (direction: 'east' | 'west') => engine.layers(input('original-haruka', 'idle', 0, { direction })).map((l) => l.name).join();
    expect(engine.pack('original-haruka').directions.west).toBe('asymmetric');
    expect(names('west')).not.toBe(names('east'));
  });

  it('左向きでは左右の足音が入れ替わり、未制作の向きは拒否される', () => {
    const e = engine.describe('original-tomori', 'walk', 'east').events, w = engine.describe('original-tomori', 'walk', 'west').events;
    const swap = JSON.stringify(e).replace(/foot(L|R)/g, (_, s) => (s === 'L' ? 'footR' : 'footL'));
    expect(JSON.stringify(w)).toBe(swap);
    expect(() => engine.compose(input('original-tomori', 'idle', 0, { direction: 'front' }))).toThrow('未対応');
  });
});
