// IndexNow: after each build, tell Bing (and Yandex, Seznam, Naver, which share IndexNow) which pages changed,
// so they recrawl them within minutes instead of weeks. Bing's index also feeds DuckDuckGo, Yahoo and ChatGPT search.
// Only pages whose sitemap <lastmod> falls in the last few hours are sent, because the site rebuilds often.
// The key is public on purpose: it is the file /<key>.txt that proves the site is ours. Never fails the build.
import fs from 'node:fs';
import path from 'node:path';

const KEY = 'f866e65b6e7f510a2168cf53983897d8';
const HOST = 'www.kafka.blog';
const WINDOW_H = +process.env.INDEXNOW_HOURS || 3;   // INDEXNOW_HOURS=100000 sends every page once

export async function indexNow(out) {
  try {
    if (!process.env.CF_PAGES && !process.env.WORKERS_CI && !process.env.CI && !process.env.INDEXNOW_FORCE) return console.log('indexnow: local build, nothing sent');
    const since = Date.now() - WINDOW_H * 3600e3, urls = new Set();
    for (const f of ['sitemap.xml', 'sitemap-pages.xml']) {
      const p = path.join(out, f); if (!fs.existsSync(p)) continue;
      for (const m of fs.readFileSync(p, 'utf8').matchAll(/<url><loc>([^<]+)<\/loc><lastmod>([^<]+)<\/lastmod>/g))
        if (Date.parse(m[2]) >= since) urls.add(m[1]);
    }
    if (!urls.size) return console.log('indexnow: no page changed in the last ' + WINDOW_H + ' h');
    const list = [...urls].slice(0, 10000);
    const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 10000);
    const r = await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST', signal: ctl.signal, headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `https://${HOST}/${KEY}.txt`, urlList: list }),
    });
    clearTimeout(t);
    console.log(`indexnow: sent ${list.length} page(s), answer ${r.status}`);
  } catch (e) {
    console.warn('indexnow: skipped (' + e.message + ')');
  }
}
