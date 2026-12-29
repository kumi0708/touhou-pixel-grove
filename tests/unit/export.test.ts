import { runInNewContext } from 'node:vm';
import { describe, expect, it } from 'vitest';
import { RightsGate, type AssetRights } from '../../src/catalog/rights.ts';
import { createFramePack, type FramePackData } from '../../src/engine/frame-pack.ts';
import { SpriteEngine } from '../../src/engine/renderer.ts';
import { CELL } from '../../src/engine/types.ts';
import { Exporter, frameDurationsMs } from '../../src/export/exporter.ts';
import { gifDelays } from '../../src/export/gif.ts';
// @ts-expect-error 型定義のないツール
import { importSheet } from '../../tools/import-sheet.mjs';
// @ts-expect-error 型定義のないツール
import { decodePng } from '../../tools/lib/png.mjs';
import { CASES, PACKS, createEngine, createGate, decodeGif, input, readZip, records } from '../helpers/fixtures.ts';

const engine = createEngine();
const exporter = new Exporter(engine, createGate());
const rgbaOf = (id: string, m: string, f: number, extra = {}) => engine.compose(input(id, m, f, extra)).toRgba(engine.palette(id).rgb);
const same = (a: ArrayLike<number>, b: ArrayLike<number>) => Buffer.from(a as Uint8Array).equals(Buffer.from(b as Uint8Array));

function enlarge(src: ArrayLike<number>, scale: number): Uint8Array {
  const size = CELL * scale;
  const out = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) for (let k = 0; k < 4; k++) {
    out[(y * size + x) * 4 + k] = src[(Math.floor(y / scale) * CELL + Math.floor(x / scale)) * 4 + k]!;
  }
  return out;
}

describe('PNG', () => {
  it.each([1, 2, 4] as const)('%ix を復号すると、寸法・画素・透明が一致する', async (scale) => {
    const png = decodePng(await exporter.png('original-tomori', 'cast', 11, scale));
    expect([png.width, png.height]).toEqual([CELL * scale, CELL * scale]);
    expect(same(png.rgba, enlarge(rgbaOf('original-tomori', 'cast', 11), scale))).toBe(true);
    expect(png.rgba[3]).toBe(0);
    expect(png.text.Copyright).toContain('CC0-1.0');
    expect(png.text.Source).toContain('original-tomori');
  });
});

describe('GIF', () => {
  it.each(CASES.filter(([id]) => !id.startsWith('owner-')))('%s / %s は順序・時間・透明が元のフレームと一致する', (id, motion) => {
    const gif = decodeGif(exporter.gif(id, motion));
    const { frames } = engine.clip(id, motion);
    expect([gif.width, gif.height, gif.frames.length, gif.loop]).toEqual([CELL, CELL, frames, true]);
    gif.frames.forEach((f, i) => expect(same(f.rgba, rgbaOf(id, motion, i)), `frame ${i}`).toBe(true));
    expect(gif.frames.every((f) => f.disposal === 2)).toBe(true);
    expect(gif.frames.reduce((n, f) => n + f.delay, 0)).toBe(Math.round((frames * 100) / 12));
    expect(gif.comment).toContain(records.find((r) => r.assetId === id)!.license);
  });

  it('書き出しを許可していない作者の原画は、どの形式でも拒否する', () => {
    expect(() => exporter.gif('owner-th06-04', 'idle')).toThrow('export_denied');
    expect(() => exporter.sheet('owner-th06-04')).toThrow('export_denied');
  });

  it('遅延は8か9の組み合わせで12fpsに揃い、1回再生も選べる', () => {
    expect(gifDelays(12).reduce((a, b) => a + b)).toBe(100);
    expect(new Set(gifDelays(48))).toEqual(new Set([8, 9]));
    expect(decodeGif(exporter.gif('original-kaname', 'jump', 2, {}, false))).toMatchObject({ width: 192, loop: false });
  });
});

