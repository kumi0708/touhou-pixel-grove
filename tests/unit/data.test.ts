import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { CHARACTERS, WORKS, catalogStats, findCharacter, normalize, search, workCoverage, type Query } from '../../src/catalog/catalog.ts';
// @ts-expect-error 型定義のないツール
import { buildRegistry } from '../../tools/build-registry.mjs';
// @ts-expect-error 型定義のないツール
import { validateData } from '../../tools/validate-data.mjs';

const read = (p: string) => JSON.parse(readFileSync(p, 'utf8'));
const load = () => ({
  master: read('src/data/CHARACTER_MASTER.json'), works: read('src/data/works.json'),
  rights: read('src/data/asset-rights.json'), sources: read('src/characters/sources.json'),
});
const q = (over: Partial<Query> = {}): Query => ({ text: '', workId: '', scope: 'all', sort: 'ledger', ...over });

describe('データ検査', () => {
  it('現在のデータに違反がない', () => {
    expect(validateData(load())).toEqual([]);
  });

  it.each<[string, (d: ReturnType<typeof load>) => void]>([
    ['人物IDの重複', (d) => { d.master.characters[1].id = d.master.characters[0].id; }],
    ['未知の作品', (d) => { d.master.characters[0].workId = 'th99'; }],
    ['権利レコードのない素材', (d) => { d.master.characters[0].assetId = 'original-missing'; d.master.characters[0].assetStatus = 'implemented'; }],
    ['証跡のない verified', (d) => { d.master.characters[1].verification = 'verified'; }],
    ['存在しない親', (d) => { d.master.characters.find((c: { kind: string }) => c.kind === 'variant').parentId = 'th00-00'; }],
    ['スキーマにない区分', (d) => { d.master.characters[0].kind = 'person'; }],
    ['必須項目の欠落', (d) => { delete d.rights.assets[0].permissionEvidence; }],
  ])('%s を検出する', (_, breakIt) => {
    const data = load();
    breakIt(data);
    expect(validateData(data).length).toBeGreaterThan(0);
  });

  it('提供された台帳を書き換えていない', () => {
    const sha = createHash('sha256').update(readFileSync('CHARACTER_MASTER.json')).digest('hex');
    expect(sha).toBe('657b173fa3c7de9d9371e0d2309fe8e2c3488abf57dde58bf135578d4737ecde');
    const ledger = read('CHARACTER_MASTER.json').characters as { id: string; nameJa: string; verification: string }[];
    expect(CHARACTERS.map((c) => c.id)).toEqual(ledger.map((c) => c.id));
    for (const c of ledger) expect(findCharacter(c.id)!.verification).toBe(c.verification);
  });

  it('registry.ts が権利台帳から生成した内容と一致する', () => {
    expect(readFileSync('src/characters/registry.ts', 'utf8')).toBe(buildRegistry());
  });
});

describe('カバレッジ', () => {
  it('作品別の集計が台帳の総数と合う', () => {
    const rows = workCoverage();
    expect(rows).toHaveLength(WORKS.length);
    expect(rows.reduce((n, r) => n + r.debut, 0)).toBe(CHARACTERS.length);
    expect(rows.some((r) => r.debut === 0)).toBe(true);
  });

  it('未確認を0件と偽らず、素材未登録の人物を完成に数えない', () => {
    const s = catalogStats((id) => !/^(owner|fandot)-/.test(id));
    expect(s).toMatchObject({ entries: 214, individuals: 168, verified: 0, assets: 176, motionsComplete: 8 });
    expect(CHARACTERS.filter((c) => c.verification !== 'verified')).toHaveLength(214);
    expect(catalogStats(() => false).motionsComplete).toBe(0);
    expect(CHARACTERS.filter((c) => c.assetStatus === 'not_provided' && c.assetId === null)).toHaveLength(38);
  });
});

describe('検索', () => {
  it('かな・カナ・全角半角・空白・記号の違いを吸収する', () => {
    expect(normalize('アリス・マーガトロイド')).toBe(normalize('ありす まーがとろいど'));
    const names = (text: string) => search(q({ text })).map((c) => c.nameJa);
    expect(names('はくれい')).toContain('博麗霊夢');
    expect(names('ハクレイ')).toContain('博麗霊夢');
    expect(names('博麗靈夢')).toContain('博麗霊夢');
    expect(names('ＹＵＵＧＥＮＭＡＧＡＮ')).toEqual(['YuugenMagan']);
    expect(names('該当しない文字列')).toEqual([]);
  });

  it('作品・対象・並び順で絞り込める', () => {
    const th06 = search(q({ workId: 'th06' }));
    expect(th06.length).toBeGreaterThan(0);
    expect(th06.every((c) => c.workId === 'th06' || c.additionalWorkIds.includes('th06'))).toBe(true);
    expect(search(q({ scope: 'people' }))).toHaveLength(168);
    expect(search(q({ scope: 'unchecked' })).every((c) => c.nameCheck === 'none')).toBe(true);
    const drawn = search(q({ scope: 'assets' }));
    expect(drawn).toHaveLength(176);
    expect(drawn.filter((c) => c.assetId!.startsWith('fanart-')).map((c) => c.nameJa)).toEqual(['博麗霊夢', '霧雨魔理沙', 'ルーミア', 'チルノ', '十六夜咲夜', 'レミリア・スカーレット', 'フランドール・スカーレット', '魂魄妖夢']);
    const sorted = search(q({ sort: 'reading' }));
    expect(sorted).toHaveLength(214);
    const firstMissing = sorted.findIndex((c) => !c.readingJa);
    expect(sorted.slice(firstMissing).every((c) => !c.readingJa)).toBe(true);
    expect(search(q({ text: '紅魔郷 れいむ' })).map((c) => c.id)).toEqual(['th01-01']);
  });
});
