import { DATA_AS_OF } from '../../catalog/catalog.ts';
import { RIGHTS } from '../../characters/registry.ts';
import { externalLink, h, type View } from '../dom.ts';
import { t } from '../i18n.ts';
import type { Route } from '../router.ts';
import { settings } from '../settings.ts';

const CONTACT: string | undefined = import.meta.env.VITE_CONTACT_URL;

const SOURCES = [
  ['https://touhou-project.news/guideline/', '東方Projectの二次創作ガイドライン', 'Touhou Project fan-work guidelines'],
  ['https://touhou-x.jp/character/', '東方Project 25周年記念サイト（人物一覧）', 'Touhou Project 25th anniversary site: characters'],
  ['https://touhou-x.jp/history/', '同（年表）', 'Same site: history'],
  ['https://hmts.jp/toho-project/character-hayami', '東方キャラ早見表（二次資料）', 'Character table (secondary)'],
  ['https://hmts.jp/toho-project/character-hayami-pc98', '同 旧作（二次資料）', 'Character table, PC-98 (secondary)'],
  ['https://hmts.jp/toho-project/kinjoukyou-character', '東方錦上京の人物（二次資料）', 'TH20 characters (secondary)'],
  ['https://w.atwiki.jp/aniwotawiki/pages/3087.html', 'キャラクター一覧（二次資料。今回は自動取得できず、再照合していません）', 'Character list (secondary; could not be fetched for this audit)'],
] as const;

export function aboutView(route: Route): View {
  const ja = settings.lang === 'ja';
  const l = (a: string, b: string) => (ja ? a : b);
  const register = h('section', { id: 'register', tabindex: -1 },
    h('h2', {}, l('素材を登録する手順', 'How to register artwork')),
    h('ol', {},
      h('li', {}, l('デザインの作者から、表示・書き出し・ソース再配布のそれぞれについて許諾を得て、記録を残します。', 'Get permission from the design’s creator for preview, export, and source redistribution, and keep a record of it.')),
      h('li', {}, l('asset-rights.json に権利レコードを追加します。承認済みになるまで、素材は配信ファイルに含まれません。', 'Add a rights record to asset-rights.json. Until it is approved, the artwork stays out of the published files.')),
      h('li', {}, l('コードで描いた素材、または許諾済みのスプライトシートを登録し、sources.json に追加します。', 'Add the artwork as drawing code or as a licensed sprite sheet, and list it in sources.json.')),
      h('li', {}, l('検査とテストを通し、台帳の assetId に結びつけます。', 'Pass validation and tests, then link the ledger entry through assetId.'))),
    h('p', { class: 'muted' }, l('詳しい手順はリポジトリの docs/ASSET_LICENSES.md にあります。', 'Full steps are in docs/ASSET_LICENSES.md in the repository.')));
  if (route.id === 'register') setTimeout(() => { register.scrollIntoView(); register.focus({ preventScroll: true }); });
  return {
    title: t('navAbout'),
    el: h('div', { class: 'page prose' },
      h('header', { class: 'entry-head' }, h('h1', { tabindex: -1 }, t('navAbout')), h('p', {}, t('unofficial'))),
      h('section', {}, h('h2', {}, l('この図鑑について', 'About this index')),
        h('p', {}, l('原作は上海アリス幻樂団（ZUN）の「東方Project」です。人物名と作品名は、作品を参照するための事実として載せています。人物のドット絵は、原作の画像を取り込んだりなぞったりせず、新しく描いた二次創作です。8人は全身の動きまでコードで描き、51件は文章の資料をもとに24×24ドットで描き足しました。残りの117人はプロジェクト所有者が自分で描いた24×24ドットの原画を、形を変えずに立体の粒へ加工しました。立体ドットの作りはドットフィギュア「Pixtone」を参考にしていますが、粒の並びや造形は写していません。商品やメーカーとは関係ありません。原作の画像・音楽・ゲームデータ・公式ロゴは使っていません。', 'The original work is the Touhou Project by Team Shanghai Alice (ZUN). Character and work names appear as factual references. The pixel art of those characters is fan art drawn from scratch, not copied or traced. Eight characters are fully animated in code, and 51 more entries were drawn as 24×24 dots from written descriptions; the other 117 are the project owner’s own 24×24 originals, rendered as cubes without changing their shapes. The cube construction is inspired by the Pixtone pixel figures, but their cube layouts and sculpts were not copied, and there is no affiliation with the product or its maker. No original images, music, game data, or official logos are used.')),
        h('p', {}, l('無料で閲覧できます。広告や課金はありません。', 'It is free to view, with no ads or payments.')),
        CONTACT && h('p', {}, l('連絡先: ', 'Contact: '), externalLink(CONTACT)),
        h('p', {}, `${t('updated')}: ${DATA_AS_OF}`)),
      h('section', {}, h('h2', {}, l('権利の区分', 'Who holds what')),
        h('dl', { class: 'facts' },
          h('dt', {}, l('コード', 'Code')), h('dd', {}, 'MIT License'),
          h('dt', {}, l('東方Projectの人物のドット絵', 'Pixel art of Touhou Project characters')), h('dd', {}, l('東方Projectの二次創作です。CC0の対象ではありません。使うときは公式ガイドラインに従ってください。', 'Fan work of the Touhou Project. It is not CC0; follow the official guidelines when you use it.')),
          h('dt', {}, l('検証用オリジナル5体の絵', 'Artwork of the five test characters')), h('dd', {}, 'CC0 1.0'),
          h('dt', {}, l('人物名・作品名', 'Character and work names')), h('dd', {}, l('それぞれの権利者に帰属します。上のライセンスの対象ではありません。', 'Belong to their respective holders and are not covered by the licences above.')),
          h('dt', {}, l('見出しの書体', 'Heading typeface')), h('dd', {}, 'DotGothic16 / ', h('a', { href: `${import.meta.env.BASE_URL}licenses/DotGothic16-OFL.txt` }, 'SIL Open Font License 1.1')))),
      h('section', {}, h('h2', {}, l('登録済み素材の権利', 'Rights of registered artwork')),
        h('div', { class: 'table-wrap', tabindex: 0, role: 'region', 'aria-label': t('rightsTitle') }, h('table', { class: 'works' },
          h('thead', {}, h('tr', {}, ['ID', t('license'), t('permPreview'), t('permExport'), t('permSource'), t('reviewed')].map((x) => h('th', { scope: 'col' }, x)))),
          h('tbody', {}, RIGHTS.map((a) => h('tr', {}, h('th', { scope: 'row' }, a.assetId), h('td', {}, a.license),
            [a.preview, a.export, a.sourceRedistribution].map((v) => h('td', {}, v ? '○' : '×')), h('td', {}, a.reviewDate))))))),
      register,
      h('section', {}, h('h2', {}, l('資料', 'Sources')),
        h('ul', {}, SOURCES.map(([url, a, b]) => h('li', {}, externalLink(url, l(a, b))))),
        h('p', { class: 'muted' }, l('描画の発想は Pixel Grove（CC0 1.0）を参考にしました。コードは取り込んでいません。', 'The drawing approach was inspired by Pixel Grove (CC0 1.0). None of its code is included.'), ' ', externalLink('https://github.com/goemon-labs/pixel-grove', 'Pixel Grove')))),
  };
}
