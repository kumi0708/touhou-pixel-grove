import master from '../data/CHARACTER_MASTER.json';
import worksFile from '../data/works.json';

export type Kind = 'individual' | 'unnamed_or_group' | 'variant' | 'mentioned' | 'unused' | 'object';
export type Verification = 'secondary_source_seed' | 'needs_review' | 'verified';
export type AssetStatus = 'not_provided' | 'review_pending' | 'approved' | 'implemented' | 'qa_pass';
export type Media = 'pc98' | 'windows' | 'book' | 'cd' | 'remake';

export type CatalogCharacter = {
  id: string; nameJa: string; nameEn?: string; readingJa?: string;
  workId: string; media: Media; additionalWorkIds: string[]; aliases: string[];
  kind: Kind; parentId?: string; relation?: string;
  verification: Verification;
  nameCheck: 'none' | 'official_match' | 'official_other_spelling';
  sourceUrls: string[];
  evidence: { url: string; location: string; checkedAt: string; confirms: string[] }[];
  auditNotes?: string[];
  assetStatus: AssetStatus; assetId: string | null;
};

export type Work = {
  id: string; titleJa: string; subtitle?: string; year?: number; media: Media;
  origin: 'ledger' | 'official_history';
  evidence: { url: string; location: string; checkedAt: string }[];
};

export const CHARACTERS = master.characters as CatalogCharacter[];
export const WORKS = worksFile.works as Work[];
export const DATA_AS_OF = master.asOf;

const workById = new Map(WORKS.map((w) => [w.id, w]));
const characterById = new Map(CHARACTERS.map((c) => [c.id, c]));
export const findWork = (id: string): Work | undefined => workById.get(id);
export const findCharacter = (id: string): CatalogCharacter | undefined => characterById.get(id);

/** 全角半角・カタカナひらがな・記号・空白の違いを吸収した検索キー。 */
export function normalize(text: string): string {
  return text
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[ァ-ヶ]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0x60))
    .replace(/[\s・･=＝〜～~、。()（）]/g, '');
}

const index = new Map(CHARACTERS.map((c) => {
  const works = [c.workId, ...c.additionalWorkIds].map((id) => workById.get(id)?.titleJa ?? '');
  return [c.id, [c.nameJa, c.nameEn ?? '', c.readingJa ?? '', ...c.aliases, ...works, c.id].map(normalize)];
}));

export type Scope = 'all' | 'people' | 'unchecked' | 'assets';
export type SortKey = 'ledger' | 'reading';
export type Query = { text: string; workId: string; scope: Scope; sort: SortKey };

const collator = new Intl.Collator('ja');

export function search(query: Query, list: readonly CatalogCharacter[] = CHARACTERS): CatalogCharacter[] {
  // 語のあいだの空白はAND条件として扱う
  const words = query.text.split(/\s+/).map(normalize).filter(Boolean);
  const found = list.filter((c) => {
    if (query.workId && c.workId !== query.workId && !c.additionalWorkIds.includes(query.workId)) return false;
    if (query.scope === 'people' && c.kind !== 'individual') return false;
    if (query.scope === 'unchecked' && c.nameCheck !== 'none') return false;
    if (query.scope === 'assets' && c.assetId === null) return false;
    const keys = index.get(c.id) ?? [normalize(c.nameJa)];
    return words.every((w) => keys.some((k) => k.includes(w)));
  });
  if (query.sort === 'reading') {
    // 読みが未登録の項目は末尾へまとめる
    found.sort((a, b) => Number(!a.readingJa) - Number(!b.readingJa) || collator.compare(a.readingJa ?? a.nameJa, b.readingJa ?? b.nameJa));
  }
  return found;
}

/** 素材IDから、結びついた台帳の人物を引く。検証用オリジナルには該当がない。 */
export const characterOfAsset = (assetId: string): CatalogCharacter | undefined => CHARACTERS.find((c) => c.assetId === assetId);

export type CatalogStats = {
  entries: number; individuals: number; nameChecked: number; verified: number; assets: number; motionsComplete: number;
};

export function catalogStats(isComplete: (assetId: string) => boolean): CatalogStats {
  const withAsset = CHARACTERS.filter((c) => c.assetId !== null && ['implemented', 'qa_pass'].includes(c.assetStatus));
  return {
    entries: CHARACTERS.length,
    individuals: CHARACTERS.filter((c) => c.kind === 'individual').length,
    nameChecked: CHARACTERS.filter((c) => c.nameCheck !== 'none').length,
    verified: CHARACTERS.filter((c) => c.verification === 'verified').length,
    assets: withAsset.length,
    motionsComplete: withAsset.filter((c) => isComplete(c.assetId!)).length,
  };
}

export type WorkCoverage = { work: Work; debut: number; appearances: number; nameChecked: number; assets: number };

export function workCoverage(): WorkCoverage[] {
  return WORKS.map((work) => {
    const debut = CHARACTERS.filter((c) => c.workId === work.id);
    return {
      work, debut: debut.length,
      appearances: CHARACTERS.filter((c) => c.additionalWorkIds.includes(work.id)).length,
      nameChecked: debut.filter((c) => c.nameCheck !== 'none').length,
      assets: debut.filter((c) => c.assetId !== null).length,
    };
  });
}
