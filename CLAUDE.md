# tsam — 作業メモ（Claude Code向け）

株式会社tsam の公式サイト。2026-11 に、さくらVPS の WordPress＋JSアプリから静的サイトへ作り直した。
**2026-11-26 に本番を切り替えた**（tsam.co.jp と blog.tsam.co.jp は Firebase Hosting。メールはさくらのまま）。経過と残りの作業、戻し方は `docs/dns-cutover.md`。

## つくり

- `www/` が tsam.co.jp。Astro。`npm run build` で `www/dist/` に出る
- 置き場所は Firebase Hosting（off-notes と同じプロジェクト `my-retro-bbs` に tsam 用のサイトを作る。オーナー了承 2026-11-25）。
  サイトは `tsam-co-jp`（公式）と `tsam-blog`（ブログ）。**main に入れて、ワークフロー `deploy-tsam.yml` を手で流すと出る**（2026-11-27 から。まず見本、次に本番）。
  出し方と決まりごとは `docs/deploy.md`。ワークフローの名前と `--only` は変えない
- `blog/` が blog.tsam.co.jp。Astro。`npm run build` で `blog/dist/` に出る。旧ブログ（WordPress）の165本を 2026-11-26 に全部移した。
  URL は `blog.tsam.co.jp/archives/<番号>` の形を変えない（オーナー決定）。2026-11-26 に本番を切り替えた。
  Firebase のサイトは公式とは別（`firebase.json` の `tsam-blog`）
- `www/startup/` が教科書「スタートアップのはじめ方」の原稿（38の問い＋目次＋用語集）。tsam.co.jp/startup に出る。2026-11-26 に off-notes.com/startup/ から引っ越した。
  off-notes 側の 301 も同じ日に入れた（`docs/startup-move.md`）。下の「教科書」を読むこと
- ブログは意匠の部品（輪の o・ロゴ・`global.css`・`ring.js`・書いた人の節）を `www/src` からそのまま読む（`@www/…`）。
  **www の部品を直すとブログも変わる。**直したら両方を見る。ブログだけの部品は `blog/src/styles/blog.css`

- **日本語の書体は、頁に出てくる字だけを読む**（2026-12-01、オーナー「表紙は軽くして」）。build の終わりに `www/tools/font-text.mjs` が全頁の Google Fonts の `<link>` を
  「その頁の字だけ」に書き換える（公式もブログも。表紙で書体 68本・632KB → 5本・176KB。書体と太さは変えていないので絵は同じ）。
  **スクリプトであとから字を入れるときは、その文を頁の中に持つ**（頁に無い字は代わりの書体で出る）。入力欄だけは端末の書体（`global.css` の `--type`）。
  `Base.astro` の `<link>` の書き方を変えたら `font-text.mjs` の `FULL` も直す（合わないと build が止まる）。確かめるのは build のあと `node tools/font-check.mjs`（ブログは `node ../www/tools/font-check.mjs`）

## 検証

```bash
cd www && npm install && npm run build && npx astro preview   # http://localhost:4321/
```

公式は、上の preview を立てたまま `node tools/verify.cjs`（全44頁を 390px と 1440px で開いて、横スクロール・画像切れ・リンク切れ・
見出しの段飛ばし・小さい字・小さい押し場所・SNS 用の画像の有無を数える。10秒ほど）。
ブログは `cd blog && npm install && npm run build && npx astro preview --port 4322` のあと `node tools/verify.cjs`（全175頁。30秒ほど）。
**www の部品を直したら両方流す。**

`firebase.json` の URL の動き（`/startup`・`/startup/<slug>`・`/archives/<番号>`・末尾スラッシュ・301）は、
2026-11-26 に Firebase の模擬環境（`firebase emulators:start --only hosting --project demo-tsam`）で確かめ、切り替えのあと本番でも確かめた。

確認はスマホ幅（390px）から。320 / 360 / 390 / 414 / 768 / 1024 / 1280 / 1440 / 1920px で横スクロールが無いこと。
文字は 11.5px 以上、押すものは 44px 以上。