describe('シートとメタデータ', () => {
  it.each(['rows', 'packed'] as const)('%s 配置のPNGから、JSONの矩形どおりに全フレームを取り出せる', async (layout) => {
    const id = 'original-haruka';
    const { metadata: meta } = exporter.sheet(id, layout, 2, { direction: 'west' });
    const png = decodePng(await exporter.sheetPng(id, layout, 2, { direction: 'west' }));
    expect([png.width, png.height]).toEqual([meta.image.width, meta.image.height]);
    const cut = (r: { x: number; y: number; w: number; h: number }) => {
      const out = new Uint8Array(r.w * r.h * 4);
      for (let y = 0; y < r.h; y++) out.set(png.rgba.subarray(((r.y + y) * png.width + r.x) * 4, ((r.y + y) * png.width + r.x + r.w) * 4), y * r.w * 4);
      return out;
    };
    for (const [m, t] of Object.entries(meta.motions)) {
      expect(t.frameRects).toHaveLength(t.frames);
      t.frameRects.forEach((r, f) => expect(same(cut(r), enlarge(rgbaOf(id, m, f, { direction: 'west' }), 2)), `${m} ${f}`).toBe(true));
    }
    for (const r of meta.emptyCells) expect(cut(r).every((v) => v === 0)).toBe(true);
    const used = Object.values(meta.motions).reduce((n, t) => n + t.frames, 0);
    expect((used + meta.emptyCells.length) * 192 * 192).toBe(png.width * png.height);
  });

  it('必要な項目があり、時間の丸め誤差が蓄積しない', () => {
    const { metadata: m } = exporter.sheet('original-tomori');
    expect(m).toMatchObject({ fps: 12, pivot: { x: 48, y: 80 }, cell: { w: 96, h: 96 }, direction: 'east', assetVersion: engine.pack('original-tomori').version });
    expect(m.license).toMatchObject({ license: 'CC0-1.0', licenseRef: 'docs/ASSET_LICENSES.md#original-demo-characters' });
    expect(m.motions.attack!.events).toEqual(engine.describe('original-tomori', 'attack').events);
    expect(m.motions.walk!.footContacts).toHaveLength(8);
    expect(m.motions.walk!.totalMs).toBe(667);
    expect(frameDurationsMs(1200).reduce((a, b) => a + b)).toBe(100_000);
  });
});

