# touhou-pixel-grove — MASTER_SPEC
**版:** 1.0 / 2026-12-29  
**対象:** Claude Code / Codex  
**成果物:** 2頭身・16-bit風のコード生成型アニメーションキャラクター図鑑  
**開発言語:** TypeScript（ブラウザ上ではJavaScript）、HTML、CSS、Canvas 2D  
**初期配信:** GitHub Pages（静的Web、無料、サーバ不要）

## 0. 最優先指示
- 作業は新規ディレクトリ `touhou-pixel-grove/` の内部に限る。既存リポジトリ、親ディレクトリの設定、他作品、グローバル設定を変更しない。開始時に pwd / git status / git remote -v を確認し、新規プロジェクトかを確認する。既存の同名ディレクトリがあれば上書きせず停止する。
- まず本仕様と同梱 `CHARACTER_MASTER.json` を読み、実装計画を立てる。完成まで実装・テスト・修正を継続する。実装していない項目を完成と報告しない。
- 原作関連の固有名詞・作品情報は図鑑の事実データとして扱う。既存作品のキャラクター絵、ゲーム素材、固有の演出・楽曲を無断で再現・抽出・複製しない。キャラ絵の実装はユーザーが制作したデザイン、または利用・改変・公開の範囲が明示された提供素材に限る。素材未提供の人物は名前と作品情報を表示し、キャラクターの外観を再現しない中立的な未登録表示にする。
- エンジンの品質検証には、東方の既存キャラクターと識別可能な類似性のない独自デザイン（例：旅人、ロボット、森の精霊、浮遊する小動物、冒険者）を使用する。固有モーションは独自デザインまたは権利確認済みデザインに対してのみ実装する。
- 公式ガイドライン（https://touhou-project.news/guideline/ ）を公開直前に再確認する。東方Projectの非公式ファン図鑑であることを明記し、公式ロゴ・画像・音楽・ゲームデータを無断利用しない。コードのライセンスと素材の権利を分離する。図鑑閲覧と素材再配布は別の許諾として扱い、書き出しは素材ごとの権限で制御する。
- 本仕様は素材自体を提供するものではない。許諾済みデザインがない限り、全キャラの絵の制作完了を宣言しない。

## 1. 目的と完成像
Pixel Groveの「PNGを手作業で並べるのではなく、コードでピクセルとフレームを描画する」発想を活かし、数百の図鑑項目を管理できる汎用スプライトランタイムを作る。
- カタログ総数、検証済み数、素材登録済み数、全モーション完成数をそれぞれ可視化する。
- 全キャラクターを一覧・検索できる。素材が登録されたキャラクターはカード上で待機アニメーションし、詳細画面で10種の共通モーションと個別クリップを選択できる。
- 1キャラ1画像だけの静止画展示ではなく、ピクセル単位の素材、パレット、レイヤー階層、ポーズ、フレームイベントをデータ化し、実行時描画・プレビュー・許諾範囲内の書き出しを行う。
- desktop / tablet / mobile対応。日本語を既定、英語表示切替。図鑑とアニメーション検証機能を中心にし、対戦ゲームはスコープ外。

## 2. 技術参照
- upstream: https://github.com/goemon-labs/pixel-grove
- live: https://goemon-labs.github.io/pixel-grove/
- README: https://github.com/goemon-labs/pixel-grove/blob/main/README.md
- 実装例: https://github.com/goemon-labs/pixel-grove/blob/main/collection/1-16bit.js
- AI向けカタログ: https://github.com/goemon-labs/pixel-grove/blob/main/llms.txt
確認内容: JavaScript Canvasでフレーム番号を受けてcanvasを返す関数、文字グリッドとパレットのピクセル描画、パーツ別の座標と正弦波等による揺れ、12fps、5画風、CC0。README記載の33,000スプライトは2026-12-29の参照時点の値。上流はアニメーション絵のカタログであり、人型キャラクター用10動作リグを備えた汎用アニメーションエンジンとは見なさない。
- 本プロジェクトでは共通の座標・フレーム規約・状態機械・書き出し機構を独自設計する。
- 上流コードを部分的に使用する場合は commit SHA / path / 元ライセンスを THIRD_PARTY_NOTICES.md に記録し、必要な部分のみ取り込む。巨大な上流リポジトリ全体を同梱しない。
- パレット化された行文字列、RLE、数値座標等でスプライト層を表現する。素材自体についても権利管理を行う。