## 意匠の決まりごと

オーナーの好み（2026-11-25）：「超イケてる尖った感じ」。地は白か薄いグレー。差し色はくぐもったコーラルピンクか、濃いグレー。

- **装置は一つ。見出しの「o」が輪になっている。**キャッチ「Mentor to the next round.」の round ＝輪。
  Company / Background / Contact / Blog にも o があるので、コーラルの輪が一つだけ、読んでいる見出しの o に座り、
  スクロールすると左端の細い線を伝って次の見出しの o へ渡る（`src/components/O.astro`、`src/scripts/ring.js`）
- **大きな見出しを足すときは、o のある英単語にする。**輪の席が要るので
- 輪の寸法は Jost の o の実測値（`global.css` の `.ring`）。**大きな欧文の書体を替えたら測り直す**
- コーラル `#d98577` は、明るい地の上では文字に使わない（コントラスト 2.6）。輪・線・灯りと、暗い地の上だけ
- 表紙の並びは Company（Round 01）・Background（02）・Textbook（03）・Blog の扉（Next round）・Contact（04）。天のメニューも同じ並び。2026-11-28 オーナー「Textbook は Background に入れるやつじゃない」で教科書を独立させ、「コンタクトって普通、一番下じゃね」で Contact を最後にした。キャッチは「Mentor to the next round.」で確定
- 天のメニューの「Textbook」は 640px 未満では出さない（五つ並ぶと 320px で溢れる）。狭い画面の入口は、表紙の Textbook の節と地のリンク

## 文章の決まりごと

- 本文は旧サイトの文章のまま。**勝手に書き足さない。事実（経歴・日付・社名）は旧サイトにあるものだけ**
- 直したのは一か所：「夢を叶えられたなと」→「夢を叶えられたらなと」（脱字と見て直した。オーナーに報告済み）
- 載せないと決めたもの（オーナー 2026-11-25）：Portfolio（投資先・所属プログラム・講演実績）、Services（Startup 101・Stoked capital）、
  Consulting、特定商取引法の表示、料金表、決済。Startup 101（101.tsam.co.jp）は残さない

## 更新のしかた

- **活動の記録**：`www/src/data/activities.json`。旧サイトの News 180件（2019〜）を全部持っている。
  **選別はしない**（オーナー 2026-11-26「全部データ使おう。選別のほうがだるい」）。新しい活動は配列の頭に一件足すだけ。
  書き方はこれまでの行に合わせる（「〜にて講演」「〜にてオンライン講演」「〜にてプログラムを審査」）。足したら main に入れて出す（`docs/deploy.md`）。
  トップの「最近の活動」には新しい順に8件（`site.ts` の `recentCount`）、`/record` には全件が年ごとに出る。
  本文の `[文字](URL)` はリンクになる
- **経歴・著書**：`www/src/data/person.ts`。公式の表紙・llms.txt・教科書・ブログが、ここ一か所を読む
- **会社概要**：`www/src/pages/index.astro` の中
- **決まった値**（メール、ブログのURL、アナリティクスのID、フォームの送信先）：`www/src/data/site.ts`
- **OGカードとアイコン**：`cd www && node tools/og.cjs`（Playwright が要る）。キャッチやロゴを変えたときだけ
- **見本（本番に出す前に動きごと見てもらう1ファイルの写し）**：`cd www && npm run build && python3 tools/preview.py <出力先のフォルダ>`

## 教科書（tsam.co.jp/startup）

オーナーの講座テキストを「検索される問い一つにつき一頁」に組み直したもの。**検索と AI の要約から読まれること**が一番の目的（オーナー 2026-11-14）。
目次（`/startup`）＋38頁（`/startup/<slug>`）＋用語集（`/startup/glossary`）。