describe('単体JSとHTML', () => {
  function run(code: string, name: string) {
    let pixels = new Uint8ClampedArray(0), created = 0;
    const document = { createElement: () => { created++; return { width: 0, height: 0, getContext: () => ({
      createImageData: (w: number, h: number) => ({ data: new Uint8ClampedArray(w * h * 4) }),
      putImageData: (i: { data: Uint8ClampedArray<ArrayBuffer> }) => { pixels = i.data; },
    }) }; } };
    const sprite = runInNewContext(`${code}\n${name}`, { document }) as (f: number) => object;
    return { at: (f: number) => { sprite(f); return pixels; }, created: () => created };
  }

  it.each([['original-watage', 'fly'], ['original-kaname', 'attack'], ['original-kokemaru', 'custom:bloom']])('%s / %s を単体で実行すると同じ絵になる', (id, motion) => {
    const { name, code } = exporter.standaloneJs(id, motion);
    const js = run(code, name);
    const { frames, loop } = engine.clip(id, motion);
    for (let f = 0; f < frames; f++) expect(same(js.at(f), rgbaOf(id, motion, f)), `frame ${f}`).toBe(true);
    expect(same(js.at(frames), rgbaOf(id, motion, loop ? 0 : frames - 1))).toBe(true);
    expect(js.created()).toBe(1);
    expect(code).toContain('CC0-1.0');
    expect(exporter.html(id, motion)).toContain(code);
    expect(code).not.toMatch(/https?:|import |require\(/);
  });
});

describe('ZIP', () => {
  it('全動作のGIFとJS、シート、JSON、権利表記が入る', async () => {
    const zip = await exporter.zip('original-kokemaru');
    const files = readZip(zip);
    expect([...files.keys()].filter((n) => n.endsWith('.gif'))).toHaveLength(11);
    expect([...files.keys()].filter((n) => n.endsWith('.js'))).toHaveLength(11);
    expect(decodePng(files.get('original-kokemaru/sheet.png')!).width).toBeGreaterThan(0);
    expect(JSON.parse(new TextDecoder().decode(files.get('original-kokemaru/sheet.json'))).assetId).toBe('original-kokemaru');
    expect(new TextDecoder().decode(files.get('original-kokemaru/LICENSE.txt'))).toContain('CC0-1.0');
    expect(Buffer.from(await exporter.zip('original-kokemaru')).equals(Buffer.from(zip))).toBe(true);
  });
});

describe('権利による制御', () => {
  const id = 'original-tomori';
  const make = (patch: Partial<AssetRights> | null) =>
    new Exporter(engine, new RightsGate(patch ? records.map((r) => (r.assetId === id ? { ...r, ...patch } : r)) : []));
  const attempts: [string, (e: Exporter) => unknown][] = [
    ['PNG', (e) => e.png(id, 'idle', 0, 1)], ['GIF', (e) => e.gif(id, 'idle')], ['シート', (e) => e.sheet(id)], ['シートPNG', (e) => e.sheetPng(id)],
    ['JS', (e) => e.standaloneJs(id, 'idle')], ['HTML', (e) => e.html(id, 'idle')], ['ZIP', (e) => e.zip(id)],
  ];
  const denied = [
    ['記録なし', null], ['審査中', { status: 'pending' }], ['取り消し', { status: 'revoked' }], ['書き出し不可', { export: false }], ['表示不可', { preview: false }],
  ] as [string, Partial<AssetRights> | null][];

  it.each(denied.flatMap(([why, patch]) => attempts.map(([what, run]) => [why, what, patch, run] as const)))('%sの素材は%sを作れない', async (_, __, patch, run) => {
    await expect(async () => run(make(patch))).rejects.toThrow('権利上の理由');
  });

  it('ソース再配布が不可なら、JSとHTMLだけを止めてZIPからも除く', async () => {
    const e = make({ sourceRedistribution: false });
    expect(() => e.standaloneJs(id, 'idle')).toThrow('source_denied');
    expect(() => e.html(id, 'idle')).toThrow('source_denied');
    expect((await e.png(id, 'idle', 0, 1)).length).toBeGreaterThan(0);
    expect([...readZip(await e.zip(id)).keys()].some((n) => n.endsWith('.js'))).toBe(false);
  });
});

describe('許諾済みシートの取り込み', () => {
  const id = 'original-kaname';
  const rights = records.find((r) => r.assetId === id)!;
  const source = async () => ({ png: decodePng(await exporter.sheetPng(id, 'packed', 2)), meta: exporter.sheet(id, 'packed', 2).metadata });

  it('書き出したシートを取り込み直すと、全フレームが同じ画素になる', async () => {
    const data = importSheet({ ...(await source()), rights, assetId: id }) as FramePackData;
    const again = new SpriteEngine([createFramePack(data)]);
    for (const m of Object.keys(PACKS.find((p) => p.assetId === id)!.clips)) {
      expect(again.describe(id, m)).toEqual(engine.describe(id, m));
      for (let f = 0; f < engine.clip(id, m).frames; f++) {
        expect(same(again.frame(input(id, m, f, { showFx: false })), rgbaOf(id, m, f)), `${m} ${f}`).toBe(true);
      }
    }
  });

  it('未承認の素材と半透明の画像は受け付けない', async () => {
    const s = await source();
    expect(() => importSheet({ ...s, rights: undefined, assetId: id })).toThrow('approved');
    expect(() => importSheet({ ...s, rights: { ...rights, status: 'pending' }, assetId: id })).toThrow('approved');
    s.png.rgba[3] = 128;
    expect(() => importSheet({ ...s, rights, assetId: id })).toThrow('半透明');
  });
});
