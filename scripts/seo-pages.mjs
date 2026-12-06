// Search and share tags written into the built HTML after `astro build` (called from postbuild.mjs).
// 1) Every page: twitter:description (copied from the meta description) and og:image:alt / twitter:image:alt.
// 2) Item pages (/p/album-, song-, book-, movie-, show-): the cover image goes into the structured data and gets a
//    WebPage node that ties the page to the item; the cover <img> loads first (it is the largest thing above the fold
//    on a phone), with a size so the box is reserved before it arrives.
// 3) Data-only pages (x-feed) are kept out of search with noindex.
import fs from 'node:fs';
import path from 'node:path';

export const ITEM_RE = /^\/p\/(album|song|book|movie|show|artist|author|director|creator)-/;
export const NOINDEX = new Set(['/p/x-feed.html', '/p/tiktok-feed.html']);
const AUTHOR = { '@type': 'Person', name: 'बासभ', alternateName: 'Basava', url: 'https://www.kafka.blog/p/about.html' };

// People and band pages: the matching Wikipedia and Wikidata entries, checked by hand (src/data/people-sameas.json, keyed by page name).
// Search engines use these to know exactly which person or band a page is about.
let SAME_AS = {};
try { SAME_AS = JSON.parse(fs.readFileSync(new URL('../src/data/people-sameas.json', import.meta.url), 'utf8')); } catch {}

const attr = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const unattr = (s) => String(s).replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const metaContent = (h, re) => { const m = h.match(re); return m ? unattr(m[1]) : ''; };

/** The cover <img> at the top of an item page, or null. */
export const itemCover = (html) => {
  const m = String(html || '').match(/<header class="kpg-top"><img\b([^>]*)>/);
  if (!m) return null;
  const src = (m[1].match(/\ssrc="([^"]+)"/) || [])[1];
  const alt = (m[1].match(/\salt="([^"]*)"/) || [])[1] || '';
  return src && /^https?:\/\//.test(src) ? { src: unattr(src), alt: unattr(alt) } : null;
};