- **原稿は `www/startup/pages/NN-slug.md`**。書式は `www/src/lib/startup.ts` の頭。文体は「である」調で、**答えを冒頭に置く**（`lead`）
- **原稿に無い事実・数字を足さない。第三者のサービス名・会社名は出さない**（「家事代行のマッチングサービス」のように一般化。架空の事例「セラート」だけは教科書のまま）
- **slug は変えない**（検索に載っている。off-notes からの 301 も slug で対になっている）
- **直したら頭の欄の `mod:` を今日にする**（sitemap の lastmod と構造化データの dateModified がここから出る。無い頁は引っ越し前の最終更新日 2026-11-20）
- build が止めるもの：title 30全角超、description 90〜125全角の外、行き先の無い内部リンク、ほかの頁の本文・関連から線が来ていない頁
- **頁を足すとき**：`pages/NN-slug.md` を足し、近い頁の `related` と本文から線を張り、用語があれば `glossary.md` に足す。
  目次の title の「38の問いと用語集」の数を直す（「全40頁」と書かない。目次の番号が01〜38なので、2頁足りないように見えると外部から指摘された 2026-12-01）。`cd www && node tools/og-startup.cjs` で SNS 用の画像を作る（流し忘れると `tools/verify.cjs` が出す）
- 意匠：区分は八つで、札は「Round 01〜08」。頁の頭に区分の語（Intro・Money・Concept・Proof・Model・Growth・Story・Beyond。`startup.ts` の `rounds`）が大きく出て、
  その o に輪が座る。右肩の八つの灯りが、いま何ラウンド目か。読み終わりは「Next round」（次の頁）。**全頁同じ顔**（教科書なので変えない）。部品は `www/src/styles/startup.css`
- 構造化データは Article・BreadcrumbList と、**頁に見えている「よくある質問」をそのまま写した FAQPage**（原稿の `?? 問い`）。用語集は DefinedTermSet。
  公式の表紙で FAQPage を使わないのは「本文に無い問いを作ることになる」からで、ここは本文にある問いなので使っている
- **旧ブログとの関係**（オーナー了承 2026-11-26）：旧ブログの3本（3676 バイアウト・3638 Why you・4960 ディスラプト）は検索の主役なので、教科書はその語を狙わず、
  37・36・22 からリンクで渡している。**37 の kw に「バイアウト 意味」を戻さない。**ほかの重複は教科書が主役で、旧ブログの33本の終わりに教科書への線が一本出る
  （`blog/posts/<番号>.html` の頭の欄 `textbook: <slug>`。文章には触れていない。2026-12-02 から本文の中の語にもリンクが付く。下の「教科書優先」）。教科書と旧ブログのあいだに 301 は張らない（例外は 2026-11-29 に畳んだ5本。「ブログの更新のしかた」）
- **教科書優先**（2026-12-02 オーナー「ネタの重なりだけは避けたい。既存のもだけど、新規もさ、もし重なるなら、教科書コンテンツ優先にして」）：
  ブログと教科書で主題が重なったら、検索の席は教科書が取る。既存の記事にも、これから書く記事にも同じ決まり。仕組みは三つ:
  1. 教科書の各頁は、検索で受け持つ語を原稿の頭の欄 `owns:` に持つ（例 pitch-deck は「ピッチ資料, ピッチデック, ピッチ 構成, 事業計画書」）。
     **頁を足したら `owns:` も書く**（無いとブログの build が止まる）。`anchor:` は任意で、ブログの本文に owns の語が無いときに線を張る語
  2. ブログの build の番人（`blog/src/lib/textbook.ts`・`posts.ts` の `checkOverlap`）：記事の題か `seo_title` が教科書の `owns` の語を含んだら、
     `textbook: <slug>` が無いと止まる。検索に出す記事なら、`seo_title` がその語を含んでも止まる（語は教科書に譲り、記事ならではの切り口で題を付ける）
  3. `textbook:` の付いた記事は、本文で教科書の語が最初に出る所がその頁へのリンクになる（文章は変えない。見出し・リンク・図の中は除く）。終わりにも線が出る
  - **同じ問いに答える記事**（定義・やり方を教科書と同じ形で答えるもの）は `noindex: true` も付ける。**視点の違う記事**（審査員の本音・時評・事例・実験）は検索に残し、題だけ譲る
  - 題に語が出ていない重なりは `cd blog && node tools/overlap.mjs` が本文の近さで拾う（月次の定期チェックで流す。読んで決めるのは人。主題が別と決めた記事は道具の `REVIEWED` に理由つきで足す）
  - 2026-12-02 に新しく `textbook:` を付けたのは31本。題を譲ったのが7本（5091・5257・5482・5625・5662・5664・5673）、noindex にしたのが2本（5681 ピッチ資料24のポイント、5669 スタートアップの境界線）。
    主役の3本（3676・3638・4960）はそのまま（教科書がその語を狙っていない）
