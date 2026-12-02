// 公式サイトにある教科書（tsam.co.jp/startup）の頁の題を、原稿（../www/startup/pages）から読む。
// 記事の頭の欄に `textbook: mvp` のように slug を書くと、記事の終わりに、その頁への線が一本出る。
// 旧ブログの記事のうち、教科書と同じ主題のもの（33本）に入れてある（2026-11-26。オーナー了承の方針：
// 旧記事は URL も本文もそのまま残し、教科書へのリンクを一本だけ足す）。**本文には触れていない。**
import fs from 'node:fs';
import path from 'node:path';

const DIR = path.join(process.cwd(), '../www/startup/pages');
export const textbookName = 'スタートアップのはじめ方';
export const textbookHome = 'https://tsam.co.jp/startup';

const pages = new Map<string, { h1: string; owns: string[]; anchor: string[] }>();
for (const file of fs.readdirSync(DIR)) {
  const head = fs.readFileSync(path.join(DIR, file), 'utf8').split('\n---\n')[0];
  const slug = head.match(/^slug:\s*(.+)$/m)?.[1].trim();
  const h1 = head.match(/^h1:\s*(.+)$/m)?.[1].trim();
  const list = (k: string) => (head.match(new RegExp(`^${k}:\\s*(.+)$`, 'm'))?.[1] ?? '').split(',').map((x) => x.trim()).filter(Boolean);
  const owns = list('owns');
  const anchor = list('anchor');
  if (slug && h1) {
    if (!owns.length) throw new Error(`www/startup/pages/${file}: owns（この頁が検索で受け持つ語）が無い`);
    pages.set(slug, { h1, owns, anchor });
  }
}

export function textbookPage(slug: string, where: string) {
  const pg = pages.get(slug);
  if (!pg) throw new Error(`${where}: 教科書に ${slug} という頁が無い（www/startup/pages の slug）`);
  return { slug, url: `${textbookHome}/${slug}`, title: pg.h1, owns: pg.owns, anchor: pg.anchor };
}

// ── 教科書優先（2026-12-02 オーナー「ネタの重なりだけは避けたい。既存も新規も、重なるなら教科書コンテンツ優先」）
// 教科書の各頁は、検索で受け持つ語を原稿の頭の欄 owns に持つ。ブログの記事の題がその語を含んだら、
// 記事は教科書と重なっているとみなし、build が次の二つを求める（posts.ts の checkOverlap）:
//   1. 頭の欄に textbook: <slug> がある（記事の本文と終わりから、その頁へ線が出る）
//   2. 検索に出す記事なら、検索用の題（seo_title）がその語を含まない（検索の席は教科書に譲る）
// 空白で区切った語（「スモールビジネス 違い」）は、すべてを含むときに当たる。英字の語は前後が英字でないときだけ当たる（TAM と tsam を取り違えない）。
const norm = (s: string) => s.normalize('NFKC').replace(/[\s・｜|「」『』、。:：?？!！]/g, '').toLowerCase();
const has = (text: string, token: string) => {
  const t = norm(token);
  if (/^[a-z0-9&-]+$/.test(t)) return new RegExp(`(^|[^a-z0-9])${t.replace(/[&-]/g, '\\$&')}($|[^a-z0-9])`).test(text);
  return text.includes(t);
};
export function ownedTerms(text: string, only?: string) {
  const n = norm(text);
  const hits: { slug: string; term: string }[] = [];
  for (const [slug, pg] of pages) {
    if (only && slug !== only) continue;
    for (const term of pg.owns) if (term.split(/\s+/).every((tok) => has(n, tok))) hits.push({ slug, term });
  }
  return hits;
}

// 本文の中で、教科書の頁の語が最初に出てくる所に、その頁への線を張る（見出し・リンク・図の中は除く）。
// 文章は一字も変えない。線になるのは空白を含まない語だけ。見つからなければ何もしない（記事の終わりの線は必ず出る）。
export function linkInBody(html: string, tb: { url: string; owns: string[]; anchor: string[] }) {
  // まず受け持つ語（owns）で探し、無ければ原稿の anchor の語で探す
  const own = tb.owns.filter((t) => !/\s/.test(t));
  return linkFirst(html, tb.url, own) ?? linkFirst(html, tb.url, tb.anchor) ?? html;
}
function linkFirst(html: string, url: string, words: string[]) {
  const terms = [...words].sort((a, b) => b.length - a.length);
  if (!terms.length) return null;
  const parts = html.split(/(<[^>]+>)/);
  let skip = 0;
  let best: { i: number; at: number; term: string } | null = null;
  for (let i = 0; i < parts.length; i++) {
    const s = parts[i];
    if (s.startsWith('<')) {
      const m = s.match(/^<(\/?)(a|h[1-6]|figure|figcaption|code|pre|blockquote|script|style|table)\b/i);
      if (m) skip += m[1] ? -1 : 1;
      continue;
    }
    if (skip > 0 || !s) continue;
    for (const term of terms) {
      const at = /^[A-Za-z0-9-]+$/.test(term)
        ? s.search(new RegExp(`(?<![A-Za-z0-9])${term.replace(/-/g, '\\-')}(?![A-Za-z0-9])`))
        : s.indexOf(term);
      if (at >= 0 && (!best || best.i > i || (best.i === i && at < best.at))) best = { i, at, term };
    }
    if (best) break;
  }
  if (!best) return null;
  const s = parts[best.i];
  parts[best.i] = `${s.slice(0, best.at)}<a class="tb-link" href="${url}">${best.term}</a>${s.slice(best.at + best.term.length)}`;
  return parts.join('');
}
