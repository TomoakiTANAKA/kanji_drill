# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## プロジェクト概要

親子だけで使う家庭学習サイト。**Next.js（App Router）の静的出力**で、算数の宿題サポート、漢字ドリル（小4・1学期57字／2学期66字）、社会（日本地図の都道府県）、英語（中学前の英単語875語）を1つにまとめている。五教科に広げていく予定。計画は `documents/PLAN.md`。

- フレームワーク: Next.js 16 / React 19 / TypeScript。`output: "export"` でビルド時にすべてのページを HTML 化する（サーバ処理なし）
- データ: `content/` 配下の Markdown（算数）、CSV（漢字）、地図 JSON（社会）。ビルド時に Server Component が読む
- 永続化: ブラウザの `localStorage` のみ（`src/lib/storage/storage.ts` 経由）
- デプロイ: いまは Web に公開しない（`main` に push しても自動では配置しない）。`.github/workflows/pages.yml` を Actions の画面から手動で実行したときだけ `npm run build` → `out/` を GitHub Pages に配置

Next.js はこのバージョンで API が変わっている点がある。コードを書く前に `node_modules/next/dist/docs/` を確認すること（`AGENTS.md` 参照）。

## 開発コマンド

```sh
npm run dev     # http://localhost:3000
npm run lint
npm run build   # out/ に静的ファイルを出力
# サブパス配信（GitHub Pages）と同じ形で確認したいとき
NEXT_PUBLIC_BASE_PATH=/kanji_drill npm run build
npm run storybook        # デザインspec（部品の一覧）http://localhost:6006
npm run test-storybook   # stories をテストとして実行（描画・play・a11y。Playwright の chromium を使う）
```

テストは Storybook の stories だけ（ロジックの単体テストはまだない）。

## 構成

`src/` の下にソースを置く（`@/` は `src/`）。配置は `~/Projects/danran/oshigoto-quiz` にそろえている。
機能ごとのものは `src/features/<機能>/`、どこでも使うものは `src/components` / `src/lib` / `src/hooks` / `src/styles`。

```
src/
  app/                               ページ（App Router）
    page.tsx                         トップ（算数／漢字の入口）
    math/page.tsx                    単元一覧
    math/[unit]/page.tsx             段階一覧
    math/[unit]/[step]/page.tsx      1段階の表示
    kanji/page.tsx                   漢字ドリル 1学期（旧 index.html）
    kanji/[term]/page.tsx            漢字ドリル 2学期以降（/kanji/2/）
    kanji/retest/[set]/page.tsx      再テスト（旧 test.html?set=N）
    social/page.tsx                  しゃかい（入口）
    social/japan-map/page.tsx        日本地図：地方えらび
    social/hint/page.tsx             どこの県？：地方えらび
    social/hint/[area]/page.tsx      どこの県？（ヒントをふやして4択。記録は保存しない）
    social/japan-map/puzzle/[area]   県名パズル（カードを地図にドラッグ）
    social/japan-map/kanji/[area]    かんじれんしゅう（地図のよみがなを漢字で書く→答え→かけた／まだ）
    social/japan-map/quiz/[area]     番号クイズ（①の県名を紙に書く→答え→おぼえた／まだ）
    social/japan-map/nigate/[kind]   にがて（kanji / quiz）。「まだ」を押した県だけを全国から集め、地方ごとの地図で出す
    english/page.tsx                 英語：テーマえらび
    english/[theme]/page.tsx         テーマの単語一覧と遊び方（/english/t01/）
    english/[theme]/cards            たんごカード（英→意味。おぼえた／まだ）
    english/[theme]/say              えいごで いおう（意味→英語を声に出す。いえた／まだ）
    english/[theme]/listen           きいて えらぼう（音を聞いて4択）
    english/[theme]/which            どれかな？クイズ（「りんご」は英語でどれ？4択）
    english/word/[id]                単語のページ（関連する単語）
    records/page.tsx                 全記録の JSON 書き出し・読み込み
  components/common-ui/<部品>/       どのページでも使う部品（site-nav / toast）
  features/<機能>/                   kanji / math / social / records
    components/<部品>/               1部品＝1フォルダ（Component.tsx と Component.stories.tsx）
    domain/                          画面に依らない処理・定数（social: prefectures / japan-map / callouts / quiz-text）
    repositories/                    localStorage の記録の読み書き（math-progress / pref-progress）
    styles/<機能>.css                機能ごとの CSS
    types/index.ts                   型（サーバとクライアントの両方から使う）
  hooks/browser/useHydrated.ts       localStorage を読んでよいか
  lib/content/content.ts             content/ の読み込み（server-only）
  lib/csv/csv.ts                     CSV の読み込み
  lib/markdown/remark-blanks.ts      Markdown の [[答え]] を空欄に変える remark プラグイン
  lib/storage/storage.ts             localStorage の読み書き（全機能共通）
  styles/globals.css                 共通の CSS（色の変数・ボタン・カードなど）
  styles/foundations/                デザインspec：色・文字・共通クラス（Storybook の Foundations）
content/kanji/                       terms.json / kanji.csv / question.csv（1学期）/ termN/（2学期以降）/ retest/{sets.json, N.csv}
content/math/<単元>/NN.md           算数の段階（frontmatter: title, unit, order, source）
content/english/words.csv            英単語（id,english,japanese,pos,theme,elem_freq,cefr_est）
content/english/ipa.csv              発音記号（scripts/build-english-ipa.py で生成。手で編集しない）
content/english/pronunciation.csv    カタカナ読みと手書きの発音のポイント（id,english,katakana,tip）
public/english/images/<単語ID>.png   英単語の絵（任意。png/jpg/webp/svg）
content/social/japan-map.json        都道府県の SVG パス（scripts/build-japan-map.mjs で生成）
documents/                           計画（PLAN.md）・デザイン方針（design-policy.md）
public/test.html                     旧 URL からのリダイレクト
```