- 引っ越しのときに原稿を変えたところと、off-notes 側の 301 の手順は `docs/startup-move.md`

## ブログの更新のしかた

- **記事を足す**：`blog/posts/<番号>.md` を一つ足す。番号はいちばん大きい番号の次（いま最大は 5681）。番号がそのまま URL になる。
  頭の欄は `title`・`date`（`2026-12-01T09:00:00+09:00` の形）・`tags`（`[columns]` のように一つ）。本文は Markdown。
  **書く前に、教科書（`www/startup/pages`）に同じ問いの頁が無いか見る。**あれば教科書が主役（「教科書優先」）。足したら `node tools/overlap.mjs` も流す。
  画像は `blog/public/images/<番号>/` に置いて `![説明](/images/<番号>/01.webp)`。
  任意の欄：`modified`（直した日）、`description`（検索結果の説明文。**60〜125字で、本文の要点を本文にある事実だけで書く**。外れると build が止まる。全205本は 2026-11-27 に手で書いた。無ければ書き出しから自動）、`image`（SNS 用の画像）、
  `related`（関連記事の番号。頭の2本まで使い、残りは本文の近い記事で自動に埋まる。どこからも関連記事の線が来ない記事が出ないように、自動で入れ替えもする。`src/lib/posts.ts`）、`author: org`（寄稿。書き手を代表本人にしない）、
  `textbook`（同じ主題の教科書の頁の slug。本文の最初の教科書の語と記事の終わりから、その頁へ線が出る。**教科書と主題が重なる記事には必ず付ける**。上の「教科書優先」）
- **旧ブログから移した記事**（`blog/posts/<番号>.html`）は本文が HTML のまま。**文章には触れていない。**
  移すときに変えたことは `blog/tools/import_wp.py` の頭に書いてある（画像の置き直し、記事どうしのリンク、見出しを h2 始まりに、など）。
  このスクリプトは一度きりの道具で、もう流さない
- **検索に出さない記事**（2026-11-29、オーナー「検索で殆ど表示されてなかった上に、教科書と被るやつ…Noindexにするか削除するか」）：頭の欄に `noindex: true`。
  頁・URL は残し（`noindex, follow`）、sitemap・llms.txt・llms-full.txt から外れる。一覧・タグ・関連記事には残る。
  いま付いているのは、教科書と主題が重なる（`textbook:` がある）旧記事のうち、Search Console で 2026-08-31〜11-27 の表示が 10 未満・クリック 0 だった 27 本。
  クリックのあった 4145、主役の3本（3676・3638・4960）には付けていない。2026-12-02 に教科書と同じ問いに答える 5681・5669 を足した（「教科書優先」）。外すのは行を消すだけ
- **教科書へ 301 で畳んだ旧記事**（2026-11-29、オーナーがカードで「5本とも教科書へ301」を選んだ。「表示しかないなら、意味ないやろ」）：
  4561→what-is-startup、5447→tam-sam-som、5449→pmf、5455→user-interview、5428→mindset。原稿は消し（git の履歴に残る）、`firebase.json` の
  ブログと公式の両方に転送を書いた（公式の `/archives/<番号>` から来ても一回で着くよう、ワイルドカードより先）。クリックは5本ともゼロだった。
  **教科書と旧ブログのあいだに 301 を張るのはこの5本だけ。**ほかの重複は下の「教科書」の節のとおり
