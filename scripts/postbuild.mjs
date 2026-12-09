// After `astro build`: write the Blogger-compatible feed data, Atom/RSS feeds, sitemaps, robots.txt and ads.txt into dist/.
// The Worker (worker/index.js) serves /feeds/... from these files, so the theme's scripts keep working unchanged.
import fs from 'node:fs';
import path from 'node:path';
import { posts, pages, SITE, BLOG, allLabels, plainText } from '../src/lib/site.js';
import { buildMediaData } from './media-data.mjs';
import { buildAdminIndex } from './admin-index.mjs';
import { seoPages, itemCover, NOINDEX } from './seo-pages.mjs';
import { indexNow } from './indexnow.mjs';
import { seoFixups } from './seo-fixups.mjs';
import { buildSubstackFeed } from './substack-feed.mjs';
import { buildPodcasts } from './substack-podcasts.mjs';

const OUT = 'dist';
const w = (p, s) => { const f = path.join(OUT, p); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); };
const TAG = `tag:blogger.com,1999:blog-${BLOG.id}`;
const AUTHOR = [{ name: { $t: 'Unknown' }, email: { $t: 'noreply@blogger.com' }, gd$image: { rel: 'http://schemas.google.com/g/2005#thumbnail', width: '16', height: '16', src: 'https://img1.blogblog.com/img/b16-rounded.gif' } }];

