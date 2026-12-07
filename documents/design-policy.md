# デザイン方針

部品の見た目は Storybook（`npm run storybook`）で確認できる。ここには文章での決まりごとを書く。

## だれが・どう使うか

- 小学4年生と親。iPad / スマホを手で持つか、机に置いて使う
- 「紙に書く → アプリで答えを見る → 自分で○×をつける」が基本の流れ。手書き認識はしない
- ダークモードには対応しない

## 見た目の決まり

- 色は `src/styles/globals.css` の CSS 変数を使い、直書きしない（地図の地方色だけ `src/features/social/domain/prefectures.ts`）
- せいかい＝緑（`--ok`）を右、まちがい・つぎへ＝オレンジ（`--again`）を左に置く。キーボードの `→` / `←` と同じ並び
- 漢字の字形が大事な所は教科書体（`var(--kanji-font)`）
- 大きいボタンは高さ 56px 前後（`button` の既定 padding 18px＋19px の文字）。小さい操作は `.footer-btn`
- 画面の横幅は `.app`（760px）、地図など広いものは `.app.wide`（`--wide` 980px）
- ブレイクポイントは決めていない。文字の大きさは `clamp()` で画面幅に合わせる
- 印刷（算数）では空欄を下線だけにし、ナビやボタンを消す（`math.css` の `@media print`）

## スタイルの書き方

- Tailwind は使わない。共通は `src/styles/globals.css`、機能ごとは `src/features/<機能>/styles/<機能>.css`
- クラス名は短い英単語（`.card` / `.list-item` / `.btn-ok`）。状態は `.selected` / `.open` / `.show` などを足す

## Storybook

五教科に広げている途中なので、デザインの統一と stories の整備はページがそろってからまとめて行う。
それまでは新しい部品に stories がなくてよい。下の決まりは、stories を書くときの形。

- stories は部品の隣に `*.stories.tsx` で置く（1部品＝1フォルダ。例: `src/features/math/components/blank/Blank.stories.tsx`）
- タイトルはフォルダに合わせる
  - `Foundations/…` 色・文字・共通クラス（`src/styles/foundations/`）
  - `Common/<部品>` どのページでも使う部品（`src/components/common-ui/`）
  - `Features/<機能>/<部品>` 機能ごとの部品（`src/features/<機能>/components/`）。1画面まるごとの部品もここ
- localStorage を読む部品は、story の `beforeEach` で記録を入れて、終わったら消す
- サーバ専用の `src/lib/content/content.ts` は Storybook から読めない。データはサンプルを story に書くか、純粋な関数（`src/features/social/domain/japan-map.ts` など）に分けて使う
- MDX からの import は `@/` が効かないので相対パスで書く
