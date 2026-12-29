// 元台帳（CHARACTER_MASTER.json、変更禁止）と照合データから、図鑑用データを生成する。
// 公式ページで名前が一致しても verification は上げない。初出の確認が別に必要なため。
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = (p) => JSON.parse(readFileSync(root + p, 'utf8'));

export function buildCatalog() {
  const ledgerText = readFileSync(`${root}CHARACTER_MASTER.json`);
  const ledger = JSON.parse(ledgerText);
  const official = read('data-sources/official-characters.json');
  const officialWorks = read('data-sources/official-works.json');
  const store = read('data-sources/official-store.json');
  const readings = read('data-sources/readings.json').readings;
  const relations = new Map(read('data-sources/relations.json').relations.map((r) => [r.id, r]));
  const artwork = new Map(read('data-sources/artwork.json').artwork.map((a) => [a.characterId, a.assetId]));
  const notes = read('data-sources/audit-notes.json').items;

  const hits = new Map();
  for (const section of official.sections) {
    for (const entry of section.entries) {
      if (!hits.has(entry.characterId)) hits.set(entry.characterId, []);
      hits.get(entry.characterId).push({ ...entry, section });
    }
  }

  const characters = ledger.characters.map((c) => {
    const found = hits.get(c.id) ?? [];
    const relation = relations.get(c.id);
    const auditNotes = notes.filter((n) => n.characterId === c.id).map((n) => n.detail);
    // 公式掲載作品が台帳の作品と違う場合は、登場作品として追加する
    const extra = found.map((f) => f.section.workId).filter((w) => w !== c.workId && !c.additionalWorkIds.includes(w));
    const other = found.some((f) => f.spelling === 'differs');
    return {
      id: c.id, nameJa: c.nameJa,
      ...(readings[c.id] ? { readingJa: readings[c.id] } : {}),
      workId: c.workId, media: c.media,
      additionalWorkIds: [...c.additionalWorkIds, ...new Set(extra)],
      aliases: [...c.aliases, ...found.filter((f) => f.spelling === 'differs').map((f) => f.name)],
      kind: c.kind,
      ...(relation ? { parentId: relation.parentId, relation: relation.relation } : {}),
      verification: c.verification,
      nameCheck: found.length === 0 ? 'none' : other ? 'official_other_spelling' : 'official_match',
      sourceUrls: c.sourceUrls,
      evidence: found.map((f) => ({
        url: official.source,
        location: `キャラクター一覧「${f.section.titleJa}」の節（表記: ${f.name}）`,
        checkedAt: official.checkedAt,
        confirms: ['name', 'appearance'],
      })),
      ...(auditNotes.length ? { auditNotes } : {}),
      assetStatus: artwork.has(c.id) ? 'implemented' : c.assetStatus, assetId: artwork.get(c.id) ?? c.assetId,
    };
  });

  const works = [];
  const push = (base) => {
    const history = officialWorks.works.filter((w) => w.workId === base.id);
    const sold = store.works.find((w) => w.workId === base.id);
    const first = history[0];
    works.push({
      ...base,
      ...(first?.subtitle ? { subtitle: first.subtitle } : {}),
      ...(first ? { year: first.year } : {}),
      evidence: [
        ...history.map((h) => ({ url: officialWorks.source, location: `年表 ${h.year}年「${h.titleJa}${h.subtitle ? ` ～ ${h.subtitle}` : ''}」`, checkedAt: officialWorks.checkedAt })),
        ...(sold ? [{ url: sold.url, location: `ストア掲載名「${sold.title}」（開発元: ${sold.developers.join('、')}）`, checkedAt: store.checkedAt }] : []),
      ],
    });
  };
  for (const w of ledger.works) push({ id: w.id, titleJa: w.titleJa, media: w.media, origin: 'ledger' });
  const known = new Set(works.map((w) => w.id));
  for (const w of officialWorks.works) {
    if (known.has(w.workId)) continue;
    known.add(w.workId);
    push({ id: w.workId, titleJa: w.titleJa, media: w.media, origin: 'official_history' });
  }

  return {
    master: {
      $schema: './schemas/character-master.schema.json', schemaVersion: 2, asOf: ledger.asOf,
      sourceLedger: { file: 'CHARACTER_MASTER.json', sha256: createHash('sha256').update(ledgerText).digest('hex') },
      note: 'tools/build-catalog.mjs が生成。直接編集しない。',
      characters,
    },
    works: { $schema: './schemas/works.schema.json', schemaVersion: 1, note: 'tools/build-catalog.mjs が生成。直接編集しない。', works },
  };
}

export const toText = (value) => `${JSON.stringify(value, null, 1)}\n`;

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { master, works } = buildCatalog();
  writeFileSync(`${root}src/data/CHARACTER_MASTER.json`, toText(master));
  writeFileSync(`${root}src/data/works.json`, toText(works));
  const matched = master.characters.filter((c) => c.nameCheck !== 'none').length;
  console.log(`図鑑 ${master.characters.length}項目（公式名称照合 ${matched}）/ 作品 ${works.works.length}件`);
}
