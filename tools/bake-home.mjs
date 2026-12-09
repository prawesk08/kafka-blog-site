// Pre-builds the home page's "Where to start" block.
//
// The block is put together in the reader's browser by the theme scripts, so it used to appear a moment after the
// header. This tool opens the home page in a headless browser, lets the scripts build the block, and saves the result
// (one copy for phones, one for wide screens) to src/data/baked-home.json. The next site build puts that ready-made
// block straight into the page; the scripts then pick it up instead of building it again.
//
//   node tools/bake-home.mjs                      -> reads https://www.kafka.blog/?kbake=0 (GitHub's machines get a bot check there)
//   BAKE_LOCAL=1 ASSETS_DIR=../kafka-blog-assests node tools/bake-home.mjs   -> reads ./dist through the Worker code (what the job does)
//
// The saved file carries a "key" (a fingerprint of the posts, read from the page's kbake-key meta). The build only uses the
// block when the key still matches the posts being built, so a stale copy is never shown: the page just falls back to building it in the browser.
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFile, writeFile, stat } from 'node:fs/promises';
import { join, extname, resolve } from 'node:path';

const ROOT = resolve(new URL('..', import.meta.url).pathname);
const LOCAL = !!process.env.BAKE_LOCAL;
const ASSETS_DIR = process.env.ASSETS_DIR ? resolve(process.env.ASSETS_DIR) : null;
const BASE = process.env.BAKE_URL || 'https://www.kafka.blog';
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.xml': 'application/xml', '.txt': 'text/plain', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.ndjson': 'application/x-ndjson' };

async function fileRes(dir, p) {
  try {
    const f = join(dir, decodeURIComponent(p));
    if (!f.startsWith(dir)) return null;
    const s = await stat(f);
    if (!s.isFile()) return null;
    return new Response(await readFile(f), { headers: { 'content-type': TYPES[extname(f)] || 'application/octet-stream' } });
  } catch { return null; }
}

async function localServer() {
  const dist = join(ROOT, 'dist');
  // the Worker code imports modules that only exist on Cloudflare (cloudflare:email); give Node empty stand-ins for them
  const hooks = "export async function resolve(s,c,n){return s.startsWith('cloudflare:')?{url:'data:text/javascript,export class EmailMessage{};export default {}',shortCircuit:true}:n(s,c)}";
  (await import('node:module')).register('data:text/javascript,' + encodeURIComponent(hooks));
  const worker = (await import(join(ROOT, 'worker/index.js'))).default;
  const env = { ASSETS: { fetch: async (u) => (await fileRes(dist, new URL(u.url || u).pathname)) || new Response('not found', { status: 404 }) } };
  const srv = createServer(async (req, res) => {
    try {
      const url = new URL(req.url, 'https://www.kafka.blog');
      let r = req.method === 'GET' ? await fileRes(dist, url.pathname) : null;
      if (!r) r = await worker.fetch(new Request(url, { method: req.method, headers: req.headers }), env, { waitUntil() {} });
      res.writeHead(r.status, Object.fromEntries(r.headers));
      res.end(Buffer.from(await r.arrayBuffer()));
    } catch (e) { res.writeHead(500); res.end(String(e)); }
  });
  await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
  return srv;
}

// Runs in the page: a cleaned copy of the finished block.
function grab() {
  const k = document.querySelector('.kdoors');
  if (!k) return null;
  const c = k.cloneNode(true);
  // scroll hints are added back by the scripts (they take no room)
  c.querySelectorAll('.kx-pg,.kx-bar,.kd-welcome').forEach((e) => e.remove());
  c.querySelectorAll('.is-loading').forEach((e) => e.classList.remove('is-loading'));
  c.querySelectorAll('.kx-open').forEach((e) => e.classList.remove('kx-open'));
  // film icons are decided again in the reader's browser (kafka-collections.js v136): this machine cannot read the film list
  c.querySelectorAll('.kfilm-btn').forEach((e) => e.setAttribute('data-kfb', '1'));
  c.setAttribute('data-kbaked', '1');
  c.querySelectorAll('.kstart5,.kstart3').forEach((e) => e.setAttribute('data-kbaked', '1'));
  const s5 = c.querySelectorAll('.kstart5>a.k5').length, s3 = c.querySelectorAll('.kstart3 a.k5').length;
  // the home blocks under it (Featured, Most read, Most recent, Series), built by kafka-core.js into #kafka-home
  const h = document.getElementById('kafka-home');
  let home = '', sig = '', rows = '';
  if (h && h.getAttribute('data-ksig') && h.querySelector('.wheel-plane')) {
    const hc = h.cloneNode(true);
    // tile strips stay as built, pager lines included; 'baked' tells kafka-collections.js (v135) to keep them and only wire them
    hc.querySelectorAll('.sec-h[data-kx3]').forEach((e) => e.setAttribute('data-kx3', 'baked'));
    hc.querySelectorAll('.is-loading').forEach((e) => e.classList.remove('is-loading'));
    hc.querySelectorAll('.kx-open').forEach((e) => e.classList.remove('kx-open'));
    hc.querySelectorAll('.kfilm-btn').forEach((e) => e.setAttribute('data-kfb', '1'));
    home = hc.innerHTML;
    // the marks the scripts left on the container itself (which posts it shows, which passes are done) travel with it
    const at = {}; for (const a of h.attributes) if (a.name !== 'id' && a.name !== 'class' && a.name !== 'style') at[a.name] = a.value;
    sig = JSON.stringify(at);
    const st = document.getElementById('k-even-rows');
    rows = st ? st.textContent : '';
  }
  const hidden = [...document.querySelectorAll('.kdoors img, #kafka-home img')].filter((i) => /display:\s*none/.test(i.getAttribute('style') || '')).length;
  const fp = [...document.querySelectorAll('.kx-fp img')].map((i) => i.src.slice(-28)).join(',');
  return { html: c.outerHTML, s5, s3, home, sig, rows, hidden, fp };
}

