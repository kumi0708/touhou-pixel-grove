# 素材の権利

コードのライセンスと、絵の権利は別に管理します。絵の扱いを決めるのは [src/data/asset-rights.json](../src/data/asset-rights.json) だけです。

## ライセンスの区分

| 対象 | ライセンス |
|---|---|
| ソースコード（`src/`、`tools/`、`tests/`。`src/characters/` にある絵の定義を除く） | MIT（[LICENSE](../LICENSE)） |
| 東方Projectの人物のドット絵（`src/characters/touhou/`、`docs/images/` 内の描画結果） | 東方Projectの二次創作。MITとCC0の対象外 |
| 描き足した71件のドット絵（`src/characters/drawn/`、`docs/images/drawn.png`） | 東方Projectの二次創作。MITとCC0の対象外 |
| 原画をもとにした117人のドット絵（`src/characters/gallery/`、`docs/images/gallery.png`） | プロジェクト所有者による東方Projectの二次創作。MITとCC0の対象外 |
| 検証用オリジナル5体の絵と動き（`src/characters/` 直下の各キャラクター、`docs/images/` 内の描画結果） | CC0 1.0 |
| 台帳などの事実データ（`CHARACTER_MASTER.json`、`data-sources/`、`src/data/`） | 編集物としての権利は主張しない（CC0 1.0） |
| 人物名・作品名 | それぞれの権利者に帰属。上のライセンスの対象外 |
| 見出しの書体 | SIL OFL 1.1（[THIRD_PARTY_NOTICES.md](../THIRD_PARTY_NOTICES.md)） |

<a id="touhou-fan-art"></a>

## 東方Projectの人物のドット絵

| 素材ID | 台帳 | 名前 | 固有の動作 |
|---|---|---|---|
| `fanart-reimu` | th01-01 | 博麗霊夢 | お茶でひと息 |
| `fanart-marisa` | th02-04 | 霧雨魔理沙 | きのこを見つける |
| `fanart-rumia` | th06-01 | ルーミア | 両手を広げてふらふら |
| `fanart-cirno` | th06-03 | チルノ | 氷の柱をつくる |
| `fanart-sakuya` | th06-07 | 十六夜咲夜 | 懐中時計を確かめる |
| `fanart-remilia` | th06-08 | レミリア・スカーレット | 日傘をさす |
| `fanart-flandre` | th06-09 | フランドール・スカーレット | ぬいぐるみを抱きしめる |
| `fanart-youmu` | th07-07 | 魂魄妖夢 | 剣の型 |

