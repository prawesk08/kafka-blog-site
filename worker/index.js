// kafka.blog Worker. Static files (every post, page, label page, sitemap) are served straight from the
// assets before this code runs; the Worker only sees requests that do not match a file:
//   /                         -> /index.html
//   /2025/04/ , /2025/        -> month / year archive
//   /search/label/<Label>     -> prerendered label page; with ?updated-max / ?start, a rendered older page
//   /search?q=... , /search?updated-max=...  -> rendered list
//   /feeds/...                -> Blogger-compatible feeds (JSON, Atom, RSS), used by the theme scripts and readers
//   old WordPress paths       -> 301 to the matching post (kafka-oldpaths.js still handles the rest in the page)
import { lookup } from './redirects.js';
import { comments } from './comments.js';

const SITE = 'https://www.kafka.blog';

const worker = {
  // Every 15 minutes: if a post dated in the future has just come due, rebuild so it appears by itself.
  // Only within the hour after its date, so a failing build is tried a few times and then left alone.
  async scheduled(event, env, ctx) {
    if (!env.DEPLOY_HOOK_URL) return;
    try {
      const d = await (await env.ASSETS.fetch(new URL('/_admin/index.json', SITE))).json();
      const now = Date.now(), built = Date.parse(d.built);
      const due = (d.posts || []).some((p) => { const t = Date.parse(p.date); return !p.draft && t > built && t <= now && now - t < 3600000; });
      if (due) await fetch(env.DEPLOY_HOOK_URL, { method: 'POST' });
    } catch (e) { console.warn('scheduled rebuild check failed: ' + e.message); }
  },
  // Only www.kafka.blog is for search engines: a branch preview (…workers.dev) is told not to be indexed.
  async fetch(request, env, ctx) {
    const res = await worker.handle(request, env, ctx);
    const host = new URL(request.url).hostname;
    if (host === 'www.kafka.blog' || host === 'kafka.blog' || res.status === 101) return res;
    const h = new Headers(res.headers);
    h.set('X-Robots-Tag', 'noindex, nofollow');
    return new Response(res.body, { status: res.status, statusText: res.statusText, headers: h });
  },
  async handle(request, env, ctx) {
    const url = new URL(request.url);
    let path, m0;
    try { path = decodeURIComponent(url.pathname); } catch { path = url.pathname; }
    // Resolve legacy WordPress/Blogger redirects before the apex->www redirect so URLs like
    // https://kafka.blog/2025/10/11/lettertome/ 301-redirect in a single hop to https://www.kafka.blog/...
    const moved = await legacyRedirect(path, env, url);
    if (moved) return moved;
    // after the move: kafka.blog -> www.kafka.blog, like Blogger did
    if (url.hostname === 'kafka.blog') { url.hostname = 'www.kafka.blog'; return Response.redirect(url.toString(), 301); }
    const q = url.searchParams;
    const asset = (p, status) => serve(env, url, p, status);

    if (path === '/' || path === '/index.html') return asset('/index.html');
    if (path === '/admin' ) return Response.redirect(url.origin + '/admin/', 301);
    // /admin/ opens the new admin; the old editor stays reachable at /admin/?old=1
    if (path === '/admin/') return q.has('old') ? asset('/admin/index.html') : Response.redirect(url.origin + '/admin/next/', 302);
    if (path === '/admin/next') return Response.redirect(url.origin + '/admin/next/', 301);
    if (path === '/admin/next/') return asset('/admin/next/index.html');
    // its list of posts, pages and pictures names drafts, so only a signed-in editor may read it
    if (path.startsWith('/_admin/')) {
      if (!(await allowed(request))) return new Response('{"error":"not allowed"}', { status: 401, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
      const r = await env.ASSETS.fetch(new URL(url.pathname, url));
      const h = new Headers(r.headers); h.set('Cache-Control', 'no-store');
      return new Response(r.body, { status: r.status, headers: h });
    }
    if (path === '/api/auth') return oauthStart(env, url);
    if (path === '/api/hit') return hit(env, ctx, request);
    if (path === '/api/stats') return stats(env, request, url);
    if (path === '/api/rebuild') return rebuild(env, request);
    if (path === '/api/comments' || path.startsWith('/api/comments/')) return comments(env, request, url, allowed, ctx);
    if (path === '/api/callback') return oauthCallback(env, url, request);
    if (path.startsWith('/feeds/')) return feeds(env, url, path, q);
    if ((m0 = path.match(/^\/__proxy\/(assets|audio)\/(.*)$/))) {
      // same-origin copy of assets./audio.kafka.blog files for hosts their CORS rules don't allow (previews, the Substack copy)
      const r = await fetch(`https://${m0[1]}.kafka.blog/${url.pathname.split('/').slice(3).join('/')}${url.search}`, { cf: { cacheTtl: 120 } });
      const h = new Headers(r.headers); h.delete('access-control-allow-origin');
      // the Substack copy (naharchowck.substack.com) reads the narration files through here to upload them as its own audio players
      if (request.headers.get('Origin') === 'https://naharchowck.substack.com') { h.set('Access-Control-Allow-Origin', 'https://naharchowck.substack.com'); h.set('Vary', 'Origin'); }
      return new Response(r.body, { status: r.status, headers: h });
    }

    let m;
    if ((m = path.match(/^\/(\d{4})\/(\d{2})\/?$/))) {
      if (!q.has('updated-max')) { const r = await asset(`/${m[1]}/${m[2]}/index.html`); if (r.status === 200) return r; }
    }
    if ((m = path.match(/^\/(\d{4})\/?$/))) {
      return list(env, url, { shell: '/_list.html', filter: (p) => p.d.startsWith(m[1] + '-'), per: 25, q });
    }
    if ((m = path.match(/^\/search\/label\/(.+?)\/?$/))) {
      const label = m[1];
      const plain = !q.has('updated-max') && !q.has('start') && !q.has('published-max');
      const shell = `/search/label/${label}.html`;
      if (plain) return asset(shell);
      return list(env, url, { shell, filter: (p) => p.l.includes(label), per: +(q.get('max-results') || 20), q, base: `${SITE}/search/label/${encodeURIComponent(label)}` });
    }
    if (path === '/search' || path === '/search/') {
      if (q.get('q')) {
        const words = q.get('q').toLowerCase().split(/\s+/).filter(Boolean);
        return list(env, url, { shell: '/_search.html', filter: (p) => words.every((w) => p.q.includes(w)), per: 20, q, query: q.get('q'), base: `${SITE}/search`, keep: { q: q.get('q') } });
      }
      return list(env, url, { shell: '/_list.html', filter: () => true, per: +(q.get('max-results') || 10), q, base: `${SITE}/search` });
    }
    return asset('/404.html', 404);
  },
};
export default worker;

async function legacyRedirect(path, env, url) {
  let m;
  // old WordPress extras on a post address (/2025/03/25/slug/comment-page-1/, /amp/, /feed/, /embed/, /trackback/)
  // -> treat as the plain post address, so they 301 to the post instead of 404ing
  if ((m = path.match(/^(\/\d{4}\/\d{2}\/\d{2}\/[^/]+)\/(?:comment-page-\d+|amp|feed|embed|trackback)\/?$/i))) path = m[1] + '/';
  // old WordPress / Blogger addresses that changed (table in redirects.js, copied from Blogger's 310 redirects)
  const moved = lookup(path);
  if (moved) return Response.redirect(SITE + moved, 301);
  // Blogger mobile/legacy variants of a real page, e.g. /p/books.html/ or /2025/05/manusi.html/
  if (path.endsWith('.html/')) return Response.redirect(SITE + encodeURI(path.slice(0, -1)), 301);
  // old WordPress permalinks (/2023/02/15/slug/) -> the canonical post with that slug, in a single hop
  if ((m = path.match(/^\/\d{4}\/\d{2}\/\d{2}\/([^/]+)\/?$/))) {
    const idx = await index(env, url);
    const target = '/' + m[1].toLowerCase() + '.html';
    const hit = idx.find((p) => p.u.toLowerCase().endsWith(target));
    if (hit) return Response.redirect(hit.u, 301);
  }
  // a post or page address typed or shared without its .html ending (/2025/05/manusi, /p/books/) -> the real page
  if ((m = path.match(/^(\/(?:\d{4}\/\d{2}|p)\/[^/.]+)\/?$/))) {
    const r = await env.ASSETS.fetch(new URL(encodeURI(m[1] + '.html'), SITE));
    if (r.status === 200) return Response.redirect(SITE + encodeURI(m[1]) + '.html' + url.search, 301);
  }
  // legacy WordPress taxonomy, author, and pagination paths not explicitly listed in redirects.js -> 301
  if ((m = path.match(/^(\/(?:tag|category|author)\/[^/]+)(?:\/(?:page\/\d+|feed|amp))?\/?$/i))) {
    const baseMoved = lookup(m[1]);
    return Response.redirect(SITE + (baseMoved || '/'), 301);
  }
  if (/^\/(?:tag|category|author)(?:\/.*)?$/i.test(path) || /^\/page\/\d+\/?$/i.test(path)) {
    return Response.redirect(SITE + '/', 301);
  }
  return null;
}

async function serve(env, url, p, status) {
  const r = await env.ASSETS.fetch(new URL(encodeURI(p), url));
  if (status && r.status === 200) return new Response(r.body, { status, headers: r.headers });
  if (r.status === 404 && p !== '/404.html') return serve(env, url, '/404.html', 404);
  return r;
}

let IDX = null;
async function index(env, url) {
  if (!IDX) IDX = await (await env.ASSETS.fetch(new URL('/_kidx.json', SITE))).json();
  return IDX;
}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const card = (p) => `<article class="kcard" data-id="${p.i}"><span class="lbls" hidden="hidden">${p.l.map((l) => `<i>${esc(l)}</i>`).join('')}</span>
<a aria-hidden="true" class="pic" href="${esc(p.u)}" tabindex="-1"><img alt=""${p.f ? ` src="${esc(p.f)}"` : ''} loading="lazy"></a>
<div><span class="chip-slot"></span>
<h3><a href="${esc(p.u)}">${esc(p.t)}</a></h3>
<p class="exc">${esc(p.s)}</p>
<p class="by" data-date="${p.d}">${esc(p.ds)}</p>
</div>
</article>`;

// Blogger-style paging over the index (newest first): ?updated-max=<iso> (posts older than it),
// &reverse-paginate=true (the page just newer than it), &start=N, &max-results=N
async function list(env, url, { shell, filter, per, q, query, base = SITE + '/search', keep = {} }) {
  per = Math.min(Math.max(per || 10, 1), 50);
  const all = (await index(env, url)).filter(filter);
  const t = (iso) => Date.parse(iso);
  let start = 0;
  const um = q.get('updated-max') || q.get('published-max');
  if (um && !isNaN(t(um))) {
    const cut = t(um);
    if (q.get('reverse-paginate') === 'true') {
      const firstOlder = all.findIndex((p) => t(p.d) <= cut);
      const end = firstOlder < 0 ? all.length : firstOlder;
      start = Math.max(0, end - per);
    } else {
      start = all.findIndex((p) => t(p.d) < cut);
      if (start < 0) start = all.length;
    }
  } else if (q.get('start')) start = Math.max(0, +q.get('start') || 0);
  const page = all.slice(start, start + per);
  const qs = (o) => '?' + Object.entries({ ...keep, ...o }).map(([k, v]) => `${k}=${k === 'q' ? encodeURIComponent(v) : v}`).join('&');
  const older = all[start + per] && page.length ? `${base}${qs({ 'updated-max': page[page.length - 1].d, 'max-results': per })}` : null;
  const newer = start > 0 && page.length ? `${base}${qs({ 'updated-max': page[0].d, 'max-results': per, 'reverse-paginate': 'true' })}` : null;
  const pager = `<div class="pager">${newer ? `<a href="${esc(newer)}">&#8249; Newer posts <span class="ne" lang="ne">नयाँ</span></a>` : '<span></span>'}${older ? `<a href="${esc(older)}">Older posts <span class="ne" lang="ne">पुराना</span> &#8250;</a>` : ''}</div>`;
  const body = (page.length ? page.map(card).join('\n') : '<p class="k-empty">Nothing here yet.</p>') + '\n' + pager;
  const res = await serve(env, url, shell);
  if (res.status !== 200) return res;
  let rw = new HTMLRewriter()
    .on('article.kcard', { element(e) { e.remove(); } })
    .on('div.pager', { element(e) { e.replace(body, { html: true }); } });
  if (query != null) rw = rw.on('h1', { text(t) { if (t.text.includes('__KQ__')) t.replace(esc(query), { html: true }); } });
  const out = rw.transform(res);
  const h = new Headers(out.headers);
  h.set('X-Robots-Tag', 'noindex');
  return new Response(out.body, { status: 200, headers: h });
}

// ---------------- feeds ----------------
async function feeds(env, url, path, q) {
  let m, base, label = null;
  if ((m = path.match(/^\/feeds\/posts\/(default|summary)(?:\/-\/(.+?))?\/?$/))) {
    // ?ids=1,2,3 : several full entries in one answer (the home page's most-read cards), in the order asked
    if (!m[2] && q.has('ids')) return many(env, url, q.get('ids').split(',').filter((s) => /^\d+$/.test(s)).slice(0, 40), q);
    label = m[2] || null;
    base = label ? `/feeds/_data/${m[1]}/-/${encodeURIComponent(label.split('/')[0])}` : `/feeds/_data/${m[1]}`;
  } else if ((m = path.match(/^\/feeds\/posts\/(?:default|summary)\/(\d+)\/?$/))) {
    return single(env, url, m[1], q);
  } else if ((m = path.match(/^\/feeds\/pages\/(default|summary)\/?$/))) {
    base = '/feeds/_data/pages';
  } else if ((m = path.match(/^\/feeds\/(\d+)\/comments\/(?:default|summary)\/?$/))) {
    return jsonOut(await (await env.ASSETS.fetch(new URL(`/feeds/_data/comments/${m[1]}.json`, url))).text(), q);
  } else if (/^\/feeds\/comments\//.test(path)) {
    return jsonOut(JSON.stringify({ version: '1.0', encoding: 'UTF-8', feed: { entry: [], openSearch$totalResults: { $t: '0' } } }), q);
  } else {
    return new Response('Not found', { status: 404 });
  }
  const alt = q.get('alt') || 'atom';
  if (alt === 'rss' || (alt === 'atom' && !label && base === '/feeds/_data/default' && !q.has('start-index') && !q.has('max-results'))) {
    const f = alt === 'rss' ? '/feeds/_data/rss.xml' : '/feeds/_data/atom.xml';
    const r = await env.ASSETS.fetch(new URL(f, url));
    return new Response(r.body, { headers: { 'Content-Type': alt === 'rss' ? 'application/rss+xml; charset=UTF-8' : 'application/atom+xml; charset=UTF-8', 'Cache-Control': 'public, max-age=300', 'Access-Control-Allow-Origin': '*' } });
  }
  const metaR = await env.ASSETS.fetch(new URL(base + '.meta.json', url));
  if (metaR.status !== 200) return jsonOut(JSON.stringify({ version: '1.0', encoding: 'UTF-8', feed: { entry: [], openSearch$totalResults: { $t: '0' } } }), q);
  const meta = await metaR.json();
  const startIndex = Math.max(1, +(q.get('start-index') || 1));
  const max = Math.min(Math.max(0, q.has('max-results') ? +q.get('max-results') : 25), 500);
  const pmax = q.get('published-max') || q.get('updated-max');
  const pmin = q.get('published-min') || q.get('updated-min');
  const cutMax = pmax ? Date.parse(pmax) : null, cutMin = pmin ? Date.parse(pmin) : null;
  // which chunks do we need?
  let head = null, lines = [];
  const filtered = cutMax || cutMin;
  const from = filtered ? 0 : Math.floor((startIndex - 1) / meta.per);
  const to = filtered ? meta.chunks - 1 : Math.min(meta.chunks - 1, Math.floor((startIndex - 1 + Math.max(max, 1) - 1) / meta.per));
  for (let c = from; c <= to; c++) {
    const t = await (await env.ASSETS.fetch(new URL(`${base}.${c}.ndjson`, url))).text();
    const ls = t.split('\n');
    if (!head) head = ls[0];
    lines.push(...ls.slice(1));
  }
  let total = meta.total;
  let offset = filtered ? 0 : from * meta.per;
  if (filtered) {
    lines = lines.filter((l) => { const ms = +l.slice(0, l.indexOf('\t')); return (cutMax == null || ms <= cutMax) && (cutMin == null || ms >= cutMin); });
    total = lines.length;
  }
  let pick = lines.slice(startIndex - 1 - offset, startIndex - 1 - offset + max).filter(Boolean).map((l) => l.slice(l.indexOf('\t') + 1));
  // Blogger's partial responses: fields=feed/entry(title,link) or fields=feed/entry/link keeps only those parts
  // of each entry, so a script that only needs titles and links gets a few KB instead of every summary.
  const fm = /entry(?:\(([^)]*)\)|\/(\w[\w$]*))/.exec(q.get('fields') || '');
  if (fm && (alt === 'json' || alt === 'json-in-script')) {
    const keep = (fm[1] || fm[2]).split(',').map((k) => k.trim()).filter(Boolean);
    pick = pick.map((e) => { try { const o = JSON.parse(e), r = {}; for (const k of keep) if (k in o) r[k] = o[k]; return JSON.stringify(r); } catch { return e; } });
  }
  if (alt !== 'json' && alt !== 'json-in-script') {
    return new Response(atomFrom(head, pick), { headers: { 'Content-Type': 'application/atom+xml; charset=UTF-8', 'Cache-Control': 'public, max-age=300' } });
  }
  let h = head
    .replace(/"openSearch\$totalResults":\{"\$t":"\d+"\}/, `"openSearch$totalResults":{"$t":"${total}"}`)
    .replace(/"openSearch\$startIndex":\{"\$t":"\d+"\}/, `"openSearch$startIndex":{"$t":"${startIndex}"}`)
    .replace(/"openSearch\$itemsPerPage":\{"\$t":"\d+"\}/, `"openSearch$itemsPerPage":{"$t":"${max}"}`);
  const body = `{"version":"1.0","encoding":"UTF-8","feed":${h.slice(0, -1)}${pick.length ? `,"entry":[${pick.join(',')}]` : ''}}}`;
  return jsonOut(body, q);
}

async function single(env, url, id, q) {
  const idx = await index(env, url);
  const i = idx.findIndex((p) => p.i === id);
  if (i < 0) return new Response('Not found', { status: 404 });
  const c = Math.floor(i / 50);
  const t = await (await env.ASSETS.fetch(new URL(`/feeds/_data/default.${c}.ndjson`, url))).text();
  const l = t.split('\n')[1 + (i % 50)];
  const body = `{"version":"1.0","encoding":"UTF-8","entry":${l.slice(l.indexOf('\t') + 1)}}`;
  return jsonOut(body, q);
}

async function many(env, url, ids, q) {
  const idx = await index(env, url);
  const chunks = {}, out = [];
  for (const id of ids) {
    const i = idx.findIndex((p) => p.i === id);
    if (i < 0) continue;
    const c = Math.floor(i / 50);
    if (!chunks[c]) chunks[c] = (await (await env.ASSETS.fetch(new URL(`/feeds/_data/default.${c}.ndjson`, url))).text()).split('\n');
    const l = chunks[c][1 + (i % 50)];
    if (l) out.push(l.slice(l.indexOf('\t') + 1));
  }
  return jsonOut(`{"version":"1.0","encoding":"UTF-8","feed":{"entry":[${out.join(',')}]}}`, q);
}

function jsonOut(body, q) {
  const cb = q.get('callback');
  if (q.get('alt') === 'json-in-script' || cb) {
    const fn = (cb || 'callback').replace(/[^\w.$]/g, '');
    return new Response(`// API callback\n${fn}(${body});`, { headers: { 'Content-Type': 'text/javascript; charset=UTF-8', 'Cache-Control': 'public, max-age=300' } });
  }
  return new Response(body, { headers: { 'Content-Type': 'application/json; charset=UTF-8', 'Cache-Control': 'public, max-age=300', 'Access-Control-Allow-Origin': '*' } });
}

// Minimal Atom for non-JSON requests that are not the main feed (e.g. /feeds/posts/default/-/History)
function atomFrom(head, entries) {
  const x = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const h = JSON.parse(head);
  const es = entries.map((s) => JSON.parse(s)).map((e) => `<entry><id>${x(e.id.$t)}</id><published>${e.published.$t}</published><updated>${e.updated.$t}</updated>${(e.category || []).map((c) => `<category scheme="http://www.blogger.com/atom/ns#" term="${x(c.term)}"/>`).join('')}<title type="text">${x(e.title.$t)}</title>${e.content ? `<content type="html">${x(e.content.$t)}</content>` : `<summary type="text">${x(e.summary.$t)}</summary>`}${e.link.map((l) => `<link rel="${l.rel}" type="${l.type || ''}" href="${x(l.href)}"${l.title ? ` title="${x(l.title)}"` : ''}/>`).join('')}<author><name>बासभ</name></author>${e.media$thumbnail ? `<media:thumbnail xmlns:media="http://search.yahoo.com/mrss/" url="${x(e.media$thumbnail.url)}" height="72" width="72"/>` : ''}</entry>`).join('');
  return `<?xml version='1.0' encoding='UTF-8'?><feed xmlns="http://www.w3.org/2005/Atom"><id>${x(h.id.$t)}</id><updated>${h.updated.$t}</updated><title type="text">${x(h.title.$t)}</title><link rel="alternate" type="text/html" href="${SITE}/"/>${es}</feed>`;
}

// ---------------- GitHub sign-in for the post editor (/admin/) ----------------
// Needs a GitHub OAuth App whose callback URL is https://<site>/api/callback, with its id and secret stored
// as the Worker secrets GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET.
function oauthStart(env, url) {
  if (!env.GITHUB_CLIENT_ID) return new Response('Editor sign-in is not set up yet (GITHUB_CLIENT_ID missing).', { status: 500 });
  const state = crypto.randomUUID();
  const gh = new URL('https://github.com/login/oauth/authorize');
  gh.searchParams.set('client_id', env.GITHUB_CLIENT_ID);
  gh.searchParams.set('redirect_uri', url.origin + '/api/callback');
  gh.searchParams.set('scope', url.searchParams.get('scope') || 'public_repo');
  gh.searchParams.set('state', state);
  return new Response(null, { status: 302, headers: { Location: gh.toString(), 'Set-Cookie': `k_oauth=${state}; Path=/api; HttpOnly; Secure; SameSite=Lax; Max-Age=600` } });
}

async function oauthCallback(env, url, request) {
  const code = url.searchParams.get('code'), state = url.searchParams.get('state');
  const saved = (/(?:^|;\s*)k_oauth=([^;]+)/.exec(request.headers.get('Cookie') || '') || [])[1];
  let msg, status = 'success';
  try {
    if (!code) throw new Error('missing code');
    if (!state || state !== saved) throw new Error('sign-in expired, please try again');
    const r = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST', headers: { Accept: 'application/json', 'Content-Type': 'application/json', 'User-Agent': 'kafka-blog-site' },
      body: JSON.stringify({ client_id: env.GITHUB_CLIENT_ID, client_secret: env.GITHUB_CLIENT_SECRET, code, redirect_uri: url.origin + '/api/callback', state }),
    });
    const j = await r.json();
    if (!j.access_token) throw new Error(j.error_description || j.error || 'no token');
    msg = { token: j.access_token, provider: 'github' };
  } catch (e) { status = 'error'; msg = { message: String(e.message || e) }; }
  const payload = JSON.stringify(`authorization:github:${status}:${JSON.stringify(msg)}`);
  const html = `<!doctype html><meta charset="utf-8"><title>Signing in</title><script>
(function(){
  function done(e){ if(!window.opener) return; window.opener.postMessage(${payload}, e.origin); window.removeEventListener('message', done); setTimeout(function(){ window.close(); }, 300); }
  window.addEventListener('message', done, false);
  if (window.opener) window.opener.postMessage('authorizing:github', '*'); else document.body.textContent = 'Signed in. You can close this window.';
})();
</script>`;
  return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Set-Cookie': 'k_oauth=; Path=/api; Max-Age=0' } });
}