## 3. 全キャラクターのマスター管理
同梱JSONは調査開始用の暫定台帳（214項目）。正確な全数の断定ではない。174項目は二次資料を基にした初期候補、40項目は要追加照合。作品関連付けは暫定で、全登場作品の列挙ではない。
- TH01〜05（PC-98）、TH06〜20（Windows）、端数STG、共同制作の弾幕アクション、関連書籍・CDブックレットを対象とする。リメイクは新規人物でなければ登場作品だけ追加。
- 公式資料で名前と初出を確認する。固有名のない個別キャラ、別形態、設定上のみ、没設定、モブ種別、物品・ロボット等を個別区分する。二次創作設定のみの名称は公式名と混同しない。
- 同一人物は安定IDを維持し、別名・旧作表記・旧作/Windows等の版差分は aliases / variants で管理する。
- 別形態・分身は parentId / relation を付ける。独立人物数と表示項目数は別カウント。異名を理由に複製しない。
- 外見の情報がない人物について公式デザインを推定しない。
- 初期台帳の `secondary_source_seed` を自動で verified に変更しない。各項目に一次資料、ページや章、確認日を記録し、難しい場合は未確認のまま残す。
- 公式全作品一覧との突き合わせ、初出順、各作品の新規人物・登場のみの人物を照合。無名個体は命名せず作品+役割+出典で管理。設定のみの人物や群集を際限なく追加せず範囲を決めて監査記録を残す。
- 作品のマスターに新規登場0件の作品も含める。作品別カバレッジを表示する。

### 3.1 データスキーマ
```ts
type MotionId = 'idle'|'walk'|'run'|'jump'|'fly'|'attack'|'cast'|'hurt'|'victory'|'emote';
type CatalogCharacter = {
  id: string; nameJa: string; nameEn?: string; readingJa?: string;
  workId: string; additionalWorkIds: string[]; aliases: string[];
  kind: 'individual'|'unnamed_or_group'|'variant'|'mentioned'|'unused'|'object';
  parentId?: string;
  verification: 'secondary_source_seed'|'needs_review'|'verified';
  sourceUrls: string[]; evidence?: {url:string; location:string; checkedAt:string}[];
  assetStatus: 'not_provided'|'review_pending'|'approved'|'implemented'|'qa_pass';
  assetId: string|null;
};
type AssetRights = {
  assetId: string; provenance: string; creator: string;
  permissionEvidence: string; preview: boolean; export: boolean; sourceRedistribution: boolean;
  reviewDate: string; status: 'pending'|'approved'|'revoked';
};
```
JSON Schemaで必須値・ID一意性、参照整合、命名規則、出典、権利レコードの存在を検査する。作品情報と描画用データのディレクトリを混在させない。

## 4. アート仕様（オリジナルまたは許諾済みのデザイン用）
- 16-bitゲーム風の色面・明暗・輪郭。実機の厳密な色数制約ではなく、1キャラ16〜32色程度を目安にする。影色や髪のハイライトは共通の照明方向（左上）。
- 2頭身。頭の高さと首から足先までをおおむね1:1。帽子・尾・翼などの突起は頭身計測から除外。非人型は固有形状を尊重し、無理に人型化しない。
- 96×96論理ピクセル、基準接地 (48, 80)。身体本体は高さ48〜64pxを目標。大きなエフェクトのみ別96/192pxレイヤーにする。背景透明、表示は整数倍拡大、nearest-neighbor。
- 可動パーツの境界とオクルージョンを描き、単なる色替えだけで個性を表現しない。
- レイヤー順例: 後景FX → 後方付属物 → 後頭部 → 遠側手足 → 胴体 → 頭/表情 → 近側手足 → 前景付属物 → FX。
- 描画ソース: ドット文字配列またはRLE、パレット、アンカー、ピボット、順序、鏡映可否、モーション別差分。描画時の小数変換は整数へスナップ。アンチエイリアスによる半透明のにじみを避ける。
- 向き: front / side / back を設計可能にし、最初は side と向き反転を完成させる。左右非対称の素材は単純反転しない。正面・背面は対応フラグを明示する。
- 画像素材の許諾済み取り込み経路も用意するが、無許諾の画像検索・抽出・トレースは行わない。

## 5. モーション共通規格
固定12fpsでスプライトフレームを更新し、UI表示はrequestAnimationFrameで実行。時間を渡せば同じポーズを生成できる純粋な評価関数。ループ開始オフセットはIDをシードに決め、全員が同期して動かないようにする。

