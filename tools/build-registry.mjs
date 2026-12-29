// 権利台帳で approved かつ preview:true の素材だけを取り込む registry.ts を生成する。
// 未承認の素材は import 自体が生成されないため、配信バンドルに入らない。
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));

export function buildRegistry() {
  const { assets } = JSON.parse(readFileSync(`${root}src/data/asset-rights.json`, 'utf8'));
  const sources = JSON.parse(readFileSync(`${root}src/characters/sources.json`, 'utf8'));
  const included = assets.filter((a) => a.status === 'approved' && a.preview);
  const lines = included.map((a) => {
    const source = sources[a.assetId];
    if (!source) throw new Error(`${a.assetId}: src/characters/sources.json に取り込み元がありません`);
    if (!existsSync(`${root}src/characters/${source.file}`)) throw new Error(`${a.assetId}: ${source.file} がありません`);
    return { ...source, assetId: a.assetId };
  });
  return `// tools/build-registry.mjs が権利台帳から生成。直接編集しない。
import type { AssetRights } from '../catalog/rights.ts';
import type { CharacterPack } from '../engine/pack.ts';
${lines.map((l) => `import { ${l.export} } from './${l.file}';`).join('\n')}

export const PACKS: readonly CharacterPack[] = [
${lines.map((l) => `  ${l.export},`).join('\n')}
];

/** 配信する素材の権利レコードだけを写す。審査中・取り消しの記録は配信物に出さない。 */
export const RIGHTS: readonly AssetRights[] = ${JSON.stringify(included, null, 2)};
`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  writeFileSync(`${root}src/characters/registry.ts`, buildRegistry());
  console.log('src/characters/registry.ts を生成しました');
}
