import { settings } from './settings.ts';

export type Lang = 'ja' | 'en';

const dict = {
  title: ['東方ピクセルグローブ', 'Touhou Pixel Grove'],
  unofficial: ['東方Projectの二次創作による非公式ファン図鑑です。上海アリス幻樂団とは関係ありません。', 'An unofficial fan-made index derived from the Touhou Project. Not affiliated with Team Shanghai Alice.'],
  navCatalog: ['図鑑', 'Index'], navCompare: ['見くらべ', 'Compare'], navLab: ['モーション検証', 'Motion Lab'], navWorks: ['作品', 'Works'], navAbout: ['権利と出典', 'Rights'],
  debug: ['計測', 'Stats'], skip: ['本文へ移動', 'Skip to content'],
  heroLead: ['コードだけで動く2頭身ドット絵の標本と、214項目の人物台帳。', 'Two-heads-tall pixel art drawn entirely in code, beside a 214-entry character ledger.'],
  heroNote: ['いま動いている5体は、エンジン検証用のオリジナルキャラクターです。', 'The five shown here are original characters made to test the engine.'],
  statEntries: ['台帳の項目', 'Ledger entries'], statNames: ['公式名称を照合', 'Names checked'], statDebut: ['初出まで検証', 'Debut verified'], statAssets: ['素材登録', 'With artwork'], statMotions: ['全モーション完成', 'Motion-complete'],
  statIndividuals: ['うち人物', 'individuals'],
  pauseAll: ['すべて止める', 'Pause all'], playAll: ['すべて動かす', 'Play all'],
  search: ['名前・読み・作品で検索', 'Search by name, reading, or work'], work: ['作品', 'Work'], allWorks: ['すべての作品', 'All works'], scope: ['表示対象', 'Show'],
  scopeAll: ['全項目', 'All'], scopePeople: ['人物', 'People'], scopeUnchecked: ['名称未照合', 'Unchecked'], scopeAssets: ['素材あり', 'With art'],
  sort: ['並び順', 'Sort'], sortLedger: ['台帳順', 'Ledger'], sortReading: ['五十音順', 'Kana'],
  results: ['{n}件', '{n} results'], noAssetsYet: ['台帳の人物で、素材が登録されたものはまだありません', 'No ledger entry has registered artwork yet'], noResults: ['条件に合う項目がありません', 'Nothing matches these filters'], reset: ['条件を消す', 'Clear filters'],
  demoSection: ['検証用オリジナル（台帳には含みません）', 'Original test characters (not part of the ledger)'],
  noAsset: ['素材未登録', 'No art'], original: ['オリジナル', 'Original'],
  noAssetLong: ['この人物の絵は登録されていません', 'No artwork is registered for this entry'],
  noAssetWhy: ['利用を許諾されたデザインの提供がないため、名前と出典だけを載せています。外見は推測して描きません。', 'No licensed design has been provided, so only the name and sources are listed. The appearance is not guessed at.'],
  noAssetHow: ['素材を登録する手順', 'How to register artwork'],
  back: ['図鑑へ戻る', 'Back to the index'], notFound: ['ページが見つかりません', 'Page not found'], notFoundHint: ['アドレスを確認するか、図鑑から探してください。', 'Check the address, or find it from the index.'],
  reading: ['読み', 'Reading'], id: ['ID', 'ID'], kind: ['区分', 'Kind'], debutWork: ['作品（暫定）', 'Work (provisional)'], otherWorks: ['ほかの登場作品', 'Other appearances'], aliases: ['別名・別表記', 'Aliases'], parent: ['もとの人物', 'Based on'],
  verification: ['検証状態', 'Verification'], nameCheck: ['公式名称の照合', 'Official name check'], evidence: ['照合した資料', 'Evidence'], sources: ['調査に使った二次資料', 'Secondary sources'], notes: ['照合メモ', 'Audit notes'],
  kind_individual: ['人物', 'Individual'], kind_unnamed_or_group: ['無名・集団', 'Unnamed or group'], kind_variant: ['別形態', 'Variant'], kind_mentioned: ['言及のみ', 'Mentioned only'], kind_unused: ['未使用', 'Unused'], kind_object: ['物品', 'Object'],
  ver_secondary_source_seed: ['二次資料のみ', 'Secondary sources only'], ver_needs_review: ['要追加照合', 'Needs review'], ver_verified: ['初出まで検証済み', 'Verified'],
  name_none: ['未照合', 'Not checked'], name_official_match: ['一致', 'Match'], name_official_other_spelling: ['表記が異なる', 'Different spelling'],
  short_none: ['名称未照合', 'Unchecked'], short_official_match: ['名称照合済', 'Checked'], short_official_other_spelling: ['別表記あり', 'Alt. spelling'],
  evidenceScope: ['確認できたのは名前と作品への登場です。初出かどうかはこの資料に書かれていません。', 'This confirms the name and the appearance. The page does not state whether it is a debut.'],
  motions: ['モーション', 'Motions'], customMotions: ['固有モーション', 'Signature motion'],
  m_idle: ['待機', 'Idle'], m_walk: ['歩く', 'Walk'], m_run: ['走る', 'Run'], m_jump: ['跳ぶ', 'Jump'], m_fly: ['飛ぶ', 'Fly'], m_attack: ['攻撃', 'Attack'], m_cast: ['発動', 'Cast'], m_hurt: ['被弾', 'Hurt'], m_victory: ['勝利', 'Victory'], m_emote: ['あいさつ', 'Emote'],
  play: ['再生', 'Play'], pause: ['停止', 'Pause'], prev: ['1フレーム戻す', 'Previous frame'], next: ['1フレーム進める', 'Next frame'], frame: ['フレーム', 'Frame'], frames: ['{n}フレーム', '{n} frames'],
  speed: ['速度', 'Speed'], direction: ['向き', 'Direction'], east: ['右', 'East'], west: ['左', 'West'], front: ['正面', 'Front'], backDir: ['背面', 'Back'], unsupported: ['未制作', 'Not made yet'],
  background: ['背景', 'Background'], bg_clear: ['透過', 'Clear'], bg_light: ['明', 'Light'], bg_dark: ['暗', 'Dark'], zoom: ['拡大', 'Zoom'], size: ['大きさ', 'Size'], event: ['イベント', 'Event'],
  repeat: ['1回動作も繰り返す', 'Repeat one-shots'], fx: ['エフェクト', 'Effects'],
  loopKind: ['ループ', 'loop'], oneShot: ['1回', 'one-shot'],
  exportTitle: ['書き出し', 'Export'], exportFrame: ['このフレーム', 'This frame'], exportMotion: ['このモーション', 'This motion'], exportAll: ['全モーション', 'All motions'],
  sheetRows: ['シート（行別）', 'Sheet by row'], sheetPacked: ['シート（詰め）', 'Sheet, packed'], saved: ['{f} を保存しました', 'Saved {f}'], working: ['作成中…', 'Working…'], failed: ['書き出しに失敗しました: {e}', 'Export failed: {e}'],
  denied_no_record: ['権利レコードがないため書き出せません', 'Export is off: there is no rights record'], denied_not_approved: ['利用許諾が承認されていないため書き出せません', 'Export is off: the licence is not approved'], denied_preview_denied: ['表示が許可されていません', 'Preview is not permitted'], denied_export_denied: ['この素材は書き出しが許可されていません', 'Export is not permitted for this artwork'], denied_source_denied: ['ソースの再配布が許可されていないため、JSとHTMLは書き出せません', 'JS and HTML are off: source redistribution is not permitted'],
  rightsTitle: ['権利', 'Rights'], license: ['ライセンス', 'Licence'], creator: ['制作', 'Creator'], provenance: ['由来', 'Provenance'], reviewed: ['確認日', 'Reviewed'], permission: ['許可範囲', 'Permitted'], permPreview: ['表示', 'Preview'], permExport: ['書き出し', 'Export'], permSource: ['ソース再配布', 'Source redistribution'],
  structure: ['構造', 'Structure'], openLab: ['モーション検証で開く', 'Open in Motion Lab'],
  labLead: ['フレームごとの接地・軸・イベント・描画順を確かめる場所です。', 'Inspect contact points, pivot, events, and draw order frame by frame.'],
  character: ['キャラクター', 'Character'], motion: ['モーション', 'Motion'], overlays: ['重ねて表示', 'Overlays'], onion: ['前後のフレーム', 'Onion skin'], pivot: ['軸と地面', 'Pivot and ground'], contacts: ['接地点', 'Contacts'], bounds: ['描画範囲', 'Bounds'],
  contactSheet: ['コンタクトシート', 'Contact sheet'], eventsTitle: ['フレームイベント', 'Frame events'], noEvents: ['イベントはありません', 'No events'], layersTitle: ['描画順（奥から手前）', 'Draw order, back to front'],
  track: ['移動の検証', 'Root motion'], trackIn: ['その場', 'In place'], trackRoot: ['実際に前進', 'Root motion'], trackNote: ['地面の印は足が触れた位置です。前進中に印と足がずれなければ、足は滑っていません。', 'Marks show where a foot touched down. If foot and mark stay together while moving, there is no sliding.'],
  slip: ['接地中のずれ', 'Slip while planted'], stride: ['1周の前進', 'Distance per cycle'], noTravel: ['このモーションは前進しません', 'This motion does not travel'],
  fsm: ['状態の切り替え', 'State machine'], fsmNote: ['1回動作の途中で押すと、終わってから切り替わります。被弾だけは割り込みます。', 'Requests during a one-shot wait until it ends. Only Hurt interrupts.'], state: ['状態', 'State'], queued: ['予約', 'Queued'], none: ['なし', 'none'],
  state_idle: ['待機', 'idle'], state_locomotion: ['移動', 'locomotion'], state_airborne: ['空中', 'airborne'], state_action: ['動作', 'action'], state_reaction: ['反応', 'reaction'],
  compareLead: ['同じ動きを並べて、骨格の違いがどう出るかを見くらべます。', 'The same motion side by side, across different body structures.'], count: ['表示数', 'Count'], countNote: ['増やすと負荷の確認に使えます', 'Raise it to test load'],
  worksLead: ['作品ごとの台帳の埋まり具合です。新しい人物がいない作品も載せています。', 'Ledger coverage by work, including works that introduce no one new.'], year: ['年', 'Year'], debutCount: ['初出（暫定）', 'Debut (prov.)'], appearCount: ['登場', 'Also in'], checkedCount: ['名称照合', 'Checked'], assetCount: ['素材', 'Art'], titleCheck: ['作品名の確認', 'Title check'], confirmed: ['確認済', 'Confirmed'], unconfirmed: ['未確認', 'Unconfirmed'],
  media_pc98: ['PC-98', 'PC-98'], media_windows: ['Windows', 'Windows'], media_book: ['書籍', 'Books'], media_cd: ['音楽CD', 'Music CDs'], media_remake: ['リメイク', 'Remakes'],
  external: ['外部サイト', 'external site'], updated: ['データ更新日', 'Data as of'], close: ['閉じる', 'Close'],
} as const satisfies Record<string, readonly [string, string]>;

export type Key = keyof typeof dict;

export function t(key: Key, values: Record<string, string | number> = {}): string {
  const text: string = dict[key][settings.lang === 'en' ? 1 : 0];
  return text.replace(/\{(\w+)\}/g, (_, name: string) => String(values[name] ?? ''));
}

export const pick = (text: { ja: string; en: string }): string => text[settings.lang];
