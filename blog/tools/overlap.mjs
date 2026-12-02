// 教科書（tsam.co.jp/startup）と主題が重なっていそうなのに、textbook: の付いていないブログ記事を挙げる。
// 使い方: cd blog && node tools/overlap.mjs [しきい値（既定 0.15）]
//
// 教科書優先（2026-12-02 オーナー「ネタの重なりだけは避けたい。既存も新規も、重なるなら教科書コンテンツ優先」）の見張り。
// 題の語の重なりは build が止める（src/lib/textbook.ts）。こちらは題に語が出ていない重なりを、本文の近さで拾う。
// 近さは本文の「2文字の並び」の TF-IDF の cosine（posts.ts の関連記事と同じ数え方）。数字は目安で、決めるのは人。
// 出てきた記事は読んで、同じ主題なら頭の欄に textbook: <slug> を足す（同じ問いに答える記事なら noindex: true も）。
// 主題が別なら、何もしなくてよい。この道具は何も書き換えない。
import fs from 'node:fs';
import path from 'node:path';

const MIN = Number(process.argv[2] ?? 0.15);
// 読んで「主題が別」と決めた記事。ここに足すと出なくなる（決めた日と理由を添える）
const REVIEWED = new Map([
  ['4960', '2026-12-02 ディスラプトは検索でブログが主役（教科書は狙わない。CLAUDE.md の旧ブログとの関係）'],
  ['5573', '2026-12-02 AI による置き換えの時評。教科書の AI 頁（競争優位性）とは問いが別'],
  ['3754', '2026-12-02 介護業界の分析。マッチングは手段の一つとして出るだけ'],
  ['5036', '2026-12-02 個別の新規事業アイデアの記録'],
  ['5261', '2026-12-02 法律のグレーゾーンとの付き合い方。チェックリストとは問いが別'],
]);
const BLOG = path.resolve(import.meta.dirname, '../posts');
const BOOK = path.resolve(import.meta.dirname, '../../www/startup/pages');
const strip = (s) => s.replace(/<[^>]+>/g, '').replace(/\s+/g, '');
const head = (s, k) => s.match(new RegExp(`^${k}:\\s*(.+)$`, 'm'))?.[1].trim().replace(/^"|"$/g, '') ?? '';

const docs = new Map();
const book = [];
for (const f of fs.readdirSync(BOOK)) {
  const s = fs.readFileSync(path.join(BOOK, f), 'utf8');
  const slug = head(s.split('\n---\n')[0], 'slug');
  docs.set('T:' + slug, strip(s));
  book.push('T:' + slug);
}
const posts = [];
for (const f of fs.readdirSync(BLOG)) {
  const s = fs.readFileSync(path.join(BLOG, f), 'utf8');
  const end = s.indexOf('\n---\n', 4);
  const h = s.slice(0, end);
  const id = f.split('.')[0];
  if (head(h, 'noindex') === 'true' || head(h, 'textbook') || REVIEWED.has(id)) continue;
  const title = head(h, 'title');
  posts.push({ id, title });
  docs.set(id, strip(title + title + s.slice(end)));
}
const grams = (t) => {
  t = t.replace(/[、。，．・「」『』（）()［］【】！？!?:：;；…"'“”‘’〜~\-—–|｜#*>\d]/g, '');
  const m = new Map();
  for (let i = 0; i < t.length - 1; i++) {
    const g = t.slice(i, i + 2);
    if (!/^[a-z0-9]+$/i.test(g)) m.set(g, (m.get(g) ?? 0) + 1);
  }
  return m;
};
const tf = new Map([...docs].map(([k, v]) => [k, grams(v)]));
const df = new Map();
for (const m of tf.values()) for (const g of m.keys()) df.set(g, (df.get(g) ?? 0) + 1);
const N = docs.size;
const vec = new Map();
for (const [k, m] of tf) {
  const v = new Map();
  let n = 0;
  for (const [g, c] of m) {
    const d = df.get(g);
    if (d < 2 || d > N * 0.5) continue;
    const w = (1 + Math.log(c)) * Math.log(N / d);
    v.set(g, w);
    n += w * w;
  }
  n = Math.sqrt(n) || 1;
  for (const [g, w] of v) v.set(g, w / n);
  vec.set(k, v);
}
const sim = (a, b) => {
  let s = 0;
  for (const [g, w] of vec.get(a)) s += w * (vec.get(b).get(g) ?? 0);
  return s;
};
const rows = posts
  .map((p) => {
    const best = book.map((t) => ({ t: t.slice(2), s: sim(p.id, t) })).sort((a, b) => b.s - a.s)[0];
    return { ...p, ...best };
  })
  .filter((r) => r.s >= MIN)
  .sort((a, b) => b.s - a.s);
if (!rows.length) console.log(`しきい値 ${MIN} を超える、textbook: の無い記事はない`);
for (const r of rows) console.log(`${r.s.toFixed(3)}  /archives/${r.id}  → ${r.t}  ${r.title}`);