- 東方Projectの二次創作です。原作者や上海アリス幻樂団の監修・承認を受けたものではありません。
- [公式の二次創作ガイドライン](https://touhou-project.news/guideline/)（2024年5月31日版）を根拠に公開しています。個別の許諾は受けていません。
- このリポジトリのために、コードとして新しくデザインしました（Claude Code による生成）。髪や服の色、持ち物など、その人物と分かる特徴は原作の設定に基づきます。原作の画像、ゲームのスプライト、他者の二次創作は、取り込みもなぞりもしていません。
- 立方体を積んだ質感、頭の大きい比率、縦長の点の目は、グッドスマイルカンパニーの商品ページで見たドットフィギュア「Pixtone 東方Project シリーズ1」を参考にしました。商品には霊夢と妖夢も含まれます。粒の並び、造形、写真は写しておらず、8人とも粒の配置を新しく決めました。この商品やメーカーとの提携・承認はありません。
- 固有の動作は、日常のしぐさとして新しく作りました。原作の技や演出は再現していません。
- サイトは無料で、広告も課金もありません。
- 絵をPNGやGIFで使うときも、公式ガイドラインに従い、二次創作であることを明記してください。
- 単体で動くJSとHTMLの書き出しは止めてあります（`sourceRedistribution: false`）。
- この節が、権利レコードの `permissionEvidence` が指す記録です。

<a id="owner-art"></a>

## 原画をもとにした117人

- 素材IDは `owner-<台帳のID>` です。対応表は [data-sources/gallery.json](../data-sources/gallery.json) にあります。
- 原画は、プロジェクト所有者が自分で描いた24×24ドットの東方Projectの二次創作です。所有者の申告を根拠に登録しています。
- 加工は [tools/import-dots.mjs](../tools/import-dots.mjs) で行います。外側の黒い縁取りを外し、1ドットを3px角の立方体にします。ドットの並びとポーズは変えません。
- コードで描いた8人にも原画がありますが、10動作がそろっている今の絵を残しました。
- 赤蛮奇の別の姿は、原画が2コマです。抜けている1コマは立ちのコマで補いました。
- 表示だけを許可しています。書き出しと再配布は止めてあります（`export: false`、`sourceRedistribution: false`）。
- 加工前の原画は、このリポジトリに入れていません。
- [公式の二次創作ガイドライン](https://touhou-project.news/guideline/)に従います。原作者や上海アリス幻樂団の監修・承認を受けたものではありません。
- この節が、権利レコードの `permissionEvidence` が指す記録です。

<a id="drawn-dots"></a>

## 描き足した71件

- 素材IDは `fandot-<台帳のID>` です。所有者の原画がない人物を、同じ24×24ドット・3コマで描きました（Claude Code による生成）。
- 形と色は [tools/drawn/](../tools/drawn/) に書いてあり、[tools/draw-dots.mjs](../tools/draw-dots.mjs) で `src/characters/drawn/` に書き出します。
- 髪や服の色、持ち物などの特徴は、[Danbooru Wiki](https://danbooru.donmai.us/wiki_pages/fossilized_wonders) の人物説明の文章とタグで確かめました。書籍の人物などは、[東方茨歌仙](https://ja.wikipedia.org/wiki/東方茨歌仙_〜_Wild_and_Horned_Hermit.)・東方鈴奈庵の日本語版Wikipediaと、ニコニコ大百科（[ホフゴブリン](https://dic.nicovideo.jp/a/ホフゴブリン)、朱鷺子）の文章も使いました。画像は開かず、取り込みもなぞりもしていません。説明の文章も転載していません。
- 頭身と目の位置は、所有者の原画とそろえました。原画の画素は使っていません。
- 小さなドット絵にするため、細かい模様や装飾は省いています。原作の姿を正確に再現した資料ではありません。
- 表示と、PNG・GIFなどの書き出しを許可しています。単体で動くJSとHTMLの書き出しは止めてあります。
- [公式の二次創作ガイドライン](https://touhou-project.news/guideline/)に従います。原作者や上海アリス幻樂団の監修・承認を受けたものではありません。
- この節が、権利レコードの `permissionEvidence` が指す記録です。

<a id="garden"></a>

## 箱庭の景色とせりふ

- 建物、木、水辺、小物の絵は、このリポジトリのためにコードで新しく描きました（Claude Code による生成）。画像は取り込んでいません。形は公式の設定画を写したものではなく、場所の名前から考えた簡略化です。
- せりふと話しぶりは、すべてこのサイトのための創作です。原作のせりふは使っていません。
- 東方Projectの二次創作として扱い、[公式の二次創作ガイドライン](https://touhou-project.news/guideline/)に従います。
- 人物と場所の対応は [DATA_SOURCES.md](DATA_SOURCES.md#縁のある場所) にあります。

<a id="original-demo-characters"></a>

## 検証用オリジナル5体

| 素材ID | 名前 | 構造 |
|---|---|---|
| `original-tomori` | トモリ | 人型、外套と襟巻き、長い持ち物 |
| `original-haruka` | ハルカ | 人型、大きな背嚢、左右非対称の装備 |
| `original-kaname` | カナメ | 硬い箱形、画面の表情、伸縮する腕 |
| `original-kokemaru` | コケマル | 脚のない一体型、潰れと伸び |
| `original-watage` | ワタゲ | 地面に触れない小動物、長い尾 |

- 5体はこのリポジトリのために、コードとして新しく設計しました（Claude Code による生成）。
- 既存作品の画像・スプライト・設定画は参照していません。東方Projectの人物を表すものでもありません。
- 表示、書き出し、改変、再配布を CC0 1.0 で許可します。
- この節が、権利レコードの `permissionEvidence` が指す記録です。

## 絵のない人物

台帳の214項目のうち、上の196件を除く18項目には絵がなく、`assetStatus` は `not_provided` です。画面には名前・作品・出典だけを出し、外見を推測した絵やシルエットは描きません。名前だけの登場、姿の説明が見つからないもの、公式の姿が確かめられないものです。

## 許可の種類

| 項目 | 許可されること |
|---|---|
| `preview` | サイトでの表示。これがないと配信ファイルにも入らない |
| `export` | PNG・GIF・シート・JSON・ZIPの書き出し |
| `sourceRedistribution` | 単体で動くJSとHTMLの書き出し |

`status` が `approved` でない素材は、3項目の値にかかわらず使えません。

## 絵の追加

1. **許諾を得る。** 表示・書き出し・ソース再配布のそれぞれについて、デザインの作者から許可を得て、文面を残します。自分で新しく描く場合は、何を根拠に公開するかを書き残します。東方Projectの人物を描いたデザインは、[公式ガイドライン](https://touhou-project.news/guideline/)の範囲内であることも確かめます。
2. **権利レコードを追加する。** `src/data/asset-rights.json` に `status: "pending"` で追加し、証跡の場所を `permissionEvidence` に書きます。証跡に個人情報があれば、公開リポジトリには置かず、参照番号だけを書きます。
3. **絵を用意する。** 次のどちらかです。
   - コードで描く: `src/characters/` に `CharacterPack` を書きます。書き方は [ARCHITECTURE.md](ARCHITECTURE.md) にあります。
   - 画像を取り込む: 書き出し機能と同じ形式のシートPNGとJSONを用意し、`node tools/import-sheet.mjs --asset <ID> --sheet sheet.png --meta sheet.json --out src/characters/<名前>.json` を実行します。出力を `createFramePack()` で包みます。半透明の画素と64色以上の画像は受け付けません。
4. **取り込み元を登録する。** `src/characters/sources.json` に、ファイル名とexport名を追加します。
5. **審査して承認する。** 許諾の範囲と絵が一致することを確かめ、`status` を `approved` に、`reviewDate` を確認日にします。
6. **台帳に結びつける。** [data-sources/artwork.json](../data-sources/artwork.json) に、台帳の人物IDと素材IDの組を追加します。提供された `CHARACTER_MASTER.json` は書き換えません。
7. **検査する。** `npm run gen && npm run validate:data && npm test && npm run contact-sheets` を実行し、コンタクトシートを目で確認します。

許諾が取り消されたら `status` を `revoked` にして再ビルドします。次の配信から、その素材と権利レコードの両方が消えます。公開済みのGit履歴からは消えないため、履歴の扱いは別に判断が必要です。