// ---------------- visitor counts & rich analytics (Stats tab in /admin/) ----------------
// A tiny script in every page sends one POST per real page view (bots rarely run it).
// We store aggregate counts by day, hour, country, device, referrer, search term, and a rolling 2-hour realtime log.
// No cookies, no IP addresses, nothing personally identifiable.
const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|headless|lighthouse|pagespeed|curl|python|wget/i;
const EVENTS = ['signup'];
let SCHEMA_READY = false;

async function ensureStatsSchema(db) {
  if (SCHEMA_READY || !db) return;
  await db.batch([
    db.prepare('CREATE TABLE IF NOT EXISTS views_hourly (hour TEXT NOT NULL, path TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 1, PRIMARY KEY (hour, path))'),
    db.prepare('CREATE TABLE IF NOT EXISTS countries (day TEXT NOT NULL, code TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 1, PRIMARY KEY (day, code))'),
    db.prepare('CREATE TABLE IF NOT EXISTS search_terms (day TEXT NOT NULL, term TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 1, PRIMARY KEY (day, term))'),
    db.prepare('CREATE TABLE IF NOT EXISTS devices (day TEXT NOT NULL, kind TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 1, PRIMARY KEY (day, kind))'),
    db.prepare('CREATE TABLE IF NOT EXISTS events (day TEXT NOT NULL, kind TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 1, PRIMARY KEY (day, kind))'),
    db.prepare('CREATE TABLE IF NOT EXISTS rt_hits (ts INTEGER NOT NULL, path TEXT NOT NULL, country TEXT NOT NULL, host TEXT NOT NULL, device TEXT NOT NULL)'),
    db.prepare('CREATE INDEX IF NOT EXISTS idx_rt_hits_ts ON rt_hits(ts)'),
  ]).catch(() => {});
  SCHEMA_READY = true;
}

