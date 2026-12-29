# 素材の権利

コードのライセンスと、絵の権利は別に管理します。絵の扱いを決めるのは [src/data/asset-rights.json](../src/data/asset-rights.json) だけです。

## ライセンスの区分

| 対象 | ライセンス |
|---|---|
| ソースコード（`src/`、`tools/`、`tests/`。下のオリジナル5体の絵の定義を除く） | MIT（[LICENSE](../LICENSE)） |
| 検証用オリジナル5体の絵と動き（`src/characters/` の各キャラクター、`docs/images/` 内の描画結果） | CC0 1.0 |
| 台帳などの事実データ（`CHARACTER_MASTER.json`、`data-sources/`、`src/data/`） | 編集物としての権利は主張しない（CC0 1.0） |
| 人物名・作品名 | それぞれの権利者に帰属。上のライセンスの対象外 |
| 見出しの書体 | SIL OFL 1.1（[THIRD_PARTY_NOTICES.md](../THIRD_PARTY_NOTICES.md)） |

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

## 未提供の人物

台帳の214項目には、許諾されたデザインがありません。そのため全項目の `assetStatus` は `not_provided` です。画面には名前・作品・出典だけを出し、外見を推測した絵やシルエットは描きません。

## 許可の種類

| 項目 | 許可されること |
|---|---|
| `preview` | サイトでの表示。これがないと配信ファイルにも入らない |
| `export` | PNG・GIF・シート・JSON・ZIPの書き出し |
| `sourceRedistribution` | 単体で動くJSとHTMLの書き出し |

`status` が `approved` でない素材は、3項目の値にかかわらず使えません。

## 許諾済みデザインの追加

1. **許諾を得る。** 表示・書き出し・ソース再配布のそれぞれについて、デザインの作者から許可を得て、文面を残します。東方Projectの人物を描いたデザインは、[公式ガイドライン](https://touhou-project.news/guideline/)の範囲内であることも確かめます。
2. **権利レコードを追加する。** `src/data/asset-rights.json` に `status: "pending"` で追加し、証跡の場所を `permissionEvidence` に書きます。証跡に個人情報があれば、公開リポジトリには置かず、参照番号だけを書きます。
3. **絵を用意する。** 次のどちらかです。
   - コードで描く: `src/characters/` に `CharacterPack` を書きます。書き方は [ARCHITECTURE.md](ARCHITECTURE.md) にあります。
   - 画像を取り込む: 書き出し機能と同じ形式のシートPNGとJSONを用意し、`node tools/import-sheet.mjs --asset <ID> --sheet sheet.png --meta sheet.json --out src/characters/<名前>.json` を実行します。出力を `createFramePack()` で包みます。半透明の画素と64色以上の画像は受け付けません。
4. **取り込み元を登録する。** `src/characters/sources.json` に、ファイル名とexport名を追加します。
5. **審査して承認する。** 許諾の範囲と絵が一致することを確かめ、`status` を `approved` に、`reviewDate` を確認日にします。
6. **台帳に結びつける。** `data-sources/` の手順（[DATA_SOURCES.md](DATA_SOURCES.md)）に沿って、該当人物の `assetId` と `assetStatus` を設定します。
7. **検査する。** `npm run gen && npm run validate:data && npm test && npm run contact-sheets` を実行し、コンタクトシートを目で確認します。

許諾が取り消されたら `status` を `revoked` にして再ビルドします。次の配信から、その素材と権利レコードの両方が消えます。公開済みのGit履歴からは消えないため、履歴の扱いは別に判断が必要です。