| ID | フレーム数（初期規格） | Loop | 設計・チェック |
|---|---:|:---:|---|
| idle | 24 | yes | 重心と呼吸、まばたき、付属物の遅延 |
| walk | 8 | yes | 接地、通過、持ち上げ、反対脚。足滑りを抑制 |
| run | 8 | yes | 前傾、腕振り、空中相、着地荷重 |
| jump | 12 | no | 予備動作、踏切、頂点、下降、着地、復帰 |
| fly | 12 | yes | 浮遊・翼などの対応パーツ、根元と先端の位相差 |
| attack | 12 | no | 溜め、主動作、impactイベント、戻り。独自の一般的な動き |
| cast | 18 | no | 構え、charge、release、余韻。独自FX |
| hurt | 6 | no | 反動、姿勢回復。高速点滅は避ける |
| victory | 18 | no | 喜び、ポーズを保持してidleへ |
| emote | 16 | no | 表情とジェスチャー、復帰 |

- 非人型で脚などがない場合は形状に応じた移動ポーズを割り当て、未対応を歩行モーション完成と偽らない。
- 状態: idleを基点に locomotion / airborne / action / reaction へ遷移。one-shotの完了時にはidleへ戻すかユーザーのループ設定に従う。
- animation events: footL / footR / takeoff / apex / land / impact / release / done。export metadataに含める。
- キャラ固有アニメーション（承認済み素材ごとに最低1クリップ）は `custom:<id>`。固有のポーズ、タイミング、付属物の変形だけでなく身体の動きも設計する。独自のスパーク・風・植物・機械等の汎用FXを使用可能。原作の固有スペル・ゲーム演出は再現しない。
- 二次動作: 髪、布、付属物等は部位ごとの振幅・位相遅れ・減衰を設定する。皮膚や装飾が不自然に離れないこと。
- 歩行は stridePx と cycleFrames から移動速度を計算。接地点の世界座標誤差を確認し、速度と足運びを一致させる。図鑑ではin-place、検証場ではroot motionありの双方を確認できる。
- 時間依存のランダム値は禁止。seeded PRNGのみ。静止時でもフレーム選択とシークできる。

## 6. アーキテクチャ
```
touhou-pixel-grove/
  index.html
  package.json
  vite.config.ts
  src/
    app/              # routing, UI, localization
    catalog/          # metadata query/filter/sort
    engine/
      pixel-buffer.ts # palette index buffer and clipping
      layer.ts        # parts, anchors, occlusion
      renderer.ts     # deterministic compositing
      motion.ts       # frame evaluation
      animator.ts     # FSM, loops, events
      scheduler.ts    # visibility/tick scheduling
      cache.ts        # capped frame cache
      fx.ts           # original generic procedural FX
    characters/       # original or approved render packs only
    export/           # PNG, sheets, GIF, standalone JS
    data/
      CHARACTER_MASTER.json
      works.json      # normalized generated index if needed
      asset-rights.json
    styles/
  tools/
    validate-data.mjs
    render-contact-sheets.mjs
    build-integrity-report.mjs
  tests/
    unit/
    visual/
    e2e/
  public/
    .nojekyll
  docs/
    ARCHITECTURE.md
    DATA_SOURCES.md
    ASSET_LICENSES.md
    QA_REPORT.md
  .github/workflows/ci.yml
  .github/workflows/pages.yml
  README.md
  README.en.md
  THIRD_PARTY_NOTICES.md
  LICENSE
```

### 6.1 描画インターフェース
```ts
type Direction = 'front'|'east'|'west'|'back';
type RenderInput = {
  assetId:string; motion:MotionId|string; frame:number;
  direction:Direction; seed:number; showFx:boolean;
};
interface PixelSpriteEngine {
  render(target: CanvasRenderingContext2D, input: RenderInput): void;
  describe(assetId: string, motion: string): {
    frames:number; fps:number; loop:boolean; events:Record<number,string[]>;
  };
}
```
Pixel Groveと同様のcanvas返却型アダプタ `sprite(frame)` は独自実装する。毎フレームcanvasをnewしない。描画順決定→ポーズ評価→レイヤー合成→FX→出力の責務分割。drawImageを使う場合はimageSmoothingEnabled=false。キャッシュキーはasset/version/motion/frame/direction/fx。