function detectDevice(ua) {
  if (/ipad|tablet|playbook|silk/i.test(ua)) return 'Tablet';
  if (/mobi|iphone|ipod|android/i.test(ua)) return 'Phone';
  return 'Desktop';
}

function extractSearchTerm(rawPath, rawRef) {
  try {
    const pUrl = new URL(rawPath, SITE);
    if (pUrl.pathname === '/search' || pUrl.pathname === '/search/') {
      const q = (pUrl.searchParams.get('q') || '').trim().toLowerCase().slice(0, 120);
      if (q) return q;
    }
  } catch {}
  try {
    if (rawRef) {
      const rUrl = new URL(rawRef);
      const q = (rUrl.searchParams.get('q') || rUrl.searchParams.get('query') || rUrl.searchParams.get('p') || '').trim().toLowerCase().slice(0, 120);
      if (q) return q;
    }
  } catch {}
  return '';
}

async function hit(env, ctx, request) {
  const cors = { 'Access-Control-Allow-Origin': SITE };
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...cors, 'Access-Control-Allow-Methods': 'POST', 'Access-Control-Allow-Headers': 'Content-Type' } });
  const ua = request.headers.get('User-Agent') || '';
  if (request.method !== 'POST' || !env.DB || BOT.test(ua)) return new Response(null, { status: 204, headers: cors });
  let b = {};
  try { b = JSON.parse(await request.text()); } catch { return new Response(null, { status: 204, headers: cors }); }
  // a reader did something worth counting (today: sent the email signup form). Only the count is kept, never the address.
  if (b.e) {
    if (EVENTS.includes(b.e)) {
      const day = new Date().toISOString().slice(0, 10);
      ctx.waitUntil((async () => {
        await ensureStatsSchema(env.DB);
        await env.DB.prepare('INSERT INTO events (day, kind, n) VALUES (?1, ?2, 1) ON CONFLICT(day, kind) DO UPDATE SET n = n + 1').bind(day, b.e).run();
      })().catch(() => {}));
    }
    return new Response(null, { status: 204, headers: cors });
  }
  const rawPath = String(b.p || '/');
  let path = rawPath.split(/[?#]/)[0].slice(0, 200);
  if (!path.startsWith('/') || path.startsWith('/admin') || path.startsWith('/api')) return new Response(null, { status: 204, headers: cors });

  const now = new Date();
  const ts = Math.floor(now.getTime() / 1000);
  const day = now.toISOString().slice(0, 10);
  const hour = now.toISOString().slice(0, 13);
  const country = String((request.cf && request.cf.country) || 'XX').toUpperCase().slice(0, 4);
  const device = detectDevice(ua);
  const rawRef = String(b.r || '');
  let host = '';
  try { host = new URL(rawRef).hostname.replace(/^www\./, ''); } catch {}
  if (host === 'kafka.blog') host = '';
  const refHost = host || '(direct)';
  const term = extractSearchTerm(rawPath, rawRef);

  ctx.waitUntil((async () => {
    await ensureStatsSchema(env.DB);
    const up = 'INSERT INTO %T (%K, %C, n) VALUES (?1, ?2, 1) ON CONFLICT(%K, %C) DO UPDATE SET n = n + 1';
    const st = [
      env.DB.prepare(up.replace('%T', 'views').replace(/%K/g, 'day').replace(/%C/g, 'path')).bind(day, path),
      env.DB.prepare(up.replace('%T', 'refs').replace(/%K/g, 'day').replace(/%C/g, 'host')).bind(day, refHost),
      env.DB.prepare(up.replace('%T', 'views_hourly').replace(/%K/g, 'hour').replace(/%C/g, 'path')).bind(hour, path),
      env.DB.prepare(up.replace('%T', 'countries').replace(/%K/g, 'day').replace(/%C/g, 'code')).bind(day, country),
      env.DB.prepare(up.replace('%T', 'devices').replace(/%K/g, 'day').replace(/%C/g, 'kind')).bind(day, device),
      env.DB.prepare('INSERT INTO rt_hits (ts, path, country, host, device) VALUES (?1, ?2, ?3, ?4, ?5)').bind(ts, path, country, refHost, device),
      env.DB.prepare('DELETE FROM rt_hits WHERE ts < ?1').bind(ts - 7200),
    ];
    if (term) {
      st.push(env.DB.prepare(up.replace('%T', 'search_terms').replace(/%K/g, 'day').replace(/%C/g, 'term')).bind(day, term));
    }
    await env.DB.batch(st);
  })().catch(() => {}));
  return new Response(null, { status: 204, headers: cors });
}

// Only someone who can write to the repo (the editor's GitHub sign-in) may read the numbers.
const OK = new Map();
async function allowed(request) {
  const tok = (request.headers.get('Authorization') || '').replace(/^token\s+/i, '');
  if (!tok) return false;
  const hit = OK.get(tok);
  if (hit && hit > Date.now()) return true;
  const r = await fetch('https://api.github.com/repos/prawesk08/kafka-blog-site', { headers: { Authorization: 'token ' + tok, 'User-Agent': 'kafka-blog-stats', Accept: 'application/vnd.github+json' } });
  if (!r.ok) return false;
  const j = await r.json();
  if (!j.permissions || !(j.permissions.push || j.permissions.admin)) return false;
  OK.set(tok, Date.now() + 600000);
  return true;
}

// The new admin's Publish button: start a rebuild of the site, so a saved post goes live without the dashboard.
// DEPLOY_HOOK_URL is a Worker secret (the Deploy Hook made under Settings > Builds). Without it this answers
// "not set up" and the admin simply says the post shows after the next rebuild.
async function rebuild(env, request) {
  const h = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' };
  if (request.method !== 'POST') return new Response('{"error":"POST only"}', { status: 405, headers: h });
  if (!(await allowed(request))) return new Response('{"error":"not allowed"}', { status: 401, headers: h });
  if (!env.DEPLOY_HOOK_URL) return new Response('{"error":"not set up"}', { status: 501, headers: h });
  try {
    const r = await fetch(env.DEPLOY_HOOK_URL, { method: 'POST' });
    const j = await r.json().catch(() => ({}));
    const ok = r.ok && j.success !== false;
    return new Response(JSON.stringify({ ok, build: (j.result && j.result.build_uuid) || '' }), { status: ok ? 200 : 502, headers: h });
  } catch (e) {
    return new Response('{"error":"could not reach the build service"}', { status: 502, headers: h });
  }
}

// Which language a counted path is: 'ne' or 'en' for posts, 'other' for the home page, lists, shelves and pages.
// Read once from the admin's own list of posts.
let LANGS = null;
async function langMap(env, url) {
  if (LANGS) return LANGS;
  const m = {};
  try {
    const d = await (await env.ASSETS.fetch(new URL('/_admin/index.json', url))).json();
    for (const p of d.posts || []) m[p.path] = p.lang === 'ne' ? 'ne' : 'en';
  } catch (e) { return m; }
  LANGS = m;
  return m;
}
// rows of {key, path, n} -> { key: { n, ne, en } }
function splitByLang(rows, langs, keyName) {
  const out = {};
  for (const r of rows || []) {
    const k = r[keyName], o = out[k] || (out[k] = { n: 0, ne: 0, en: 0 });
    o.n += r.n;
    const l = langs[String(r.path || '').split(/[?#]/)[0]];
    if (l) o[l] += r.n;
  }
  return out;
}

// The Stats tab polls this every minute or so, and the all-time numbers add up every row of the views table.
// Read fresh each time, that used up D1's free 5 million rows a day (Dec 3: every count then failed with a 500).
// So each answer is kept for a short while (STATS_TTL seconds per range) in Cloudflare's cache, and the
// all-time block (total, since, the period tiles, "ever") is worked out at most once every 10 minutes.
const STATS_TTL = { realtime: 45, hour: 60, day: 300, week: 600, month: 600, '90d': 900 };
const STATS_MEM = new Map();
let STATS_BASE = null;
async function stats(env, request, url) {
  const h = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' };
  if (!(await allowed(request))) return new Response('{"error":"not allowed"}', { status: 401, headers: h });
  if (!env.DB) return new Response('{"error":"no database"}', { status: 500, headers: h });

  const rawRange = (url.searchParams.get('range') || '').toLowerCase();
  const legacyDays = +url.searchParams.get('days');
  const range = ['realtime', 'hour', 'day', 'week', 'month', '90d'].includes(rawRange)
    ? rawRange
    : (legacyDays === 7 ? 'week' : legacyDays === 90 ? '90d' : legacyDays === 1 ? 'day' : 'month');
  const ttl = STATS_TTL[range] || 300;
  const fresh = url.searchParams.has('fresh');

  // 1) this copy of the Worker answered the same question a moment ago
  const mem = STATS_MEM.get(range);
  if (!fresh && mem && mem.until > Date.now()) return new Response(mem.body, { headers: { ...h, 'X-Stats-Cache': 'mem' } });
  // 2) another copy did, in this Cloudflare location
  const cache = typeof caches !== 'undefined' ? caches.default : null;
  const key = new Request('https://kafka.blog/__stats_cache/' + range);
  if (!fresh && cache) {
    try {
      const c = await cache.match(key);
      if (c) {
        const body = await c.text();
        STATS_MEM.set(range, { body, until: Date.now() + ttl * 1000 });
        return new Response(body, { headers: { ...h, 'X-Stats-Cache': 'edge' } });
      }
    } catch {}
  }
  // 3) read the database
  let body;
  try {
    body = JSON.stringify(await statsRead(env, url, range, fresh));
  } catch (e) {
    // over the daily limit, or the database is briefly unreachable: show the last numbers we had rather than nothing
    if (mem) return new Response(mem.body, { headers: { ...h, 'X-Stats-Cache': 'stale' } });
    const limit = /row read limit|exceeded/i.test(String(e && e.message));
    return new Response(JSON.stringify({ error: limit ? 'daily-limit' : 'db' }), { status: limit ? 503 : 500, headers: h });
  }
  STATS_MEM.set(range, { body, until: Date.now() + ttl * 1000 });
  if (cache) {
    try { await cache.put(key, new Response(body, { headers: { 'Content-Type': 'application/json', 'Cache-Control': 'max-age=' + ttl } })); } catch {}
  }
  return new Response(body, { headers: { ...h, 'X-Stats-Cache': 'miss' } });
}

async function statsRead(env, url, range, fresh) {
  await ensureStatsSchema(env.DB);
  const nowMs = Date.now();
  const nowSec = Math.floor(nowMs / 1000);

  const [liveCountR, liveFeedR] = await env.DB.batch([
    env.DB.prepare('SELECT COUNT(*) AS n FROM rt_hits WHERE ts >= ?1').bind(nowSec - 300),
    env.DB.prepare('SELECT ts, path, country, host, device FROM rt_hits WHERE ts >= ?1 ORDER BY ts DESC LIMIT 12').bind(nowSec - 1800),
  ]);
  const langs = await langMap(env, url);
  const liveNow = (liveCountR.results[0] && liveCountR.results[0].n) || 0;
  const liveFeed = liveFeedR.results || [];
  // how many different pages, and how many different posts, were opened in the rows of one period
  const distinct = (rows) => {
    const seen = new Set(), posts = new Set();
    for (const r of rows || []) { const p = String(r.path || '').split(/[?#]/)[0]; seen.add(p); if (langs[p]) posts.add(p); }
    return { pagesN: seen.size, postsN: posts.size };
  };
  if (fresh || !STATS_BASE || STATS_BASE.until < nowMs) {
    STATS_BASE = { data: await statsBase(env, nowMs, langs, distinct), until: nowMs + 600000 };
  }
  const { since, total, spans, ever } = STATS_BASE.data;

  if (range === 'realtime' || range === 'hour') {
    const windowSec = range === 'realtime' ? 1800 : 3600;
    const stepSec = range === 'realtime' ? 300 : 600;
    const cutoff = nowSec - windowSec;
    const [rowsR, topR, refsR, countriesR, devicesR, termsR] = await env.DB.batch([
      env.DB.prepare('SELECT CAST(((ts - ?1) / ?2) AS INTEGER) AS b, path, COUNT(*) AS n FROM rt_hits WHERE ts >= ?1 GROUP BY b, path').bind(cutoff, stepSec),
      env.DB.prepare('SELECT path, COUNT(*) AS n FROM rt_hits WHERE ts >= ?1 GROUP BY path ORDER BY n DESC LIMIT 40').bind(cutoff),
      env.DB.prepare('SELECT host, COUNT(*) AS n FROM rt_hits WHERE ts >= ?1 GROUP BY host ORDER BY n DESC LIMIT 12').bind(cutoff),
      env.DB.prepare('SELECT country AS code, COUNT(*) AS n FROM rt_hits WHERE ts >= ?1 GROUP BY country ORDER BY n DESC LIMIT 15').bind(cutoff),
      env.DB.prepare('SELECT device AS kind, COUNT(*) AS n FROM rt_hits WHERE ts >= ?1 GROUP BY device ORDER BY n DESC').bind(cutoff),
      env.DB.prepare('SELECT term, SUM(n) AS n FROM search_terms WHERE day = ?1 GROUP BY term ORDER BY n DESC LIMIT 15').bind(new Date(nowMs).toISOString().slice(0, 10)),
    ]);
    const bucketCount = Math.floor(windowSec / stepSec);
    const map = splitByLang(rowsR.results, langs, 'b');
    const buckets = [];
    for (let i = 0; i < bucketCount; i++) {
      const minsAgo = Math.round(((bucketCount - 1 - i) * stepSec) / 60), o = map[i] || { n: 0, ne: 0, en: 0 };
      buckets.push({ label: minsAgo === 0 ? 'Now' : `-${minsAgo}m`, n: o.n, ne: o.ne, en: o.en });
    }
    return ({
      range, since, total, liveNow, liveFeed, buckets, spans, ever, ...distinct(rowsR.results),
      top: topR.results || [], refs: refsR.results || [],
      countries: countriesR.results || [], devices: devicesR.results || [], terms: termsR.results || [],
    });
  }

  if (range === 'day') {
    const startHourMs = nowMs - 23 * 3600 * 1000;
    const fromHour = new Date(startHourMs).toISOString().slice(0, 13);
    const today = new Date(nowMs).toISOString().slice(0, 10);
    const yesterday = new Date(nowMs - 86400000).toISOString().slice(0, 10);
    const prevHour = new Date(startHourMs - 24 * 3600 * 1000).toISOString().slice(0, 13);
    const [hourlyR, topR, refsR, countriesR, devicesR, termsR, prevR] = await env.DB.batch([
      env.DB.prepare('SELECT hour, path, SUM(n) AS n FROM views_hourly WHERE hour >= ?1 GROUP BY hour, path').bind(fromHour),
      env.DB.prepare('SELECT path, SUM(n) AS n FROM views_hourly WHERE hour >= ?1 GROUP BY path ORDER BY n DESC LIMIT 40').bind(fromHour),
      env.DB.prepare('SELECT host, SUM(n) AS n FROM refs WHERE day >= ?1 GROUP BY host ORDER BY n DESC LIMIT 12').bind(yesterday),
      env.DB.prepare('SELECT code, SUM(n) AS n FROM countries WHERE day >= ?1 GROUP BY code ORDER BY n DESC LIMIT 15').bind(yesterday),
      env.DB.prepare('SELECT kind, SUM(n) AS n FROM devices WHERE day >= ?1 GROUP BY kind ORDER BY n DESC').bind(yesterday),
      env.DB.prepare('SELECT term, SUM(n) AS n FROM search_terms WHERE day >= ?1 GROUP BY term ORDER BY n DESC LIMIT 15').bind(yesterday),
      env.DB.prepare('SELECT SUM(n) AS n FROM views_hourly WHERE hour >= ?1 AND hour < ?2').bind(prevHour, fromHour),
    ]);
    const map = splitByLang(hourlyR.results, langs, 'hour');
    const buckets = [];
    for (let i = 0; i < 24; i++) {
      const d = new Date(startHourMs + i * 3600 * 1000);
      const key = d.toISOString().slice(0, 13), o = map[key] || { n: 0, ne: 0, en: 0 };
      buckets.push({ label: key.slice(11, 13) + ':00', key, n: o.n, ne: o.ne, en: o.en });
    }
    return ({
      range, from: today, since, total, prev: (prevR.results[0] && prevR.results[0].n) || 0, liveNow, liveFeed, buckets, spans, ever, ...distinct(hourlyR.results),
      top: topR.results || [], refs: refsR.results || [],
      countries: countriesR.results || [], devices: devicesR.results || [], terms: termsR.results || [],
    });
  }

  const days = range === 'week' ? 7 : range === '90d' ? 90 : 30;
  const from = new Date(nowMs - (days - 1) * 86400000).toISOString().slice(0, 10);
  const prevFrom = new Date(nowMs - (2 * days - 1) * 86400000).toISOString().slice(0, 10);
  const [dayPathR, topR, refsR, countriesR, devicesR, termsR, prevR, hoursR] = await env.DB.batch([
    env.DB.prepare('SELECT day, path, SUM(n) AS n FROM views WHERE day >= ?1 GROUP BY day, path').bind(from),
    env.DB.prepare('SELECT path, SUM(n) AS n FROM views WHERE day >= ?1 GROUP BY path ORDER BY n DESC LIMIT 40').bind(from),
    env.DB.prepare('SELECT host, SUM(n) AS n FROM refs WHERE day >= ?1 GROUP BY host ORDER BY n DESC LIMIT 12').bind(from),
    env.DB.prepare('SELECT code, SUM(n) AS n FROM countries WHERE day >= ?1 GROUP BY code ORDER BY n DESC LIMIT 15').bind(from),
    env.DB.prepare('SELECT kind, SUM(n) AS n FROM devices WHERE day >= ?1 GROUP BY kind ORDER BY n DESC').bind(from),
    env.DB.prepare('SELECT term, SUM(n) AS n FROM search_terms WHERE day >= ?1 GROUP BY term ORDER BY n DESC LIMIT 15').bind(from),
    env.DB.prepare('SELECT SUM(n) AS n FROM views WHERE day >= ?1 AND day < ?2').bind(prevFrom, from),
    // pages read at each hour of the day (UTC), for the busiest hours tile
    env.DB.prepare('SELECT substr(hour, 12, 2) AS h, SUM(n) AS n FROM views_hourly WHERE hour >= ?1 GROUP BY h').bind(from + 'T00'),
  ]);
  const map = splitByLang(dayPathR.results, langs, 'day');
  const t0 = Date.parse(from);
  const buckets = [];
  for (let i = 0; i < days; i++) {
    const k = new Date(t0 + i * 86400000).toISOString().slice(0, 10), o = map[k] || { n: 0, ne: 0, en: 0 };
    buckets.push({ label: k.slice(5), key: k, n: o.n, ne: o.ne, en: o.en });
  }
  // counting began on `since`: a comparison with the days before only means something if they were counted too
  const prev = since && since <= prevFrom ? ((prevR.results[0] && prevR.results[0].n) || 0) : null;
  return ({
    range, from, since, total, prev, liveNow, liveFeed, buckets, spans, ever, ...distinct(dayPathR.results), hours: hoursR.results || [],
    daily: Object.keys(map).sort().map((day) => ({ day, n: map[day].n })),
    top: topR.results || [], refs: refsR.results || [],
    countries: countriesR.results || [], devices: devicesR.results || [], terms: termsR.results || [],
  });
}

// the all-time numbers and the period tiles: the heaviest reads, kept for 10 minutes (see STATS_BASE)
async function statsBase(env, nowMs, langs, distinct) {
  const [firstR, totalR] = await env.DB.batch([
    env.DB.prepare('SELECT MIN(day) AS d FROM views'),
    env.DB.prepare('SELECT SUM(n) AS n FROM views'),
  ]);
  // every page read since counting began (the new admin's rolling counter)
  const total = (totalR.results[0] && totalR.results[0].n) || 0;
  const since = (firstR.results[0] && firstR.results[0].d) || null;
  // the totals for every period at once, each with the period before it, for the tiles across the top
  const dayOf = (back) => new Date(nowMs - back * 86400000).toISOString().slice(0, 10);
  const hourOf = (back) => new Date(nowMs - back * 3600000).toISOString().slice(0, 13);
  const spanR = await env.DB.batch([
    env.DB.prepare('SELECT SUM(n) AS n FROM views_hourly WHERE hour >= ?1').bind(hourOf(23)),
    env.DB.prepare('SELECT SUM(n) AS n FROM views_hourly WHERE hour >= ?1 AND hour < ?2').bind(hourOf(47), hourOf(23)),
    ...[7, 30, 90].flatMap((d) => [
      env.DB.prepare('SELECT SUM(n) AS n FROM views WHERE day >= ?1').bind(dayOf(d - 1)),
      env.DB.prepare('SELECT SUM(n) AS n FROM views WHERE day >= ?1 AND day < ?2').bind(dayOf(2 * d - 1), dayOf(d - 1)),
    ]),
  ]);
  const sv = (i) => (spanR[i].results[0] && spanR[i].results[0].n) || 0;
  const counted = (d) => !!since && since <= dayOf(2 * d - 1);
  const spans = {
    day: { n: sv(0), prev: counted(1) ? sv(1) : null },
    week: { n: sv(2), prev: counted(7) ? sv(3) : null },
    month: { n: sv(4), prev: counted(30) ? sv(5) : null },
    '90d': { n: sv(6), prev: counted(90) ? sv(7) : null },
  };

  // everything since counting began, for the all-time tile
  const everR = await env.DB.batch([
    env.DB.prepare('SELECT path, SUM(n) AS n FROM views GROUP BY path ORDER BY n DESC'),
    env.DB.prepare('SELECT day, SUM(n) AS n FROM views GROUP BY day ORDER BY n DESC LIMIT 1'),
    env.DB.prepare('SELECT COUNT(DISTINCT day) AS n FROM views'),
    env.DB.prepare("SELECT COUNT(DISTINCT code) AS n FROM countries WHERE code != 'XX' AND code != ''"),
    env.DB.prepare('SELECT SUM(n) AS n FROM search_terms'),
    env.DB.prepare("SELECT SUM(n) AS n, MIN(day) AS d FROM events WHERE kind = 'signup'"),
  ]);
  const one = (i) => everR[i].results[0] || {};
  const everPaths = everR[0].results || [];
  const everTop = everPaths.find((r) => langs[String(r.path || '').split(/[?#]/)[0]]) || null;
  let commentsN = null;
  try {
    const c = await env.DB.prepare('SELECT status, COUNT(*) AS n FROM comments GROUP BY status').all();
    commentsN = { approved: 0, pending: 0, hidden: 0 };
    for (const r of c.results || []) commentsN[r.status] = r.n;
  } catch { /* no comments table yet */ }
  const ever = {
    days: one(2).n || 0, best: one(1).day ? { day: one(1).day, n: one(1).n } : null,
    ...distinct(everPaths), top: everTop, countries: one(3).n || 0, searches: one(4).n || 0, comments: commentsN, signups: one(5).n || 0, signupsSince: one(5).d || null,
  };
  return { since, total, spans, ever };
}
