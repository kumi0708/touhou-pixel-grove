# 第三者の成果物について

## 配信物に含まれるもの

| 名称 | 用途 | ライセンス | 入手元 |
|---|---|---|---|
| DotGothic16（`@fontsource/dotgothic16`） | 見出しの書体 | SIL Open Font License 1.1 | https://github.com/fontworks-fonts/DotGothic16 |

書体のライセンス全文は [public/licenses/DotGothic16-OFL.txt](public/licenses/DotGothic16-OFL.txt) にあり、サイトからも配信します。

## 発想を参考にしたもの（コードは含まない）

| 名称 | 参照した版 | ライセンス |
|---|---|---|
| [Pixel Grove](https://github.com/goemon-labs/pixel-grove) | `0e554122ea54a2168cdf63745cb6fd98db2e1a40` | CC0 1.0 |

「フレーム番号を渡すとcanvasが返る関数」「文字グリッドとパレットで描く」「正弦波で揺らす」という考え方を参考にしました。Pixel Groveのソースコードと絵は取り込んでいません。`SpriteEngine.createSprite()` は、同じ使い方ができるように独自に書いたものです。

## 開発時だけ使うもの

Vite、Vitest、Playwright、TypeScript、ESLint、typescript-eslint、globals、Ajv、ajv-formats。いずれも配信物には含みません。各パッケージのライセンスは `node_modules` 内の表記に従います。

## 東方Project

人物名と作品名は、上海アリス幻樂団（ZUN）の「東方Project」を参照するための事実として記載しています。人物のドット絵は、公式ガイドラインに基づく二次創作です。このリポジトリのライセンスは、これらの名称と、人物の絵に関する権利を許諾するものではありません。詳しくは [docs/ASSET_LICENSES.md](docs/ASSET_LICENSES.md) にあります。
