// 日本語の書体（IBM Plex Sans JP）を、その頁に出てくる字だけに絞って読む（2026-12-01、オーナー「表紙は軽くして」）。
//
// なぜ：Google Fonts は日本語の書体を百あまりの小分けで配る。表紙は一頁で 68ファイル・632KB、その目録（CSS）だけで 90KB を読んでいた。
// Google Fonts の text= に「この頁に出てくる字」を渡すと、その字だけの書体が太さごとに一本で返る（表紙で 68本 → 3本、632KB → 140KB ほど）。
// 書体も太さも変えていないので、見た目は同じ。
//
// しくみ：build の終わりに dist の全頁を読み、<body> に出てくる字を集めて、頭の Google Fonts の <link> を書き換える。
// 公式もブログも同じ道具（astro.config.mjs の integrations）。`astro dev` では動かない（開発中は小分けのまま）。
//
// 決まりごと：
// - text= が長すぎると Google は黙って無視して小分けの目録を返す（URL が 6,500字あたりまでは通り、7,000字で無視された。2026-12-01 に実測）。
//   余裕を見て LIMIT で区切り、字の多い頁は <link> を二本に分ける
// - 空白（U+0020）も渡す。渡さないと空白だけ別の書体の幅になる
// - 頁に無い字は代わりの書体で出る。スクリプトがあとから入れる文（フォームの「送信しました」など）は、頁の中のスクリプトごと字を拾っている。
//   **外から来る字（フォームに打つ字）は拾えない**ので、入力欄は Plex を使わず端末の書体にしてある（global.css の --type）
// - 等幅（IBM Plex Mono）は欧文だけで軽いので、これまでどおり
// - 確かめる：build のあと `node tools/font-check.mjs`（全頁の <link> を Google に問い合わせて、絞り込みが効いているかを見る）

import { readdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const BASE = 'https://fonts.googleapis.com/css2?family=';
const FULL = /<link rel="stylesheet" href="https:\/\/fonts\.googleapis\.com\/css2\?family=IBM\+Plex\+Mono:wght@400;500&(?:amp;|#38;)?family=IBM\+Plex\+Sans\+JP:wght@300;400;500&(?:amp;|#38;)?display=swap">/;
const MONO = `${BASE}IBM+Plex+Mono:wght@400;500&amp;display=swap`;
const JP = `${BASE}IBM+Plex+Sans+JP:wght@300;400;500&amp;display=swap&amp;text=`;
const LIMIT = 5600;

const NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
const decode = (s) =>
  s.replace(/&(#x[0-9a-f]+|#\d+|[a-z][a-z0-9]*);/gi, (m, e) => {
    if (e[0] === '#') return String.fromCodePoint(e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10));
    if (e in NAMED) return NAMED[e];
    throw new Error(`font-text: 知らない文字参照 ${m}（NAMED に足す）`);
  });

async function walk(dir, ext, out = []) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) await walk(p, ext, out);
    else if (p.endsWith(ext)) out.push(p);
  }
  return out;
}

// 頁に出てくる字。構造化データと、画面に出ない説明（alt・aria-label・title）は数えない
export function pageChars(html, extra = '') {
  let body = html.slice(html.indexOf('<body'));
  body = body.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, '');
  body = body.replace(/\s(?:alt|aria-label|title)="[^"]*"/g, '');
  const set = new Set();
  for (let c = 0x20; c < 0x7f; c++) set.add(String.fromCodePoint(c));
  for (const ch of decode(body) + extra) {
    const c = ch.codePointAt(0);
    if (c < 0x20 || c === 0x7f || c > 0xffff) continue; // 制御文字と絵文字（Plex に無い）
    if (c === 0x200b || c === 0x200d || (c >= 0xfe00 && c <= 0xfe0f)) continue; // 幅の無い字・異体字の印
    set.add(ch);
  }
  return [...set].sort((a, b) => a.codePointAt(0) - b.codePointAt(0));
}

// URL が LIMIT を超えないように字を分ける
export function links(chars) {
  const out = [];
  let cur = '';
  for (const ch of chars) {
    const e = encodeURIComponent(ch).replace(/'/g, '%27');
    if (cur && JP.length + cur.length + e.length > LIMIT) { out.push(cur); cur = ''; }
    cur += e;
  }
  if (cur) out.push(cur);
  return out.map((t) => `<link rel="stylesheet" href="${JP}${t}">`);
}

export default function fontText() {
  return {
    name: 'tsam-font-text',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        const root = fileURLToPath(dir);
        // スタイルの content に書いた字（「−」など）は、どの頁にも足す
        let extra = '';
        for (const f of await walk(root, '.css')) extra += (await readFile(f, 'utf8')).replace(/[\x00-\x7f]/g, '');
        let n = 0, two = 0;
        for (const f of await walk(root, '.html')) {
          const html = await readFile(f, 'utf8');
          if (!FULL.test(html)) throw new Error(`font-text: ${f} に Google Fonts の <link> が見つからない（Base.astro の書き方を変えたら、ここの FULL も直す）`);
          const jp = links(pageChars(html, extra));
          if (jp.length > 1) two++;
          await writeFile(f, html.replace(FULL, `<link rel="stylesheet" href="${MONO}">${jp.join('')}`));
          n++;
        }
        logger.info(`日本語の書体を頁ごとの字に絞った：${n}頁（うち <link> を分けた頁 ${two}）`);
      },
    },
  };
}
