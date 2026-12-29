// 本番ビルド(dist)の検査。参照切れ・外部読み込み・未承認素材・個人情報の混入を調べ、結果を docs/qa/integrity.json に残す。
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync, mkdirSync } from 'node:fs';
import { extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';

const root = fileURLToPath(new URL('../', import.meta.url));
const dist = `${root}dist/`;
const base = process.env.BASE_PATH ?? '/touhou-pixel-grove/';
if (!existsSync(`${dist}index.html`)) {
  console.error('dist がありません。先に npm run build を実行してください');
  process.exit(1);
}
const files = readdirSync(dist, { recursive: true }).map(String).filter((f) => statSync(dist + f).isFile());
const read = (f) => readFileSync(dist + f, 'utf8');
const errors = [];
const checks = {};
const check = (name, list) => { checks[name] = list.length === 0 ? 'pass' : list; errors.push(...list.map((e) => `${name}: ${e}`)); };

const missing = [], external = [];
const visit = (from, ref) => {
  if (ref.startsWith('data:') || ref.startsWith('#')) return;
  if (/^(https?:)?\/\//.test(ref)) return external.push(`${from}: ${ref}`);
  const path = ref.startsWith(base) ? ref.slice(base.length) : ref.startsWith('/') ? null : from.replace(/[^/]*$/, '') + ref.replace(/^\.\//, '');
  if (path === null || !existsSync(dist + path)) missing.push(`${from}: ${ref}`);
};
for (const [, ref] of read('index.html').matchAll(/(?:src|href)="([^"]+)"/g)) visit('index.html', ref);
for (const f of files.filter((n) => n.endsWith('.css'))) for (const [, ref] of read(f).matchAll(/url\(["']?([^"')]+)/g)) visit(f, ref);
check('参照先のファイルがすべてある', missing);
check('外部から読み込む資源がない', external);

const { assets } = JSON.parse(readFileSync(`${root}src/data/asset-rights.json`, 'utf8'));
const allowed = new Set(assets.filter((a) => a.status === 'approved' && a.preview).map((a) => a.assetId));
const js = files.filter((f) => f.endsWith('.js')).map(read).join('\n');
// コードで描いた素材は version、原画のデータは name が続く。権利レコードと台帳はどちらでもない
const packs = [...js.matchAll(/assetId:\s*[`"']([a-z0-9-]+)[`"']\s*,\s*(?:version|name):/g)].map((m) => m[1]);
check('承認済み素材だけを含む', packs.filter((id) => !allowed.has(id)).map((id) => `未承認: ${id}`));
check('未承認素材の記録も含まない', assets.filter((a) => !allowed.has(a.assetId) && js.includes(a.assetId)).map((a) => a.assetId));
check('承認済み素材をすべて含む', [...allowed].filter((id) => !packs.includes(id)).map((id) => `不足: ${id}`));
check('画像・音声の混入がない', files.filter((f) => !['.html', '.js', '.css', '.woff', '.woff2', '.svg', '.txt'].includes(extname(f)) && f !== '.nojekyll'));
const text = files.filter((f) => /\.(html|js|css|svg|txt)$/.test(f) && !f.startsWith('licenses/'));
check('メールアドレスや手元のパスを含まない', text.filter((f) => /[\w.+-]+@[\w-]+\.(com|jp|net|org)\b|\/Users\/|\/home\/\w/.test(read(f))));
check('必要な固定ファイルがある', ['.nojekyll', 'icon.svg', 'licenses/DotGothic16-OFL.txt'].filter((f) => !existsSync(dist + f)));
check('非公式の表示を含む', js.includes('非公式ファン図鑑') ? [] : ['表示文がない']);

const size = (list) => list.reduce((n, f) => n + statSync(dist + f).size, 0);
const report = {
  generatedAt: new Date().toISOString(), base, checks, packs: packs.sort(),
  size: {
    files: files.length, totalBytes: size(files),
    jsBytes: size(files.filter((f) => f.endsWith('.js'))), jsGzipBytes: gzipSync(js).length,
    fontBytes: size(files.filter((f) => /\.woff2?$/.test(f))),
  },
  errors,
};
mkdirSync(`${root}docs/qa`, { recursive: true });
writeFileSync(`${root}docs/qa/integrity.json`, `${JSON.stringify(report, null, 2)}\n`);
for (const [name, r] of Object.entries(checks)) console.log(`${r === 'pass' ? '合格' : '不合格'}  ${name}`);
console.log(`ファイル${files.length}件 / JS ${(report.size.jsBytes / 1024).toFixed(0)}KB（gzip ${(report.size.jsGzipBytes / 1024).toFixed(0)}KB）/ 書体 ${(report.size.fontBytes / 1024).toFixed(0)}KB`);
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
