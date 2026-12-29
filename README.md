# 東方ピクセルグローブ（touhou-pixel-grove）

日本語 | [English](README.en.md)

東方Projectの人物を、2頭身・16-bit風の立体ドット絵で動かすWeb図鑑と、その描画エンジンです。

公開サイト: https://kumi0708.github.io/touhou-pixel-grove/

> **東方Projectの二次創作による非公式ファン図鑑です。** 上海アリス幻樂団とは関係ありません。原作の画像・音楽・ゲームデータ・公式ロゴは使っていません。

![霊夢、魔理沙、ルーミア、チルノ、咲夜、レミリア、フランドール、妖夢の待機と歩行](docs/images/lineup.gif)

絵があるのは、台帳の214項目のうち196件です。

**コードで描いた8人**は、博麗霊夢、霧雨魔理沙、ルーミア、チルノ、十六夜咲夜、レミリア・スカーレット、フランドール・スカーレット、魂魄妖夢の8人です。3px角の立方体を積んだ人形として、二次創作で新しく組みました。立体ドットの作りはドットフィギュア「[Pixtone](https://www.goodsmile.info/ja/product/3110/Pixtone%E6%9D%B1%E6%96%B9project+%E3%82%B7%E3%83%AA%E3%83%BC%E3%82%BA1.html)」を参考にしています。粒の並びや造形は写していません。原作の画像も取り込んでいません。

**原画をもとにした117人**は、プロジェクト所有者が自分で描いた24×24ドットの絵です。形とポーズは変えずに、1ドットを3px角の立方体へ加工しました。

![原画をもとにした117人](docs/images/gallery.png)

**描き足した71件**は、原画のない旧作、獣王園、錦上京、書籍などの人物と、陰陽玉のような人ではないものです。文章で書かれた外見の説明をもとに、同じ24×24ドットで新しく描きました。

![描き足した71件](docs/images/drawn.png)

## 箱庭

図鑑の隣の「箱庭」タブでは、人物たちが歩き、話し、食べ、眠って過ごします。「場所」で、共通の庭と、紅魔館や白玉楼など縁のある21か所を切り替えられます。

![箱庭の画面](docs/images/screen-garden.png)

| 紅魔館 | 白玉楼 |
|---|---|
| ![紅魔館](docs/images/garden-koumakan.png) | ![白玉楼](docs/images/garden-hakugyokurou.png) |
| **地霊殿と旧都** | **輝針城** |
| ![地霊殿と旧都](docs/images/garden-chireiden.png) | ![輝針城](docs/images/garden-kishinjou.png) |

- 絵のある196件は、それぞれ1か所に割り当ててあります。人の少ない場所には、お客さんが加わります。
- 時間を朝・昼・夕方・夜に固定できます。人物を押すと、いましていることと、よく話す相手がわかります。
- 詳細ページの「箱庭で会う」から、その人物の住処へ直接行けます。
- せりふ、性格づけ、景色は、このサイトのために作ったものです。原作のせりふではなく、住処の割り当ても公式の設定資料ではありません。

## できること

- コードで描いた8人には、共通10動作と固有の動作が1つずつあります。
- 原画をもとにした117人と描き足した71件は、3コマの待機と手を振る動作で動きます。衣装違いがある人は、別の姿も選べます。
- 214項目の人物台帳を、名前・読み・作品で探せます。
- 再生、停止、コマ送り、速度、左右の向き、背景、拡大を操作できます。
- 接地点、描画順、イベント、前後のコマを、モーション検証の画面で確かめられます。
- エンジンの検証に使うオリジナルキャラクターも5体います。
- PNG、GIF、シート、JSON、単体で動くJS・HTML、ZIPに書き出せます。書き出せる範囲は、素材ごとの許諾で決まります。

| 共通10動作（霊夢） | 固有の動作 |
|---|---|
| ![10動作](docs/images/motions.gif) | ![固有動作](docs/images/signature.gif) |

| 図鑑 | 詳細 | モーション検証 |
|---|---|---|
| ![図鑑の画面](docs/images/screen-catalog.png) | ![詳細の画面](docs/images/screen-entry.png) | ![検証の画面](docs/images/screen-lab.png) |

全フレームの一覧は [docs/images/contact-sheets](docs/images/contact-sheets) にあります。

## 未完成のもの

- **絵のない項目が18あります。** 名前だけの登場や、姿の資料が見つからなかったものです。名前・作品・出典だけを表示します。
- 初出まで公式資料で確かめた項目は0件です。名前を公式サイトと照合できたのは107件です。
- 原画をもとにした117人と描き足した71件には、歩く、走るなどの共通動作がありません。原画をもとにした117人は、書き出しもできません。
- 正面と背面の絵はありません。
- 読み仮名は71項目で未登録です。

詳しくは [docs/DATA_SOURCES.md](docs/DATA_SOURCES.md) にあります。

## 動かす

Node.js 22.18 以上が必要です。

```bash
npm ci
```

```bash
npm run dev
```

| コマンド | 内容 |
|---|---|
| `npm run build` | 本番ビルド（`dist/`） |
| `npm run lint` / `npm run typecheck` | 静的検査 |
| `npm run validate:data` | 台帳と権利レコードの検査 |
| `npm test` | 単体テストと視覚テスト |
| `npm run test:e2e` | ブラウザテスト（Chromium・WebKit、PCとスマホの画面幅） |
| `npm run qa:report` | コンタクトシート、ビルド、配信物の検査 |
| `npm run qa:perf` | 性能測定（先に `npm run build`） |
| `npm run gen` | 台帳と素材一覧の再生成 |

ブラウザテストの前に、`npx playwright install chromium webkit` でブラウザを入れてください。

## 仕組み

```mermaid
flowchart LR
  A[動作データ] --> B[ポーズ計算] --> C[レイヤー描画] --> D[合成] --> E[画面]
  D --> F[書き出し]
  G[権利台帳] --> E
  G --> F
```

- 動きは、キーフレームと正弦波のデータです。フレーム番号だけからポーズが決まるので、どのコマへ移っても同じ絵になります。
- 髪や布は、少し前のコマの体の位置を計算し直して遅らせます。
- 歩きと走りでは、接地した足のずれが0pxになるよう、前進量と足の動きを合わせています。

設計の全体は [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) にあります。

```
src/engine/      描画と動きのエンジン
src/characters/  キャラクターの絵と動き（touhou/ が東方の人物）
src/catalog/     検索と権利の判定
src/export/      書き出し
src/garden/      箱庭の地図、景色、暮らし、せりふ
src/app/         画面
src/data/        台帳と権利レコード
data-sources/    照合に使った出典の記録
tools/           生成・検査・測定
```

## 品質

2026年12月29日に、Apple M2のMac（ヘッドレスのChromium）で測りました。

| 項目 | 結果 |
|---|---|
| 単体テストと視覚テスト | 3,031件すべて合格 |
| ブラウザテスト | 27項目×4環境の108件すべて合格 |
| 60体の同時再生 | 画面60fps、絵12fps |
| 箱庭（24人） | 画面60fps |
| 30分の連続再生（60体。オリジナル5体だけの版） | 平均11.995fps。メモリとDOMの増加なし |

スマートフォンの実機、Windows、製品版Safariでは測っていません。

条件と全結果は [docs/QA_REPORT.md](docs/QA_REPORT.md) にあります。

## 権利

| 対象 | ライセンス |
|---|---|
| コード（東方の人物の絵の定義を除く） | [MIT](LICENSE) |
| 東方Projectの人物のドット絵 | 二次創作。MITとCC0の対象外 |
| オリジナル5体の絵と動き、事実データの編集部分 | CC0 1.0 |
| 人物名・作品名 | それぞれの権利者に帰属（上のライセンスの対象外） |
| 見出しの書体 | SIL OFL 1.1 |

区分の詳細と、絵を追加する手順は [docs/ASSET_LICENSES.md](docs/ASSET_LICENSES.md) にあります。第三者の成果物は [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) にまとめました。

二次創作の条件は [東方Projectの公式ガイドライン](https://touhou-project.news/guideline/) に従います。

描画の発想は [Pixel Grove](https://github.com/goemon-labs/pixel-grove)（CC0 1.0）を参考にしました。コードと絵は取り込んでいません。

## GitHub Pagesで公開する

`main` へのpushで、テスト、ビルド、公開、公開後の確認が順に走ります。リポジトリの Settings → Pages で、Source を **GitHub Actions** にしてください。

リポジトリ名を変える場合は、`vite.config.ts` の `base` も変えてください。連絡先を載せる場合は、リポジトリ変数 `CONTACT_URL` にURLを設定します。