動的ルートはすべて `generateStaticParams` + `dynamicParams = false`。content を足せばビルドでページが増える。

## 算数コンテンツ

- 1単元＝1フォルダ、1段階＝1ファイル。`order` 順に並ぶ。最後の段階が「しゅくだい」扱い
- 空欄は `[[答え]]`。タップで答えを表示する
- 本文は react-markdown で描画し、生の HTML は表示しない（HTML コメントも文字として出るので、メモは frontmatter に YAML コメントで書く）

## 漢字データ

- `kanji.csv`: `ID,グループ,漢字,音読み,訓読み`
- `question.csv`: `kanji_id,漢字,問題番号,問題文（読み）,答え,例文`（例文は任意。例文中に読みがあればハイライト）
- 学期ごとのドリル: `terms.json` に1行足し、`dir` のフォルダに `kanji.csv` / `question.csv` を置く。1学期だけ `content/kanji/` 直下・`/kanji/`（旧サイト互換）。2つ目以降は `/kanji/<id>/`。ID は学期ごとに 1 から（保存キーが別なのでぶつからない）
- 再テスト: `retest/N.csv`（`番号,例文,ヒント,答え`、□ または（…）が空欄）。セットを足すときは `retest/sets.json` にも追記する
- `src/lib/csv/csv.ts` は単純な `split(",")`。**フィールド内のカンマには対応していない**

## 英語

- 単語は `content/english/words.csv`。テーマは CSV に出てくる順で、URL の ID は `t01`…（並びを変えると URL が変わる）
- 絵は `public/english/images/<単語ID>.<拡張子>`（例 `w0293.png`）を置くとビルド時に見つけて出す。なければ文字だけ。`<img src>` は `src/lib/asset/asset-path.ts` でサブパスを付ける
- 読み上げはブラウザ組み込みの音声（`src/features/english/domain/speech.ts`、en-US）。声は端末ごとにちがう。iPhone は最初の1回をタップから鳴らす必要があるので、どの画面にも 🔊 ボタンを置く
- 4択の選択肢は同じテーマから選び、まぎらわしいもの（日本語が含まれ合う 母／お母さん、`SYNONYMS` の組）は除く（`domain/words.ts` の `confusable`）
- 関連する単語（単語のページ）は CSV から自動で作る：同じつづりで意味がちがう／その単語を含む熟語（tea ↔ green tea）／同じテーマ
- 問題に出す日本語は、英語の答えが入ったかっこを消す（「朝（good morning）」→「朝」。`promptJa`）
- 発音記号は CMU Pronouncing Dictionary（BSD 系。`content/english/CMUDICT-LICENSE.txt` を消さない）から `scripts/build-english-ipa.py` で作る。辞書にない語・意味がちがう読み（read の過去形など）はスクリプトの `OVERRIDES` で直して作り直す
- カタカナは `pronunciation.csv` に手で書く。`[ ]` の中が強く読むところ（`ハ[ロウ]`）。tip 列は手書きのポイント（複数は「／」区切り）
- 発音のポイントは tip のあとに、発音記号から自動で足す（th・v・f・r・l・æ・ng など。`domain/pronunciation.ts`）。1語に最大3つ
- カタカナ・発音記号・ポイントの表示／非表示は `english:display` に保存（はじめは発音記号だけ非表示）
- 単語を足すときは words.csv と pronunciation.csv の両方に行を足し、スクリプトで ipa.csv を作り直す
- 動的ルートの `generateStaticParams` は `export function` で書く（`export const x = 関数` だと開発サーバで 404 になった）

## 社会（日本地図）

