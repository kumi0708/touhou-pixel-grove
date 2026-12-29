// データ検査: スキーマ、ID一意、参照整合、権利レコード、生成物の鮮度。違反があれば終了コード1。
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import Ajv from 'ajv';
import addFormats from 'ajv-formats';
import { buildCatalog, toText } from './build-catalog.mjs';
import { buildRegistry } from './build-registry.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = (p) => JSON.parse(readFileSync(root + p, 'utf8'));
const ledgerSha = '657b173fa3c7de9d9371e0d2309fe8e2c3488abf57dde58bf135578d4737ecde';

export function validateData({ master, works, rights, sources }) {
  const errors = [];
  const ajv = new Ajv({ allErrors: true, strict: false });
  addFormats(ajv);
  for (const [name, data, schema] of [
    ['CHARACTER_MASTER', master, 'character-master'], ['works', works, 'works'], ['asset-rights', rights, 'asset-rights'],
  ]) {
    const check = ajv.compile(read(`src/data/schemas/${schema}.schema.json`));
    if (!check(data)) for (const e of check.errors) errors.push(`${name}${e.instancePath}: ${e.message}`);
  }
  if (errors.length) return errors;

  const dup = (list) => [...new Set(list.filter((v, i) => list.indexOf(v) !== i))];
  for (const id of dup(master.characters.map((c) => c.id))) errors.push(`人物ID重複: ${id}`);
  for (const id of dup(works.works.map((w) => w.id))) errors.push(`作品ID重複: ${id}`);
  for (const id of dup(rights.assets.map((a) => a.assetId))) errors.push(`素材ID重複: ${id}`);

  const workIds = new Set(works.works.map((w) => w.id));
  const ids = new Set(master.characters.map((c) => c.id));
  const assets = new Map(rights.assets.map((a) => [a.assetId, a]));
  for (const c of master.characters) {
    for (const w of [c.workId, ...c.additionalWorkIds]) if (!workIds.has(w)) errors.push(`${c.id}: 未知の作品 ${w}`);
    if (c.additionalWorkIds.includes(c.workId)) errors.push(`${c.id}: 初出作品が登場作品に重複`);
    if (c.parentId && (!ids.has(c.parentId) || c.parentId === c.id)) errors.push(`${c.id}: 不正な parentId ${c.parentId}`);
    if (c.kind === 'variant' && !c.parentId) errors.push(`${c.id}: 別形態に parentId がない`);
    if (c.verification === 'verified' && !c.evidence.some((e) => e.confirms.includes('debut'))) errors.push(`${c.id}: 初出の証跡なしに verified`);
    if ((c.nameCheck === 'none') !== (c.evidence.length === 0)) errors.push(`${c.id}: nameCheck と証跡が不一致`);
    const right = c.assetId === null ? null : assets.get(c.assetId);
    if (c.assetStatus === 'not_provided' ? c.assetId !== null : !right) errors.push(`${c.id}: 素材状態 ${c.assetStatus} と assetId が不整合`);
    if (['approved', 'implemented', 'qa_pass'].includes(c.assetStatus) && right?.status !== 'approved') errors.push(`${c.id}: 権利未承認の素材が ${c.assetStatus}`);
  }
  for (const a of rights.assets) {
    if (a.status !== 'approved' && (a.export || a.sourceRedistribution)) errors.push(`${a.assetId}: 未承認なのに書き出し許可`);
    if (a.sourceRedistribution && !a.export) errors.push(`${a.assetId}: export なしで sourceRedistribution が有効`);
    if (a.status === 'approved' && !sources[a.assetId]) errors.push(`${a.assetId}: 描画ソースの登録なし`);
  }
  for (const id of Object.keys(sources)) if (!assets.has(id)) errors.push(`${id}: 権利レコードなし`);
  return errors;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const data = { master: read('src/data/CHARACTER_MASTER.json'), works: read('src/data/works.json'), rights: read('src/data/asset-rights.json'), sources: read('src/characters/sources.json') };
  const errors = validateData(data);
  const fresh = buildCatalog();
  if (fresh.master.sourceLedger.sha256 !== ledgerSha) errors.push('元台帳 CHARACTER_MASTER.json が変更されている');
  if (toText(fresh.master) !== toText(data.master) || toText(fresh.works) !== toText(data.works)) errors.push('生成データが古い: npm run gen:data を実行');
  if (buildRegistry() !== readFileSync(`${root}src/characters/registry.ts`, 'utf8')) errors.push('registry.ts が古い: npm run gen:registry を実行');
  const listed = new Set(Object.values(data.sources).map((s) => s.file));
  const packs = readdirSync(`${root}src/characters`).filter((f) => f.endsWith('.ts') && !['registry.ts', 'shared-face.ts', 'dots.ts'].includes(f));
  for (const f of packs) if (!listed.has(f)) errors.push(`${f}: sources.json に未登録の描画ソース`);

  const by = (key) => Object.entries(Object.groupBy(data.master.characters, (c) => c[key])).map(([k, v]) => `${k}=${v.length}`).join(' ');
  console.log(`人物 ${data.master.characters.length}項目 | 区分 ${by('kind')}`);
  console.log(`検証 ${by('verification')} | 名称照合 ${by('nameCheck')}`);
  console.log(`作品 ${data.works.works.length}件（公式資料で作品名を確認 ${data.works.works.filter((w) => w.evidence.length).length}件）| 権利レコード ${data.rights.assets.length}件`);
  if (errors.length) {
    for (const e of errors) console.error(`NG ${e}`);
    process.exit(1);
  }
  console.log('OK データ検査に合格');
}