### 6.2 UI設計
- 最上段: 作品選択、キーワード検索、表示対象切替（全項目・人物・未確認・素材済み）、日本語/英語。
- グリッド: キャラ名・作品名・動くプレビュー（利用可能な素材のみ）・素材状態。記録のないカードは明確な中立表示。カード選択で詳細。
- 詳細: 大きいプレビュー、10モーションタブ、固有モーション、再生/停止、フレームスライダー、速度0.25/0.5/1/2倍、向き、背景（透過/明/暗）、整数倍ズーム、権限状態、出典。
- 全体比較: 同時にアニメーションするオリジナルデモと権利確認済み素材。名前に依存したプレースホルダーをキャラクターデザインとして描かない。
- 専用 Motion Lab: コンタクトシート、接地マーカー、ピボット、フレームイベント、オニオンスキン、FXオンオフ。
- スマホでは1〜3列の可変グリッド、詳細の操作は指で扱えるサイズ。キーボード操作、フォーカス、ラベル、prefers-reduced-motion対応。
- 左上のデバッグ切替で render fps、sprite fps、可視素材数、draw count、cache MB、エンジン/ビルド情報を表示。
- URL: ハッシュまたはクエリでcharacter ID/motion反映。直接リンク・ページ再読込時に404を出さない。ローカル保存はユーザー設定のみ。

### 6.3 書き出し
承認済み素材の export が true のときのみ有効。sourceRedistribution が false の場合はJSソースの配布を禁止。非公開素材は静的配信バンドルに含めない。
- PNG（1x, 2x, 4x）、透過。
- Sprite sheet PNG。1セル96×96、行=モーション、列=フレーム。可変フレームの余りを透明にし、余分なセルはmetadataで示す。別レイアウトにも対応。
- JSON metadata: frameRects, durationMs, pivot, hit/foot events, loop, direction, assetVersion, licenseRef。12fpsは83.333...ms、タイムスタンプは整数丸め誤差を蓄積させない。
- GIF（任意の承認素材のみ）。GIFの1/100秒制約に合わせて8/9csを配分し、12fpsの平均タイミングに近づける。第三者ライブラリのライセンス確認。
- 自己完結型JS（元素材の再配布許可が確認済みの場合だけ）。HTMLプレビューとZIPバッチ書き出しは同様に制御。
- 実際に開いて透明度、寸法、フレーム順、ループ、権利メタデータの付与を検証。

## 7. 性能
- 全カードで独立したsetIntervalを作らず共有scheduler。IntersectionObserverで不可視停止、必要時再開。タブ非表示時に停止。
- バッチ描画・事前コンパイルしたレイヤーとLRUフレームキャッシュ。キャッシュ既定64MiB上限。96×96 RGBAは1フレーム36KiB。全員・全フレームの事前キャッシュを禁止。
- 表示数を仮想化し、可視+近傍だけ描画。検索フィルタはデバウンス。
- 性能目標（未測定の受入基準）: 代表的PCで可視60体/12fpsを再生しながらUI操作60fps目標、代表的スマホで可視20体/12fps、メモリ上限、長時間で増加し続けない。実機名・ブラウザ・測定条件・実測値をQA_REPORTへ。未達時は静止化・段階描画・同時数上限を可視化する。

## 8. 実装フェーズ / 完了ゲート
1. 空の新規プロジェクト作成と依存導入。ソース一覧、README、仕様、元データ保存。既存プロジェクト未変更を確認。
2. JSON Schemaと検査スクリプト。暫定台帳を追加照合し、作品・人物の独立数を報告。設定のみや素材なしの分類を確立。
3. Pixel renderer + animation engine。オリジナル5デザイン（人型、非人型、浮遊、布、付属物など異なる構造）を作り、2頭身と10モーションの動作試験。承認済み提供素材がある場合のみ組み込み。
4. 図鑑UI、検索、作品フィルタ、詳細、フレームシーク、方向、拡大、性能表示。
5. 固有クリップ用データ形式、Motion Lab、透明PNG/シートなど権利制御付きエクスポート。
6. 段階的に許諾済み素材を登録。10モーションと独自クリップのコンタクトシート生成、目視チェック、自動検証。素材未登録項目はメタデータのみのまま明示。
7. パフォーマンス最適化、モバイル、アクセシビリティ、権利監査、CI/Pages。仮データ・未完成の水増し禁止。
8. 日本語READMEと英語README、仕組みの図、実際のオリジナルデモのGIF・スクリーンショット、実測値を記載して提出。公開用リポジトリは同名新規のみ。既存リポジトリのremoteを再利用しない。

