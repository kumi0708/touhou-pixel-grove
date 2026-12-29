# データの出典と照合

## 現在の件数（2026-12-29）

| 項目 | 件数 |
|---|---:|
| 台帳の項目 | 214 |
| うち人物 | 168 |
| 無名・集団 | 31 |
| 言及のみ | 10 |
| 別形態 | 3 |
| 物品 / 未使用 | 1 / 1 |
| 公式サイトと名前を照合できた項目 | 107（一致105、表記違い2） |
| 名前をまだ照合できていない項目 | 107 |
| **初出まで検証済み（`verified`）** | **0** |
| `secondary_source_seed` / `needs_review` | 174 / 40 |
| 作品 | 64（うち公式の資料で作品名を確認63） |
| 読み仮名が未登録の項目 | 71 |

214は、提供された調査用台帳の項目数です。東方Projectの全人物数ではありません。

## `verified` が0件の理由

`verified` にするには、名前と**初出**の両方を公式資料で確かめる必要があります。照合に使えた公式記念サイトは、作品別に人物を載せていますが、初出とは書いていません。そのため、確認できたことだけを `nameCheck` と `evidence` に記録し、`verification` は提供時のまま変えていません。

## ファイルの流れ

```
CHARACTER_MASTER.json（提供された台帳。変更しない）
data-sources/official-*.json   公式資料で確認した名前・作品・日付
data-sources/readings.json     読み仮名（二次資料）
data-sources/relations.json    別形態の親子関係（暫定）
data-sources/audit-notes.json  食い違いの記録
data-sources/artwork.json      台帳の人物とドット絵の対応
        ↓ npm run gen:data
src/data/CHARACTER_MASTER.json, src/data/works.json（生成物。直接編集しない）
        ↓ npm run validate:data
スキーマ・ID重複・参照切れ・権利レコード・証跡と状態の整合を検査
```

提供された台帳はSHA-256で検査しており、書き換えるとテストが失敗します。

## 使った資料

| 資料 | 種別 | 使い方 |
|---|---|---|
| [公式記念サイト 人物一覧](https://touhou-x.jp/character/) | 公式 | 名前と、作品への登場 |
| [公式記念サイト 年表](https://touhou-x.jp/history/) | 公式 | 作品名と年（2020年まで） |
| Steamの各作品ページ | 開発元の販売ページ | 2021年以降などの作品名。URLは `official-store.json` |
| [東方キャラ早見表](https://hmts.jp/toho-project/character-hayami)、[旧作](https://hmts.jp/toho-project/character-hayami-pc98)、[錦上京](https://hmts.jp/toho-project/kinjoukyou-character) | 二次資料 | 台帳の抜けの確認、読み仮名 |
| [アニヲタWiki](https://w.atwiki.jp/aniwotawiki/pages/3087.html) | 二次資料 | 台帳の元資料。今回は403で取得できず、再照合していない |

文章と画像は転載していません。

## 縁のある場所

箱庭の住処は、絵のある196件をそれぞれ1か所に割り当てたものです。対応は [src/garden/maps.ts](../src/garden/maps.ts) の `residents` にあります。

- 二次資料の文章（[生息地別リスト](https://note.com/natsuki0828/n/n97edd1763c30)、[輝針城](https://naoko-iti.com/touhou-characters/kishinjou/)・[格闘作品](https://naoko-iti.com/touhou-characters/fighting/)・[獣王園](https://naoko-iti.com/touhou-characters/juuouen/)の人物一覧、[錦上京の人物一覧](https://www.capriem-touhou.com/kinjoukyou/)）を参考にしました。
- 住処のわからない人物は、登場した場面や関係の深い人物に近い場所へ置きました。
- 公式資料との照合はしていません。台帳の項目ではなく、箱庭のための割り当てです。

## 見つかった食い違い

| ID | 内容 |
|---|---|
| `th06-09` | 公式記念サイトの表記は「フラン・スカーレット」。台帳は「フランドール・スカーレット」 |
| `th13-03` | 公式記念サイトは「霍青娥(青娥娘々)」と別名を併記 |
| `gumon-01` | 二次資料では「幺樂団の歴史1」が初登場。台帳は「東方求聞史紀」 |
| `bunkachou-book-01` | 公式記念サイトは「東方花映塚」に掲載。台帳は「東方文花帖（書籍）」 |
| `ibarakasen-01` | 公式記念サイトは「東方深秘録」に掲載。台帳の「東方茨歌仙」とは矛盾しない |
| `th05-03` | 旧作とWindows作品の同名人物を1項目にまとめている。同一人物かは未確認 |

どちらが正しいかを決めずに記録しています。

## 範囲

- 二次資料の新規人物一覧（Windows 129件、旧作31件）と突き合わせ、台帳に抜けはありませんでした。
- 作中で名前だけ出る人物や群衆は、台帳にある10件と31件にとどめ、増やしていません。
- 新規人物が0件の作品も、作品一覧に載せています。

## 項目を `verified` にする手順

1. 作品本体、付属文書、書籍などの一次資料で、名前と初出を確かめます。
2. 資料のURLまたは書名、ページや場面、確認日を証跡に加えます。`confirms` に `debut` を含めます。
3. `verification` を更新して `npm run validate:data` を実行します。`debut` の証跡がない `verified` は、検査で失敗します。