// Pictures on img.kafka.blog cannot be fetched from GitHub's machines (they get a bot check instead of the picture), and a
// picture that fails makes the scripts hide it or swap it, which would then be saved into the page. The markup does not depend
// on what the pictures show, so each one is answered with a small blank picture here; readers' browsers load the real ones.
const BLANK = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAQAAAADCAYAAAC09K7GAAAAEklEQVR4nGP48uHVf2TMQFAAAIrXLZ3GN+KnAAAAAElFTkSuQmCC', 'base64');
const blankPictures = (ctx) => ctx.route(/^https:\/\/img\.kafka\.blog\//, (r) => r.fulfill({ status: 200, contentType: 'image/png', body: BLANK }));
// Local run: the site comes from ./dist, the theme scripts from ASSETS_DIR, and nothing else off-site is fetched.
async function localRoutes(ctx, origin) {
  await ctx.route(/^https:\/\/(www\.)?kafka\.blog\//, async (r) => { const u = new URL(r.request().url()); const x = await fetch(origin + u.pathname + u.search); r.fulfill({ status: x.status, contentType: x.headers.get('content-type') || 'text/html', body: Buffer.from(await x.arrayBuffer()) }); });
  await ctx.route(/^https:\/\/assets\.kafka\.blog\//, async (r) => {
    const f = ASSETS_DIR && (await fileRes(ASSETS_DIR, new URL(r.request().url()).pathname));
    if (!f) return r.abort();
    r.fulfill({ status: 200, contentType: f.headers.get('content-type'), body: Buffer.from(await f.arrayBuffer()) });
  });
  // web fonts are let through so text is measured in the real typefaces; everything else off-site is left out
  await ctx.route(/^https:\/\/(?!assets\.kafka\.blog|www\.kafka\.blog|kafka\.blog|fonts\.googleapis\.com|fonts\.gstatic\.com)/, (r) => r.abort());
}
const browser = await chromium.launch();
let srv = null;
try {
  if (LOCAL) srv = await localServer();
  const origin = LOCAL ? `http://127.0.0.1:${srv.address().port}` : BASE;
  const out = {};
  for (const [name, width] of [['phone', 412], ['wide', 1300]]) {
    // A copy is only kept when the page loaded cleanly: every feed answered and no picture failed. Otherwise a hiccup on the
    // network at this moment would be saved into the page for every reader. Three tries, then the job fails and nothing changes.
    let g = null, why = '';
    for (let attempt = 1; attempt <= 3 && !g; attempt++) {
      // deviceScaleFactor 2: the scripts pick picture sizes by screen density, and most readers are on dense screens
      const ctx = await browser.newContext({ viewport: { width, height: 900 }, deviceScaleFactor: 2, timezoneId: 'America/New_York' });
      // a returning reader with no language chosen: no "New here?" box, the All list
      await ctx.addInitScript(() => { try { localStorage.setItem('kafka-seen', '1'); localStorage.setItem('k_me', '1'); } catch (e) {} });
      if (LOCAL) await localRoutes(ctx, origin);
      await blankPictures(ctx);
      const page = await ctx.newPage();
      const bad = [];
      const mine = (u) => { try { const h = new URL(u).host; return h === new URL(origin).host || /(^|\.)kafka\.blog$/.test(h); } catch { return false; } };
      const note = (u, what) => { if (mine(u) && (/\/feeds\/|\.(js|css)(\?|$)/.test(u) || (!LOCAL && /img\.kafka\.blog|\.(webp|jpe?g|png)(\?|$)/.test(u)))) bad.push(what + ' ' + u.slice(0, 140)); };
      page.on('requestfailed', (r) => { const t = (r.failure() || {}).errorText || 'failed'; if (!/ERR_ABORTED/.test(t)) note(r.url(), t); });
      page.on('response', (r) => { if (r.status() >= 400) note(r.url(), String(r.status())); });
      try {
        await page.goto(origin + '/?kbake=0', { waitUntil: 'load', timeout: 60000 });
        // the strip under the language buttons is the last piece to arrive
        await page.waitForFunction((w) => document.querySelectorAll('.kstart5>a.k5').length > 5 && (w < 900 || document.querySelectorAll('.kstart3 a.k5').length > 5), width, { timeout: 45000 });
        await page.waitForTimeout(6000);
        const x = await page.evaluate(grab);
        if (!x || x.s5 < 6) why = `block not built (${JSON.stringify(x && { s5: x.s5, s3: x.s3 })})`;
        else if (bad.length) why = `${bad.length} requests failed, e.g. ${bad.slice(0, 3).join(' ; ')}`;
        else if (x.hidden) why = `${x.hidden} pictures were hidden after failing to load`;
        else {
          g = x;
          out.key = await page.evaluate(() => { const m = document.querySelector('meta[name="kbake-key"]'); return m ? m.content : ''; });
        }
      } catch (e) { why = String(e.message || e).slice(0, 200); }
      if (!g) console.warn(`bake-home: ${name} try ${attempt}: ${why}`);
      await ctx.close();
    }
    if (!g) throw new Error(`${name}: no clean copy after 3 tries (${why})`);
    if (!out.key) throw new Error('the page has no kbake-key meta (site build too old?)');
    out[name] = g.html;
    const N = name[0].toUpperCase() + name.slice(1);
    out['home' + N] = g.home; out['sig' + N] = g.sig; out['rows' + N] = g.rows;
    console.log(`bake-home: ${name} ${g.html.length} bytes, ${g.s5} strip posts, ${g.s3} column posts, home blocks ${g.home.length} bytes, row rules ${g.rows.length} bytes, featured pictures ${g.fp}`);
  }
  // the "New here?" box of a first visit, kept apart: the page adds it only for a reader who has not been here before
  {
    const ctx = await browser.newContext({ viewport: { width: 412, height: 900 }, deviceScaleFactor: 2, timezoneId: 'America/New_York' });
    await ctx.addInitScript(() => { try { localStorage.setItem('k_me', '1'); } catch (e) {} });
    await blankPictures(ctx);
    if (LOCAL) await localRoutes(ctx, origin);
    const page = await ctx.newPage();
    await page.goto(origin + '/?kbake=0', { waitUntil: 'load', timeout: 60000 });
    out.welcome = '';
    try {
      await page.waitForSelector('.kdoors .kd-welcome .kd-pick', { timeout: 20000 });
      await page.waitForTimeout(5000);
      out.welcome = await page.evaluate(() => { const e = document.querySelector('.kdoors .kd-welcome'); return e ? e.outerHTML : ''; });
    } catch (e) { console.warn('bake-home: no first-visit box found, left out'); }
    console.log(`bake-home: welcome ${out.welcome.length} bytes`);
    await ctx.close();
  }
  // In local mode the page runs at http://127.0.0.1:<port>, and the scripts write some links with location.origin.
  // Those links must point at the real site, or readers' clicks go to their own computer.
  if (LOCAL) for (const k of Object.keys(out)) if (typeof out[k] === 'string') out[k] = out[k].split(origin).join(BASE).replace(/http:\/\/127\.0\.0\.1:\d+/g, BASE);
  const file = join(ROOT, 'src/data/baked-home.json');
  let old = null;
  try { old = JSON.parse(await readFile(file, 'utf8')); } catch {}
  if (old && old.key === out.key && old.phone === out.phone && old.wide === out.wide && (old.welcome || '') === out.welcome && ['homePhone', 'homeWide', 'sigPhone', 'sigWide', 'rowsPhone', 'rowsWide'].every((k) => (old[k] || '') === (out[k] || ''))) { console.log('bake-home: no change'); }
  else { out.built = new Date().toISOString(); await writeFile(file, JSON.stringify(out)); }
  console.log('bake-home: key ' + out.key);
} finally {
  await browser.close();
  if (srv) srv.close();
}