## 9. テスト要件
| 分類 | 受入条件 |
|---|---|
| Schema | ID重複0、未知workId 0、素材参照エラー0、status整合 |
| Coverage | 全対象作品を監査。未確認件数を報告し、0と捏造しない |
| Pixel | 全テストフレームに描画あり、ピクセル境界クリッピング検査、透明余白 |
| Motion | 10共通のフレーム数とループ、固有クリップ登録、単なる平行移動だけでない変化 |
| Determinism | 同一入力のピクセルバッファhash一致、フレーム順に依存しない |
| Pivot | idle/walkの根元、jumpの着地、付属物の接続、左右反転検査 |
| Visual | 各モーションの全フレームを並べたcontact sheetを生成。オーバーラップ・欠損・色・接地を人がレビュー |
| UI E2E | キーワード、作品、詳細遷移、切替、pause/seek、zoom、スマホレイアウト |
| Export | PNG/GIF/JSONの復号・寸法・透明・フレーム順、権利がない場合は不可 |
| Performance | 30分連続再生、タブ切替、検索100回、可視カード数変更、キャッシュ上限 |
| Deploy | production build成功、相対パス、404なし、ネットワークエラーなし、Pages上でsmoke test |

推奨コマンド: npm ci / npm run lint / npm run typecheck / npm run validate:data / npm test / npm run test:e2e / npm run build / npm run qa:report。PlaywrightによるChromium、WebKit、モバイルviewport。CIは固定seed、固定時刻、比較用OS/ブラウザを記録して視覚差分の誤検出を防ぐ。各テストの成功数・失敗数を記録する。スクリーンショットを生成しただけでは品質合格としない。

## 10. GitHub Pages
- Viteのbaseは `/touhou-pixel-grove/`（リポジトリ名変更時に設定変更）。動的アセットのURLはimport.meta.env.BASE_URLを用いる。
- GitHub Actionsでmainへのpushとworkflow_dispatchのテスト→build→Pages deploy。PRはテストのみ。PagesはActions source。最小権限（contents read、pages write、id-token writeをデプロイjobだけ）。
- 既存プロジェクトへのpush禁止。新規公開リポジトリの作成またはpushは対象remote、公開範囲、ライセンス、権利監査が確認できた時のみ実施。資格情報・秘密情報をコミットしない。未許諾素材は含めない。
- 公開予定URL: https://kumi0708.github.io/touhou-pixel-grove/ （アカウント・リポジトリが一致した場合の予定先。存在を保証しない。）
- ページ内に非公式、原作名、出典、素材権利、連絡先（提供された場合）、更新日。無料閲覧。ソースとデータをそれぞれ適切なライセンス表記に分ける。
- README.md日本語を既定、README.en.mdへのリンク。開発手順、描画パイプライン図、データ構造、モーション評価、性能実測、権利ポリシー、未実装・未確認件数、スクリーンショット。
- 最終報告はgit status、commit、テスト実測、各ファイルのパス、権利確認状態、公開URLの実アクセス確認、残作業を列挙。

## 11. 参考資料と監査
公式ガイドライン: https://touhou-project.news/guideline/
キャラクター一覧（調査用・二次資料）: https://w.atwiki.jp/aniwotawiki/pages/3087.html
Windows・書籍・CD候補: https://hmts.jp/toho-project/character-hayami
旧作: https://hmts.jp/toho-project/character-hayami-pc98
錦上京: https://hmts.jp/toho-project/kinjoukyou-character
公式記念サイト: https://touhou-x.jp/character/
New Classic（参考、再登場扱い）: https://www.nintendo.com/jp/topics/article/eae2d006-bedf-4be2-b714-f2ee8fbbb5b7
上記は2026-12-29時点の調査起点。一覧の定義は資料によって異なるため、照合と更新履歴を残す。図鑑テキストは事実を自分の言葉でまとめ、第三者の解説文章・画像を転載しない。

## 12. Claude Codeへの作業開始指示
新規プロジェクトでこのMASTER_SPECとCHARACTER_MASTERを読み込み、対象範囲とデータ検証ルールを理解してから実装を開始せよ。まずオリジナルデモ5体で描画と10モーションを完成させ、次に図鑑・Motion Lab・権利制御付き出力を実装し、全台帳項目の照合を行う。提供済みで公開可能なデザインだけをアニメーション部品として登録し、その他はメタデータのみ表示せよ。実行していないテストや未登録キャラの完成を報告してはならない。既存プロジェクトを一切変更せず、受入基準を満たすまで実装・検証・修正を行い、完成後は新規GitHub Pages公開手順と実測QA結果を報告せよ。