- **検索用の題**（2026-11-29、オーナー「ブログのタイトル、全然SEO/AIO向けじゃないよね」「ガッツリ頼む」）：頭の欄 `seo_title`。検索結果と SNS に出る題（`<title>`・og:title・WebPage の name・BlogPosting の alternativeHeadline）だけが変わり、
  頁の見出し・一覧・パンくず・headline は `title` のまま（**題そのものは変えない**決まりは守っている）。30全角以内（英数は半角0.5。超えると build が止まる）、検索される語を頭に、本文にある事実だけで書く。
  検索に出している全173本に付けた。Search Console で表示のあった記事は、出ていた語（例：5583 は「虚栄心とは」「きよえいしん とは」）を頭に置いた。**新しい記事にも付ける**
- **記事の頁の構造**（2026-11-29、オーナー「ブログページ、SEO対策してる構造になってる？」）：見出しの上に見えるパンくず（tsam.blog / タグ）。関連記事には noindex の記事を出さない（`posts.ts`）。
  **本文の頭に「この記事の要点」のような要約の箱は置かない**（一度入れて、本番に出す前にオーナーが却下。「コラムにそんなのつけるとだせえだろ」）
- **小見出し**（2026-11-29、オーナーがカードで「足す（文章は変えない）」）：小見出しが一つも無く 1500字を超えていた記事 51本に h2 を合わせて 200個足した。
  **文章は一字も変えていない**（足した見出しを除いて、タグを落とした文字が前と一致することを機械で確かめた）。見出しは本文にある言葉で、短く、飾らない。
  段落の切れ目に入れただけで、例外は二つ：3754 の太字の「追記」を h2 に替えた、5573 は一つの段落が `<br/><br/>` で続く作りなので三か所で段落を分けた。
  入れていないもの：主役の3本（3676・3638・4960。順位が付いているので触らない）、本文が箇条書きの体裁の 5642・5643、「思考の垂れ流し」の 5652。
  h2 が三つ以上ある記事には目次が出る（`posts.ts`）。**新しく書く長い記事には、はじめから小見出しを入れる**
- **記事を直したら `modified` を直す**（sitemap の lastmod と構造化データの dateModified がここから出る）
- **タグ**は `blog/src/data/site.ts` の `tags`。`en` は頁の大きな見出しで、o のある語にする（「|」の位置の o が輪になる）
- **書いた人・著書**は公式サイトと同じ一か所（`www/src/data/person.ts`）を読む。直すのは向こう
- 旧ブログから**引き継がなかったもの**：コメント（26件あった。オーナー 2026-11-26「コメントは消して」。投稿フォームも無い）、
  Featured articles（完全食COMPの記事をトップで特別に見せる枠。オーナー同日「特別扱いはしなくてよい」。記事そのものは残っている）、
  Community（Stoked capital）と講演実績一例（公式サイトで載せないと決めたものに合わせた）、
  `/?tags=…&p=…` の絞り込み（いまは `/tags/<名前>` と `/archives`）。**コメントと Featured の枠は戻さない**
- ブログの記事の頁では、輪が頭の見出し（タグの英語の名前）から読み終わりの「Next round」（関連記事）まで左端の線を降りる。
  公式のキャッチ「Mentor to the next round.」に合わせて、関連記事の見出しを「Next round」にしてある
- sitemap（記事の図も image:image で載る）・RSS（`/feed.xml`。本文つき）・`/llms.txt`（各記事の要約つき）・`/llms-full.txt`（全記事の本文）は `posts/` の実体から作る。手で書かない
- 記事の構造化データ（`archives/[id].astro`）は BlogPosting・WebPage・BreadcrumbList。字数（wordCount）・読む時間・目次（hasPart）・書いた人の経歴と SNS（sameAs）・関連記事（relatedLink）を入れてある。記事の終わりに時系列の前後の記事への線がある
- ブログ共通の OGカード：`cd blog && node tools/og.cjs`

## SEO / AIO の決まりごと（オーナー 2026-11-25「バリバリ効かせて」）