- 地図は `scripts/build-japan-map.mjs` で GeoJSON（dataofjapan/land の japan.geojson＝地球地図日本）から作る。手で編集しない。作り方はスクリプト先頭のコメント参照
- 遠い島（小笠原・奄美・宮古・八重山など）は落とし、沖縄は九州の南西に寄せて枠で囲んでいる
- 出典表示（地球地図日本）が利用条件。画面下の `MapCredit` を消さない
- 地方の区切り・色は `src/features/social/domain/prefectures.ts` の `AREAS`。ページは `AREA_LIST` から自動で作られる
- かんじれんしゅうは、よみがなを地図の左右に並べて県と線でつなぐ（`src/features/social/domain/callouts.ts`）。全国は線が多すぎるので地方ごとだけ
- かんじれんしゅうと番号クイズは同じ `MapQuiz`（`kind` でちがいを切り替え）。キーは `src/features/social/repositories/pref-progress.ts` の `PREF_PROGRESS_KEYS`
- パズルの当たり判定は「指の下の県」→ なければ「県の中心から 28px 以内の県」（小さい県の救済）
- どこの県？のヒントは `content/social/pref-hints.json`（`text` に `漢字{よみ}`。個数は自由。任意で `details`・`image`・`credit`。画像は `public/social/hints/` のファイル名）。出すときは文章ヒントを混ぜ、地図は最後。記録は保存しない

## 永続化キー（変えると既存の記録が消える）

| キー | 内容 |
|---|---|
| `kanji_drill_v2` | 漢字ドリル `{id: {level, due}}`。OK→`level=1, due=今日+2日`、つぎへ→`level=0, due=今日` |
| `kanji_drill_excluded_v1` | 除外漢字 ID の配列（おぼえたCSVの読み込みで追加） |
| `kanji:term2` / `kanji:term2Excluded` | 2学期の漢字ドリル（形は上の2つと同じ。キー名は `terms.json`） |
| `kanji_retest_v1` / `kanji_retest2_v1` | 再テスト `{id: {done}}`（キー名は `retest/sets.json`） |
| `math:progress` | 算数 `{単元: {段階: できた日時ISO}}` |
| `social:prefs` | 都道府県の番号クイズ `{都道府県コード: {ok, at}}`（おぼえた＝ok:true） |
| `social:prefKanji` | 都道府県のかんじれんしゅう（形は `social:prefs` と同じ。かけた＝ok:true） |
| `english:cards` | 英単語のたんごカード `{単語ID: {ok, at}}`（おぼえた＝ok:true） |
| `english:say` | 英単語の えいごで いおう（形は `english:cards` と同じ。いえた＝ok:true） |
| `english:display` | 英単語カードの表示 `{kana, ipa, tips}`（true で表示） |

- 漢字のキーは旧版（静的HTML版）と同じ。GitHub Pages の同じ URL で配信しているので記録はそのまま引き継がれる
- 状態の形を変えるときはキーのサフィックス（`_v2` など）を上げる
- 新しいキーは `領域:名前` の形にし、`src/lib/storage/storage.ts` の `MANAGED_KEY_PATTERNS` に入るようにする（書き出し対象になる）
- 将来 API 保存を足すときは `src/lib/storage/storage.ts` の `subscribe()` で変更を受け取ってサーバに送る。画面側は `load`/`save` しか使わない

## デザインspec（Storybook）

- `.storybook/` に設定（`@storybook/nextjs-vite`、addon-docs / a11y / vitest）。決まりごとは `documents/design-policy.md`
- タイトルはフォルダに合わせる: `Foundations/…`（色・文字・共通クラス）、`Common/<部品>`、`Features/<機能>/<部品>`
- 五教科に広げている途中なので、**デザインの統一と stories の整備はページがそろってから**まとめて行う。新しいページや部品を作るとき、stories や Foundations は頼まれない限り足さない・直さない
  - ただし色は `src/styles/globals.css` の CSS 変数を使い、既存の共通クラス（`.card` / `.btn-ok` / `.list-item` など）で足りる所はそれを使う（後でまとめやすくするため）
  - 同じ形のパーツが2〜3教科に出てきたら、共通化と stories の追加を提案する
  - 既存の stories が壊れたとき（`npm run test-storybook` が落ちる）は直す
- localStorage を読む部品は story の `beforeEach` で記録を入れて、戻り値の関数で消す
- MDX からの import は `@/` が効かないので相対パスで書く

## 改修時の注意

- `localStorage` はビルド時には無い。Client Component では `useHydrated()` が true になってから読む（`KanjiDrill` / `Retest` の形を参照）
- キーボード操作: Space/Enter で答え、`→` で OK（せいかい）、`←` でつぎへ（まちがい）。UI を変えたらここも直す
- 内部リンクは `next/link` を使う（basePath が自動で付く）。`<a href="/...">` を直書きするとサブパス配信で壊れる
- 親ディレクトリ `/Users/ttanaka/Projects/TomoakiTANAKA/CLAUDE.md` にリポジトリ全体の俯瞰がある。本プロジェクト固有の話はこちらに書く