// ISO with milliseconds in the blog's zone: 2026-11-22T09:59:14.348-05:00
const isoMs = (iso) => {
  const d = new Date(iso);
  const f = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23', timeZoneName: 'longOffset' });
  const o = Object.fromEntries(f.formatToParts(d).map((p) => [p.type, p.value]));
  return `${o.year}-${o.month}-${o.day}T${o.hour}:${o.minute}:${o.second}.${String(d.getUTCMilliseconds()).padStart(3, '0')}${o.timeZoneName.replace('GMT', '') || '+00:00'}`;
};
const thumb = (u) => {
  if (!u) return null;
  let m;
  if ((m = u.match(/^(https:\/\/(?:lh\d\.googleusercontent\.com|img\.kafka\.blog\/googleusercontent\.com)\/d\/[^=?#]+)(?:=([^?#]*))?/))) return m[1] + '=s72' + (m[2] ? '-' + m[2] : '') + '-c';
  if ((m = u.match(/^(https:\/\/(?:blogger\.googleusercontent\.com|img\.kafka\.blog\/blogger\.googleusercontent\.com)\/img\/.+?)\/(s\d+|w\d+-h\d+[^/]*|[^/]*-rw)\/([^/]+)$/))) return `${m[1]}/s72-${/^s\d+$/.test(m[2]) ? 'c' : m[2] + '-c'}/${m[3]}`;
  if ((m = u.match(/^(https:\/\/(?:blogger\.googleusercontent\.com|img\.kafka\.blog\/blogger\.googleusercontent\.com)\/img\/[^=]+?)(=[^/]*)?$/))) return m[1] + '=s72-c';
  /* pictures hosted on the site itself (/media/...) cannot be resized by URL: hand the picture over as it is, so the post still gets a cover */
  if ((m = u.match(/^(?:https:\/\/(?:www\.)?kafka\.blog)?(\/media\/[^?#]+\.(?:webp|jpe?g|png|avif))$/i))) return SITE + m[1];
  return null;
};
const bodyText = (html) => plainText(html.replace(/<\/p>/gi, '')).replace(/\s+/g, ' ').trim().slice(0, 400);
// Each post's search description (the <meta name="description"> the built page carries). Tiles and hover panels read the
// feed summary, which used to be the first 400 characters of the body: the italic standfirst, the "first published in
// Shilapatra" note or the opening anecdote. The summary now starts with the description, then the body.
const DESC = {};
for (const p of posts) {
  try {
    const h = fs.readFileSync(path.join(OUT, new URL(p.href).pathname), 'utf8');
    const m = h.match(/<meta content="([^"]*)" name="description"/) || h.match(/<meta name="description" content="([^"]*)"/);
    if (m) DESC[p.href] = plainText(m[1]).replace(/\s+/g, ' ').trim();
  } catch (e) {}
}
const NOTE = /<p[^>]*>(?:(?!<\/p>)[\s\S])*?(पहिलो पटक[^<]*शिलापत्र|first published[^<]*Shilapatra|शिलापत्रमा प्रकाशित)(?:(?!<\/p>)[\s\S])*?<\/p>/gi;
const summaryOf = (p) => { const d = DESC[p.href] || p.description || ''; const b = bodyText(String(p.body || '').replace(NOTE, '')); return (d ? d + ' ' + (b.startsWith(d) ? b.slice(d.length) : b) : b).trim().slice(0, 400); };
// a short second line for tiles when a post has neither "Title: Subtitle" nor a standfirst: the description's first phrase
const subFrom = (d, title) => {
  d = String(d || '').trim(); if (!d) return '';
  const t0 = String(title || '').replace(/[।.!?\s]+$/, '').slice(0, 10);
  const ok = (x) => x && x.length >= 18 && !(t0 && x.startsWith(t0));
  const clip = (x) => { if (x.length <= 80) return x; const c = x.slice(0, 76); const i = c.lastIndexOf(' '); return c.slice(0, i > 30 ? i : 76).replace(/[,;:—–-]+$/, '') + '…'; };
  const c = d.search(/[:：]\s/); if (c >= 18 && c <= 70 && ok(d.slice(0, c).trim())) return d.slice(0, c).trim();
  const m = d.match(/^(.{18,80}?)[।.!?](\s|$)/); if (m && ok(m[1].trim())) return m[1].trim();
  const k = d.match(/^(.{18,70}?)\s*[,—–]\s/) || d.match(/^(.{18,70}?)-\s/); if (k && ok(k[1].trim())) return k[1].trim();
  const rest = t0 && d.startsWith(t0) ? '' : d; return rest ? clip(rest) : '';
};

const entry = (p, full) => {
  const e = {
    id: { $t: `${TAG}.post-${p.id}` },
    published: { $t: isoMs(p.published) },
    updated: { $t: isoMs(p.updated) },
    category: p.labelNames.map((term) => ({ scheme: 'http://www.blogger.com/atom/ns#', term })),
    title: { type: 'text', $t: p.title },
  };
  if (full) e.content = { type: 'html', $t: p.body }; else e.summary = { type: 'text', $t: summaryOf(p) };
  const n = (p.comments || []).length;
  e.link = [
    { rel: 'replies', type: 'application/atom+xml', href: `${SITE}/feeds/${p.id}/comments/default`, title: 'Post Comments' },
    { rel: 'replies', type: 'text/html', href: `${p.href}#comment-form`, title: `${n} Comments` },
    { rel: 'edit', type: 'application/atom+xml', href: `https://www.blogger.com/feeds/${BLOG.id}/posts/default/${p.id}` },
    { rel: 'self', type: 'application/atom+xml', href: `https://www.blogger.com/feeds/${BLOG.id}/posts/default/${p.id}` },
    { rel: 'alternate', type: 'text/html', href: p.href, title: p.title },
  ];
  e.author = AUTHOR;
  const t = thumb(p.tileImage || p.featuredImage);
  if (t) e.media$thumbnail = { xmlns$media: 'http://search.yahoo.com/mrss/', url: t, height: '72', width: '72' };
  e.thr$total = { $t: String(n) };
  return e;
};

const labels = allLabels();
const feedHead = (kind, n) => ({
  xmlns: 'http://www.w3.org/2005/Atom', xmlns$openSearch: 'http://a9.com/-/spec/opensearchrss/1.0/', xmlns$blogger: 'http://schemas.google.com/blogger/2008',
  xmlns$georss: 'http://www.georss.org/georss', xmlns$gd: 'http://schemas.google.com/g/2005', xmlns$thr: 'http://purl.org/syndication/thread/1.0',
  id: { $t: TAG }, updated: { $t: isoMs(posts[0].updated) },
  category: labels.map((l) => ({ term: l.name })),
  title: { type: 'text', $t: BLOG.title }, subtitle: { type: 'html', $t: '' },
  link: [
    { rel: 'http://schemas.google.com/g/2005#feed', type: 'application/atom+xml', href: `${SITE}/feeds/posts/${kind}` },
    { rel: 'alternate', type: 'text/html', href: `${SITE}/` },
  ],
  author: AUTHOR, generator: { version: '7.00', uri: 'http://www.blogger.com', $t: 'Blogger' },
  openSearch$totalResults: { $t: String(n) }, openSearch$startIndex: { $t: '1' }, openSearch$itemsPerPage: { $t: '25' },
});

// Feeds as NDJSON chunks the Worker can slice without parsing: line 1 = feed head (no entries), then one entry
// per line as "<published ms>\t<entry JSON>". Chunks hold 50 entries: <name>.0.ndjson, <name>.1.ndjson ...
// plus <name>.meta.json {total, chunks}. Paths: feeds/_data/summary, feeds/_data/default/-/<Label> ...
const CH = 50;
const write = (kind, list, label, name) => {
  const base = name || (label ? `feeds/_data/${kind}/-/${encodeURIComponent(label)}` : `feeds/_data/${kind}`);
  const head = feedHead(label ? `${kind}/-/${encodeURIComponent(label)}` : kind, list.length);
  const lines = list.map((p) => `${Date.parse(p.published)}\t${JSON.stringify(entry(p, kind !== 'summary'))}`);
  const chunks = Math.max(1, Math.ceil(lines.length / CH));
  for (let c = 0; c < chunks; c++) w(`${base}.${c}.ndjson`, [JSON.stringify(head), ...lines.slice(c * CH, c * CH + CH)].join('\n'));
  w(`${base}.meta.json`, JSON.stringify({ total: list.length, chunks, per: CH }));
};
for (const kind of ['summary', 'default']) {
  write(kind, posts);
  for (const l of labels) write(kind, posts.filter((p) => p.labelNames.includes(l.name)), l.name);
}
write('default', pages, null, 'feeds/_data/pages');
// comments per post (Blogger: /feeds/<postId>/comments/default)
for (const p of posts) {
  const feed = feedHead('comments', (p.comments || []).length);
  feed.entry = (p.comments || []).map((c) => ({ id: { $t: `${TAG}.post-${c.id}` }, published: { $t: isoMs(c.published) }, updated: { $t: isoMs(c.published) }, title: { type: 'text', $t: plainText(c.body).slice(0, 60) }, content: { type: 'html', $t: c.body }, link: [{ rel: 'alternate', type: 'text/html', href: `${p.href}?showComment=${Date.parse(c.published)}#c${c.id}` }], author: [{ name: { $t: c.author } }] }));
  w(`feeds/_data/comments/${p.id}.json`, JSON.stringify({ version: '1.0', encoding: 'UTF-8', feed }));
}

// ---------- Atom + RSS (readers, follow.it emails) ----------
const x = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const atom = (list, self) => `<?xml version='1.0' encoding='UTF-8'?><feed xmlns='http://www.w3.org/2005/Atom' xmlns:openSearch='http://a9.com/-/spec/opensearchrss/1.0/' xmlns:media='http://search.yahoo.com/mrss/' xmlns:thr='http://purl.org/syndication/thread/1.0'><id>${TAG}</id><updated>${isoMs(posts[0].updated)}</updated>${labels.map((l) => `<category term="${x(l.name)}"/>`).join('')}<title type='text'>${x(BLOG.title)}</title><subtitle type='html'></subtitle><link rel='http://schemas.google.com/g/2005#feed' type='application/atom+xml' href='${SITE}/feeds/posts/default'/><link rel='self' type='application/atom+xml' href='${self}'/><link rel='alternate' type='text/html' href='${SITE}/'/><author><name>बासभ</name></author><generator version='7.00' uri='https://www.kafka.blog'>Kafkaintherun</generator><openSearch:totalResults>${posts.length}</openSearch:totalResults><openSearch:startIndex>1</openSearch:startIndex><openSearch:itemsPerPage>25</openSearch:itemsPerPage>${list.map((p) => `<entry><id>${TAG}.post-${p.id}</id><published>${isoMs(p.published)}</published><updated>${isoMs(p.updated)}</updated>${p.labelNames.map((l) => `<category scheme='http://www.blogger.com/atom/ns#' term='${x(l)}'/>`).join('')}<title type='text'>${x(p.title)}</title><content type='html'>${x(p.body)}</content><link rel='alternate' type='text/html' href='${p.href}' title='${x(p.title)}'/><author><name>बासभ</name></author>${thumb(p.featuredImage) ? `<media:thumbnail url='${x(thumb(p.featuredImage))}' height='72' width='72'/>` : ''}<thr:total>${(p.comments || []).length}</thr:total></entry>`).join('')}</feed>`;
const rss = (list) => `<?xml version='1.0' encoding='UTF-8'?><rss xmlns:atom='http://www.w3.org/2005/Atom' xmlns:media='http://search.yahoo.com/mrss/' version='2.0'><channel><atom:id>${TAG}</atom:id><lastBuildDate>${new Date(posts[0].updated).toUTCString()}</lastBuildDate>${labels.map((l) => `<category>${x(l.name)}</category>`).join('')}<title>${x(BLOG.title)}</title><description></description><link>${SITE}/</link><managingEditor>noreply@blogger.com (बासभ)</managingEditor><generator>Kafkaintherun</generator>${list.map((p) => `<item><guid isPermaLink='false'>${TAG}.post-${p.id}</guid><pubDate>${new Date(p.published).toUTCString()}</pubDate><atom:updated>${isoMs(p.updated)}</atom:updated>${p.labelNames.map((l) => `<category domain='http://www.blogger.com/atom/ns#'>${x(l)}</category>`).join('')}<title>${x(p.title)}</title><description>${x(p.body)}</description><link>${p.href}</link><author>noreply@blogger.com (बासभ)</author>${thumb(p.featuredImage) ? `<media:thumbnail url='${x(thumb(p.featuredImage))}' height='72' width='72'/>` : ''}</item>`).join('')}</channel></rss>`;
w('feeds/_data/atom.xml', atom(posts.slice(0, 25), `${SITE}/feeds/posts/default`));
w('feeds/_data/rss.xml', rss(posts.slice(0, 25)));

// ---------- sitemaps (same shape as Blogger's) ----------
// Real change dates: posts whose `updated` is only the Nov 20-22 2026 migration touch-up keep their publish date.
const lastmod = (p) => { const u = new Date(p.updated), d = new Date(p.published || p.updated); const mig = u >= new Date('2026-11-20T00:00:00Z') && u < new Date('2026-11-23T00:00:00Z') && d < new Date('2026-11-20T00:00:00Z'); return (mig ? d : u).toISOString(); };
// Images in each post (image sitemap extension): every <img> in the body, plus the cover image.
const imgLocs = (p) => { const set = new Set(); for (const m of String(p.body || '').matchAll(/<img\b[^>]*?\ssrc=["']([^"']+)["']/gi)) { const u0 = m[1].replace(/&amp;/g, '&'), u = u0.startsWith('/') && !u0.startsWith('//') ? SITE + u0 : u0; if (/^https?:\/\//.test(u)) set.add(u); } const f = p.featuredImage && p.featuredImage.startsWith('/') ? SITE + p.featuredImage : p.featuredImage; if (f && /^https?:\/\//.test(f)) set.add(f); return [...set].slice(0, 1000); };
const xmlEsc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
w('sitemap.xml', `<?xml version='1.0' encoding='UTF-8'?><urlset xmlns='http://www.sitemaps.org/schemas/sitemap/0.9' xmlns:image='http://www.google.com/schemas/sitemap-image/1.1'>${posts.map((p) => `<url><loc>${p.href}</loc><lastmod>${lastmod(p)}</lastmod>${imgLocs(p).map((u) => `<image:image><image:loc>${xmlEsc(u)}</image:loc></image:image>`).join('')}</url>`).join('')}</urlset>`);
// Pages sitemap: home, section pages and every item page (album, song, book, movie, show) with its cover image.
// Data-only pages (x-feed) stay out.
const pageImg = (p) => { const c = itemCover(p.body); const u = c ? c.src : p.featuredImage; return u && /^https?:\/\//.test(u) ? u : ''; };
const sitePages = pages.filter((p) => !NOINDEX.has(p.path));
w('sitemap-pages.xml', `<?xml version='1.0' encoding='UTF-8'?><urlset xmlns='http://www.sitemaps.org/schemas/sitemap/0.9' xmlns:image='http://www.google.com/schemas/sitemap-image/1.1'><url><loc>${SITE}/</loc><lastmod>${new Date(Math.max(...posts.map((p) => Date.parse(p.updated)))).toISOString()}</lastmod></url>${sitePages.map((p) => `<url><loc>${p.href}</loc><lastmod>${new Date(p.updated).toISOString()}</lastmod>${pageImg(p) ? `<image:image><image:loc>${xmlEsc(pageImg(p))}</image:loc></image:image>` : ''}</url>`).join('')}</urlset>`);
w('robots.txt', `User-agent: Mediapartners-Google\nDisallow: \n\nUser-agent: *\nDisallow: /search\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\nSitemap: ${SITE}/sitemap-pages.xml\nSitemap: https://assets.kafka.blog/video-sitemap.xml\n`);
w('ads.txt', 'google.com, pub-9227280103943233, DIRECT, f08c47fec0942fa0\n');

// ---------- list index for the Worker (search, paging) ----------
/* the standfirst of each post that has one (the italic line under the headline), for the subtitle line on tiles */
{ const subs = {}; for (const p of posts) { const b = String(p.body || ''); const m = b.match(/class="kafka-subtitle"[^>]*>([\s\S]*?)<\//) || b.match(/^\s*<p[^>]*>\s*<em>([\s\S]*?)<\/em>\s*<\/p>/); const t = m ? plainText(m[1]).replace(/\s+/g, ' ').trim().replace(/([^.])\.$/, '$1') : ''; if (t && t.length <= 160) subs[new URL(p.href).pathname] = t; else if (!/^.{5,}?\s*[:：]\s+\S/.test(p.title)) { const f = subFrom(DESC[p.href] || p.description, p.title); if (f && f !== p.title) subs[new URL(p.href).pathname] = f; } } w('post-subs.json', JSON.stringify(subs));
  /* one small index for every post tile sitewide (kafka-tiles.js): title, subtitle, topic, date, picture, short description */
  const SKIPL = /^(Articles|English|Nepali|Published Articles|Featured|lang-|series-|pair-)/i;
  const ti = {}; for (const p of posts) { const pth = new URL(p.href).pathname; const cat = (p.labelNames || []).find((l) => !SKIPL.test(l)) || '';
    const d = String(p.date && p.date.iso8601 || p.published || '').slice(0, 10); const ds = String(DESC[p.href] || p.description || summaryOf(p) || '').replace(/\s+/g, ' ').trim();
    ti[pth] = [p.title, subs[pth] || '', cat, d, String(p.tileImage || p.featuredImage || '').replace(/=[swh]\d[^/]*$/, '=w160-rw'), ds.length > 220 ? ds.slice(0, 220).replace(/\s+\S*$/, '') + '…' : ds]; }
  /* EN/ने pairs: the translation gets a 7th field (1), so lists that should show only the original can leave it out.
     The original is the Nepali one when the English post says it is the author's translation (or the Nepali one says
     where it was first published); otherwise the one published first. */
  { const by = {}; for (const p of posts) for (const l of p.labelNames || []) if (/^pair-/.test(l)) (by[l] = by[l] || []).push(p);
    const isNe = (p) => p.lang === 'ne' || (p.labelNames || []).includes('lang-ne');
    const TR_EN = /own English translation|Translated into English|English translation by the author|Originally published in Nepali|first published in Nepali/i;
    const FIRST_NE = /पहिलो पटक[^।]{0,120}प्रकाशित/;
    for (const [l, g] of Object.entries(by)) { const en = g.filter((p) => !isNe(p)), ne = g.filter(isNe); if (en.length !== 1 || ne.length !== 1) continue;
      const tE = plainText(String(en[0].body || '')), tN = plainText(String(ne[0].body || ''));
      const neFirst = TR_EN.test(tE) || FIRST_NE.test(tN) ? true : Date.parse(ne[0].published) < Date.parse(en[0].published);
      const tr = neFirst ? en[0] : ne[0], og = neFirst ? ne[0] : en[0], pT = new URL(tr.href).pathname, pO = new URL(og.href).pathname;
      if (ti[pT]) { ti[pT][6] = 1; ti[pT][7] = pO; }
      if (ti[pO]) { ti[pO][6] = 0; ti[pO][7] = pT; } /* 8th field: the other-language post */
      console.log(`pairs: ${l} original ${neFirst ? 'ne' : 'en'} (${new URL((neFirst ? ne : en)[0].href).pathname})`); } }
  w('tile-index.json', JSON.stringify(ti)); }
// Shelf tiles (Movies/Books/Songs/Series) show a few facts from each item page on desktop: key facts, genre pills and the first tidbit.
{ const facts = {}; const txt = (h) => plainText(String(h)).replace(/\s+/g, ' ').trim();
  for (const p of pages) { if (!/^\/p\/(movie|book|album|show|song)-/.test(p.path)) continue; const b = String(p.body || ''); const o = {};
    const dl = b.match(/<dl class="kpg-facts">([\s\S]*?)<\/dl>/); if (dl) o.f = [...dl[1].matchAll(/<dt>([\s\S]*?)<\/dt>\s*<dd>([\s\S]*?)<\/dd>/g)].map((m) => [txt(m[1]), txt(m[2])]).filter((x) => x[0] && x[1]);
    const pl = b.match(/<ul class="kpg-pills">([\s\S]*?)<\/ul>/); if (pl) o.t = [...pl[1].matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => txt(m[1])).filter(Boolean).slice(0, 4);
    const bt = b.match(/<ul class="kpg-bits">([\s\S]*?)<\/ul>/); if (bt) o.b = [...bt[1].matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => txt(m[1])).filter(Boolean).slice(0, 3);
    if (o.f || o.t || o.b) facts[p.path] = o; }
  w('shelf-facts.json', JSON.stringify(facts)); }
w('_kidx.json', JSON.stringify(posts.map((p) => ({ i: p.id, u: p.href, t: p.title, d: p.date.iso8601, ds: String(p.date), l: p.labelNames, f: p.tileImage || p.featuredImage, s: p.snippets.short, q: (p.title + ' ' + plainText(p.body).slice(0, 4000) + ' ' + p.labelNames.join(' ')).toLowerCase() }))));

// ---------- page-level fixes written into the built HTML ----------
// 1) Nepali posts and pages say so in the HTML itself (html lang, og:locale), not only after the page script runs,
//    so link previews and crawlers that do not run scripts see ne / ne_NP. A title in Devanagari marks a Nepali page.
// 2) Static pages (About, Books, ...) get WebPage structured data, like posts already have BlogPosting.
const DEV = /[\u0900-\u097F]/;
let nLang = 0, nLd = 0;
for (const p of [...posts, ...pages]) {
  const rel = String(p.path || new URL(p.href).pathname).replace(/^\//, '');
  const f = path.join(OUT, rel);
  if (!fs.existsSync(f)) continue;
  let h = fs.readFileSync(f, 'utf8');
  const o = h;
  if (p.lang === 'ne' || DEV.test(p.title)) {
    h = h.replace('<html lang="en">', '<html lang="ne">')
      .replace('<meta content="en_US" property="og:locale"><meta content="ne_NP" property="og:locale:alternate">', '<meta content="ne_NP" property="og:locale"><meta content="en_US" property="og:locale:alternate">');
    if (h !== o) nLang++;
  }
  if (p.type === 'PAGE' || pages.includes(p)) {
    if (!h.includes('<script type="application/ld+json">')) {
      const ld = { '@context': 'https://schema.org', '@type': 'WebPage', name: p.title, url: p.href, inLanguage: p.lang === 'ne' || DEV.test(p.title) ? 'ne' : 'en', isPartOf: { '@type': 'WebSite', name: BLOG.title, url: SITE + '/' } };
      h = h.replace('</head>', `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script></head>`);
      nLd++;
    }
  }
  if (h !== o) fs.writeFileSync(f, h);
}
console.log(`postbuild: ${nLang} Nepali pages marked lang=ne, ${nLd} pages got WebPage JSON-LD`);
seoPages({ posts, pages, out: OUT, site: SITE, blogTitle: BLOG.title });
seoFixups({ out: OUT, site: SITE });
try { await buildSubstackFeed({ posts, out: OUT, site: SITE, title: 'बासभका गन्थन' }); } catch (e) { console.warn('substack-feed: skipped (' + e.message + ')'); }
try { await buildPodcasts({ posts, out: OUT, site: SITE }); } catch (e) { console.warn('podcasts: skipped (' + e.message + ')'); }

// ---------- audio and video data: video sitemap for every film, JSON-LD written into the pages ----------
const media = await buildMediaData({ posts, out: OUT, site: SITE });
if (media.sitemapWritten) {
  const rf = path.join(OUT, 'robots.txt');
  fs.writeFileSync(rf, fs.readFileSync(rf, 'utf8').replace('Sitemap: https://assets.kafka.blog/video-sitemap.xml', `Sitemap: ${SITE}/video-sitemap.xml`));
}
// One small file with every /p/ page's meta description, so the series tiles' hover panels
// read it in one request instead of downloading each whole page.
{
  const dir = path.join(OUT, 'p'), about = {};
  if (fs.existsSync(dir)) for (const f of fs.readdirSync(dir)) {
    if (!f.endsWith('.html')) continue;
    // only section and series pages: the tiles never link a single book, song, film, show or person page,
    // and leaving those out keeps this file small (it loads on every page)
    if (/^(album|song|book|movie|show|artist|author|director|creator)-/.test(f)) continue;
    const h = fs.readFileSync(path.join(dir, f), 'utf8');
    const m = /<meta[^>]+name=["']description["'][^>]*content=["']([^"']+)/i.exec(h) || /<meta[^>]+content=["']([^"']+)["'][^>]+name=["']description["']/i.exec(h);
    if (m) about['/p/' + f] = m[1];
  }
  w('page-about.json', JSON.stringify(about));
}

// ---------- small JSON copies of the social feeds for the sidebar box (kafka-social.js) ----------
// The X and TikTok data live in <pre> blocks on /p/x-feed.html and /p/tiktok-feed.html (whole 130 KB pages).
// Phones were slow to fetch and parse those, so the box sat on "Loading"; these files are a few KB.
for (const [page, id, out] of [['p/x-feed.html', 'kxfeed', 'social/x.json'], ['p/tiktok-feed.html', 'kttfeed', 'social/tiktok.json']]) {
  try {
    const h = fs.readFileSync(path.join(OUT, page), 'utf8');
    const m = new RegExp('<pre[^>]*' + id + '[^>]*>([\\s\\S]*?)</pre>').exec(h);
    if (!m) throw new Error('no ' + id);
    const txt = m[1].replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&#x27;/g, "'").replace(/&amp;/g, '&');
    w(out, JSON.stringify(JSON.parse(txt)));
  } catch (e) { console.warn('social feed ' + out + ': skipped (' + e.message + ')'); }
}
console.log('postbuild: feeds, sitemaps, robots.txt, ads.txt written');

// ---------- the list the new admin (/admin/next/) reads; signed-in editors only (see worker/index.js) ----------
try { await buildAdminIndex({ out: OUT }); } catch (e) { console.warn('admin-index: skipped (' + e.message + ')'); }

// ---------- tell Bing and other IndexNow engines which pages just changed ----------
await indexNow(OUT);