- title は30全角以内、description は90〜125全角。**頁に見えている事実だけで書く**
- 構造化データは `index.astro` の `jsonld`（WebSite・Organization・Person・Book×2・WebPage）。**本文に無い事実を書かない。**
  Review・Event・SoftwareApplication・FAQPage は使わない（必須項目を満たせない／本文に無い問いを作ることになる）
- 大きな見出しの h2 は「会社概要 Company」のように日本語の名前を中に持つ（並びは CSS でほどいている）
- `/llms.txt` は `src/pages/llms.txt.ts` が作る。手で書かない。経歴や会社概要を直したら、ここも同じ事実になっているか見る
- `/record`（活動の記録）は Event を使わず、CollectionPage とパンくずだけ（Event は場所などの必須項目を満たせない）
- 頁を足したら `src/pages/sitemap.xml.ts` の `fixed` と `llms.txt.ts` の「頁」に足す（教科書の頁は原稿から自動で入る）
- `sitemap.xml` の lastmod は教科書の頁だけ（原稿の `mod`）。ほかの頁には書いていない（手で書くと直すたびに嘘になるため）
- 一番効くのはブログ165本。記事ごとに BlogPosting とパンくず、canonical（`blog.tsam.co.jp/archives/<番号>`）を入れてある。
  記事の題（title）はそのまま（30全角を超えるものもあるが、題は変えない）。検索結果に出す題は `seo_title`（上の「ブログの更新のしかた」）。description は本文の書き出しから 120 字まで（`blog/src/lib/posts.ts`）

## お問い合わせフォーム

届け先は ikemori@tsam.co.jp（オーナー 2026-11-25）。**送信の仕組みは書いてあるが、まだ設置していない（未検証）。**
受け口は Google Apps Script のウェブアプリ（`forms/contact.gs`。設置の手順は `docs/contact-form.md`。オーナーの Google アカウントで作る）。
`site.ts` の `contactEndpoint` が空のあいだは、送信ボタンで内容を入れたメールアプリが開く（mailto）。
受け口の URL を入れると、そこへ POST してその場で送信する動きに切り替わる（`src/components/ContactForm.astro`）。
受け口は失敗しても 200 を返すので、フォームは返ってきた JSON の `ok` を見ている。
機械よけは Cloudflare Turnstile（Dots の方針 2026-11-26）。フォームは、ブラウザが Cloudflare からもらった確認を添えて送り、受け口がそれを確かめる。
`site.ts` の `contactEndpoint` と `turnstileSiteKey` の**両方**が入っているときだけ、その場で送信する。確認の部品はフォームに触ったときに初めて読む。
受け口には通数の上限（1時間10通・1日40通、鍵つき）と送信枠の残りの確認がある（`contact.gs` の頭）。Turnstile のシークレットキーはスクリプトのプロパティにだけ置く（**リポジトリに書かない**）。
**`contact.gs` を直したら `node forms/contact.test.cjs`**（Google と Cloudflare の部品を真似た箱での確認。本物での確認ではない）。
求める権限は「メールを送る」と「外のサービス（Cloudflare）に問い合わせる」の二つ（`forms/appsscript.json`）。スプレッドシートの控えは外した。権限を増やす直しは、オーナーに断ってから。

## 旧サイトから引き継いだもの

- URL：`/pages/privacy-policy` はそのまま。`/archives/<番号>` と `/blog` はブログへ 301。
  `/archives/4152` は公式の表紙へ 301（2026-11-30。旧サイトで「株式会社tsam」の1位に出ていた頁で、記事ではないので引っ越しの165本に入っておらず、切り替えから 404 になっていた。
  中身は確かめられていないが、検索の語から会社紹介と見て、会社概要のある表紙へ送った。ブログと公式の両方に書いてある）
  `/pages/transaction` `/pages/consulting-fees` `/payment/**` は表紙へ 301（`firebase.json`）
- 旧サイトのアンカー（`/#section-contact` など）は、新しい見出しへ送る（`src/scripts/reveal.js`）
- Google アナリティクスの測定ID（`site.ts`）
- ロゴの形（`src/components/Logo.astro`）