export function seoPages({ posts, pages, out, site, blogTitle }) {
  const n = { tw: 0, alt: 0, ld: 0, cover: 0, noindex: 0 };
  for (const p of [...posts, ...pages, { path: '/index.html', home: true }]) {
    const rel = String(p.path).replace(/^\//, '');
    const f = path.join(out, rel);
    if (!fs.existsSync(f)) continue;
    let h = fs.readFileSync(f, 'utf8');
    const o = h;
    const headEnd = h.indexOf('</head>');
    const head = h.slice(0, headEnd);
    const desc = metaContent(head, /<meta content="([^"]*)" name="description">/);
    const ogTitle = metaContent(head, /<meta content="([^"]*)" property="og:title">/);
    const isItem = ITEM_RE.test(p.path);
    const cover = isItem ? itemCover(p.body) : null;
    let add = '';

    if (desc && !head.includes('name="twitter:description"')) { add += `<meta content="${attr(desc)}" name="twitter:description">`; n.tw++; }
    if (head.includes('property="og:image"') && !head.includes('og:image:alt')) {
      // the page's own picture is described by its title; the shared site picture by the site name
      const own = cover || (p.featuredImage && head.includes(`<meta content="${attr(p.featuredImage)}" property="og:image">`));
      const alt = (cover && cover.alt) || (own && ogTitle.replace(/\s*\|\s*Kafkaintherun$/, '')) || 'Kafkaintherun';
      add += `<meta content="${attr(alt)}" property="og:image:alt"><meta content="${attr(alt)}" name="twitter:image:alt">`;
      // Apple Music covers come at a fixed 600x600
      const og = metaContent(head, /<meta content="([^"]*)" property="og:image">/);
      if (/mzstatic\.com\/.*\/600x600bb\.jpg$/.test(og)) add += '<meta content="600" property="og:image:width"><meta content="600" property="og:image:height">';
      n.alt++;
    }
    // Section and item pages: the header band picture is the largest thing painted on a phone (LCP). The inline
    // script in the theme picks it and preloads it, but only once that script runs; list it in the HTML so the
    // browser starts on it straight away. Same URL and size rule as the script (1000px wide up to 700px, else 1400).
    if (/^\/p\/[a-z0-9-]+\.html$/.test(p.path) && !NOINDEX.has(p.path)) {
      const ids = Object.fromEntries([...(head.match(/var IDS=\{([^}]*)\}/) || ['', ''])[1].matchAll(/"?([\w-]+)"?:"([\w-]+)"/g)].map((m) => [m[1], m[2]]));
      const pg = p.path.slice(3, -5);
      const PG = { history: 'history', 'roman-britannia': 'history', sumer: 'history', science: 'science', 'biology-and-cancer': 'science', organisms: 'science', literature: 'poetry', 'nepali-kavita': 'poetry', 'poems-in-english': 'poetry', letters: 'letters', stories: 'stories', photos: 'photos', 'watch-and-listen': 'series', about: 'home', books: 'books', movies: 'movies', series: 'series', songs: 'songs' };
      const it = pg.match(/^(song|album|book|movie|show|artist|author|director|creator)-/);
      const key = PG[pg] || (it ? { song: 'songs', album: 'songs', artist: 'songs', author: 'books', director: 'movies', creator: 'series', book: 'books', movie: 'movies', show: 'series' }[it[1]] : null);
      if (key && ids[key]) {
        const u = (w) => `https://img.kafka.blog/googleusercontent.com/d/${ids[key]}=w${w}-rw`;
        add += `<link as="image" fetchpriority="high" href="${u(1000)}" media="(max-width: 700px)" rel="preload"><link as="image" href="${u(1400)}" media="(min-width: 701px)" rel="preload">`;
        n.hero = (n.hero || 0) + 1;
      }
    }
    if (NOINDEX.has(p.path) && !head.includes('name="robots"')) { add += '<meta content="noindex, follow" name="robots">'; n.noindex++; }

    if (isItem) {
      // cover first: preload it, drop lazy loading, reserve its box (CSS shows it at 104-168px square)
      if (cover) {
        // Apple Music covers: ask for 336px (the box is at most 168px, so 2x) instead of the 600px original
        const small = cover.src.replace(/\/600x600bb\.jpg$/, '/336x336bb.jpg');
        add += `<link as="image" fetchpriority="high" href="${attr(small)}" referrerpolicy="no-referrer" rel="preload">`;
        h = h.replace(/(<header class="kpg-top"><img\b[^>]*?) loading="lazy"/, '$1 width="168" height="168" fetchpriority="high" decoding="async"');
        if (small !== cover.src) h = h.replace(`<header class="kpg-top"><img src="${attr(cover.src)}"`, `<header class="kpg-top"><img src="${attr(small)}"`);
        n.cover++;
      }
      // structured data: image on the item, plus a WebPage node that points at it
      h = h.replace(/<script type="application\/ld\+json">(\{"@context": "https:\/\/schema\.org", "@graph": [\s\S]*?)<\/script>/, (all, json) => {
        let j;
        try { j = JSON.parse(json); } catch { return all; }
        const g = j['@graph'] || [];
        const item = g[0];
        if (!item || g.some((x) => x['@type'] === 'WebPage')) return all;
        const url = item.url || p.href;
        if (!item['@id']) item['@id'] = url + '#item';
        // an artist page shows one of their covers, which is a picture of the record, not of the artist
        if (cover && !item.image && !/^\/p\/(artist|author|director|creator)-/.test(p.path)) item.image = cover.src;
        if (!item.mainEntityOfPage) item.mainEntityOfPage = url;
        const same = SAME_AS[p.path.replace(/^\/p\//, '').replace(/\.html$/, '')];
        if (same && same.length && !item.sameAs) item.sameAs = same;
        const crumbs = g.find((x) => x['@type'] === 'BreadcrumbList');
        if (crumbs && !crumbs['@id']) crumbs['@id'] = url + '#breadcrumb';
        const page = {
          '@type': 'WebPage', '@id': url, url, name: ogTitle || p.title, description: desc || undefined,
          inLanguage: /[\u0900-\u097F]/.test(p.title) ? 'ne' : 'en',
          isPartOf: { '@type': 'WebSite', '@id': site + '/#website', name: 'Kafkaintherun', url: site + '/' },
          about: { '@id': item['@id'] }, mainEntity: { '@id': item['@id'] },
          primaryImageOfPage: cover ? { '@type': 'ImageObject', url: cover.src } : undefined,
          breadcrumb: crumbs ? { '@id': crumbs['@id'] } : undefined,
          author: AUTHOR, datePublished: p.published, dateModified: p.updated,
        };
        g.splice(1, 0, JSON.parse(JSON.stringify(page)));
        n.ld++;
        return `<script type="application/ld+json">${JSON.stringify(j).replace(/</g, '\\u003c')}</script>`;
      });
    }
    // preloads go right after <meta charset> so they start before the stylesheets and scripts; the rest before </head>
    const pre = (add.match(/<link as="image"[^>]*>/g) || []).join('');
    add = add.replace(/<link as="image"[^>]*>/g, '');
    if (pre && h.includes('<meta charset="UTF-8">')) h = h.replace('<meta charset="UTF-8">', '<meta charset="UTF-8">' + pre);
    else add = pre + add;
    if (add) h = h.slice(0, h.indexOf('</head>')) + add + h.slice(h.indexOf('</head>'));
    if (h !== o) fs.writeFileSync(f, h);
  }
  console.log(`seo-pages: twitter:description on ${n.tw}, image alt on ${n.alt}, item WebPage+image JSON-LD on ${n.ld}, cover first on ${n.cover}, noindex on ${n.noindex}, header picture preload on ${n.hero || 0}`);
  return n;
}
