// font-text.mjs の絞り込みが効いているかを Google に問い合わせて確かめる。build のあとに流す。
//   cd www  && npm run build && node tools/font-check.mjs
//   cd blog && npm run build && node ../www/tools/font-check.mjs
// 見るもの：どの <link> も「太さ三つ・書体三本」で返ること（text= が長すぎて無視されると、小分け 369個の目録が返る）。
// 書体に無い字までは分からない（Google は頼んだ字をそのまま unicode-range に並べて返す。無い字は、絞り込む前と同じく代わりの書体で出る）。
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const run = promisify(execFile);
const UA = 'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36';
const root = process.argv[2] ?? 'dist';

async function walk(dir, out = []) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) await walk(p, out);
    else if (p.endsWith('.html')) out.push(p);
  }
  return out;
}
// curl を使うのは、この環境の外向きの通信の設定（プロキシ）をそのまま使うため
const get = async (url) => (await run('curl', ['-sS', '--fail', '-A', UA, url], { maxBuffer: 1 << 26 })).stdout;
const files = await walk(root);
let bad = 0, links = 0;
const queue = [...files];
await Promise.all(Array.from({ length: 6 }, async () => {
  for (let f; (f = queue.pop()); ) {
    const html = await readFile(f, 'utf8');
    const hrefs = [...html.matchAll(/<link rel="stylesheet" href="(https:\/\/fonts\.googleapis\.com\/css2\?family=IBM\+Plex\+Sans\+JP[^"]+)">/g)].map((m) => m[1].replaceAll('&amp;', '&'));
    if (!hrefs.length) { console.log('[link なし]', f); bad++; continue; }
    for (const h of hrefs) {
      links++;
      const css = await get(h);
      const n = css.split('@font-face').length - 1;
      if (n !== 3) { console.log(`[絞り込みが無視された] ${f} @font-face ${n}個 URL ${h.length}字`); bad++; }
    }
  }
}));
console.log(`${files.length}頁・<link> ${links}本を確かめた。問題 ${bad}`);
process.exit(bad ? 1 : 0);
