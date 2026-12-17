// Search and share tags written into the built HTML after `astro build` (called from postbuild.mjs).
// 1) Every page: twitter:description (copied from the meta description) and og:image:alt / twitter:image:alt.
// 2) Item pages (/p/album-, song-, book-, movie-, show-): the cover image goes into the structured data and gets a
//    WebPage node that ties the page to the item; the cover <img> loads first (it is the largest thing above the fold
//    on a phone), with a size so the box is reserved before it arrives.
// 3) Data-only pages (x-feed) are kept out of search with noindex.
// 4) Posts: article:published_time / modified_time / author / section / tag (Facebook, LinkedIn, Slack and others read
//    these for the date and topic of a shared link); a keywords tag from the post's labels when it has none of its own;
//    hreflang links for a translation pair that carries the same pair-* label when the theme does not list the pair.
// 5) Long titles drop the " | Kafkaintherun" ending, so the part that says what the page is about is not cut off in
//    search results (about 60 characters fit). The home page's share title matches its real title.
import fs from 'node:fs';
import path from 'node:path';
import { bakeHead, allHeads, HEADS_FILE } from './post-heads.mjs';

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

// labels that run the site (pinning, language, translation pairs, series) and are not topics
export const INTERNAL_LABEL = /^(pinned|top|lang-|pair-|series-)/;
const SECTIONS = ['History', 'Science', 'Poetry', 'Stories', 'Letters', 'Music', 'Musings', 'Articles'];
const BRAND = / \| Kafkaintherun$/;
// How kafka-core.js picks a post's header picture (mainCat + CAT_ART, kafka-core.js?v=257). Keep in step with it.
const ART_HIDE = ['pinned', 'top', 'lang-ne', 'lang-en', 'series-sumer', 'series-britannia', 'series-biology', 'series-organisms', 'series-evolution', 'series-dna', 'series-history', 'series-katha', 'series-kavita', 'series-poems'];
const ART_PRIORITY = ['Science', 'History', 'Nepali Poetry', 'English Poetry', 'Poetry', 'Letters', 'Stories', 'Monologues', 'Photography', 'Musings', 'Ramblings', 'Nepali literature', 'Published Articles', 'Articles', 'Nepali', 'English'];
const CAT_ART = { nepali: 'nepali', 'nepali literature': 'nepali', english: 'english', articles: 'english', 'published articles': 'english', poetry: 'poetry', 'nepali poetry': 'poetry', 'english poetry': 'poetry', science: 'science', history: 'history', letters: 'letters', stories: 'stories', monologues: 'stories', musings: 'letters', ramblings: 'stories', photography: 'photos', photos: 'photos', academia: 'academia', books: 'books', movies: 'movies', series: 'series', songs: 'songs' };
const postArtKey = (labels) => {
  const c = labels.filter((l) => !ART_HIDE.includes(l) && !/^(pinned|top)$/.test(l) && !/^(lang|series|pair)-/.test(l));
  c.sort((a, b) => ((ART_PRIORITY.indexOf(a) + 99) % 99) - ((ART_PRIORITY.indexOf(b) + 99) % 99));
  return CAT_ART[String(c[0] || '').toLowerCase()] || 'home';
};

export function seoPages({ posts, pages, out, site, blogTitle }) {
  const n = { tw: 0, alt: 0, ld: 0, cover: 0, noindex: 0, art: 0, kw: 0, hl: 0, title: 0 };
  // translation pairs: exactly one Nepali and one English post under the same pair-* label
  const pairOf = {};
  { const by = {};
    for (const p of posts) for (const l of p.labelNames || []) if (/^pair-/.test(l)) (by[l] = by[l] || []).push(p);
    for (const g of Object.values(by)) {
      const isNe = (p) => p.lang === 'ne' || (p.labelNames || []).includes('lang-ne');
      const en = g.filter((p) => !isNe(p)), ne = g.filter(isNe);
      if (g.length === 2 && en.length === 1 && ne.length === 1) { pairOf[en[0].path] = { en: en[0].href, ne: ne[0].href }; pairOf[ne[0].path] = pairOf[en[0].path]; }
    } }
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
    const isPost = /^\/\d{4}\/\d{2}\//.test(p.path);
    if (isPost) {
      const topics = (p.labelNames || []).filter((l) => !INTERNAL_LABEL.test(l));
      if (!head.includes('property="article:published_time"')) {
        const section = SECTIONS.find((x) => topics.includes(x)) || topics[0];
        const tags = (p.keywords ? String(p.keywords).split(/\s*,\s*/) : topics).filter(Boolean).slice(0, 12);
        add += `<meta content="${attr(p.published)}" property="article:published_time"><meta content="${attr(p.updated || p.published)}" property="article:modified_time"><meta content="${site}/p/about.html" property="article:author">`
          + (section ? `<meta content="${attr(section)}" property="article:section">` : '')
          + tags.map((t) => `<meta content="${attr(t)}" property="article:tag">`).join('');
        n.art++;
      }
      if (!head.includes('name="keywords"') && topics.length) { add += `<meta name="keywords" content="${attr(topics.join(', '))}">`; n.kw++; }
      h = bakeHead(p.path, h, n); // before anything below changes the start of the text (its fingerprint)
      // Post header picture: PageSpeed's LCP on phones is the post header, painted from --kcat-art, which kafka-ui.js only
      // sets after the deferred scripts run (2026-12-12: 5.9s LCP, about 0.8s spent waiting before the picture was even
      // asked for). The theme's inline script already sets --hero-art and preloads it early, but only for slugs in its
      // own list, and that list's key can differ from the one kafka-core.js settles on, so some posts fetched two pictures.
      // Give that script the key kafka-core.js will choose (same labels, same rule) and let it set --kcat-art too.
      {
        const labs = [...((h.match(/<div class="post-labels"[^>]*>([\s\S]*?)<\/div>/) || ['', ''])[1]).matchAll(/data-label="([^"]*)"/g)].map((m) => unattr(m[1]));
        const key = postArtKey(labs);
        const pick = 'if(!key||!IDS[key])return;', set = 'document.documentElement.style.setProperty("--hero-art","url("+url+")");';
        const i = h.indexOf(pick), j = h.indexOf(set);
        if (i > -1 && j > i && i < h.indexOf('</head>') && h.indexOf(pick, i + 1) < 0 && h.indexOf(set, j + 1) < 0) {
          h = h.slice(0, i) + `key=${JSON.stringify(key)};` + h.slice(i, j) + set + 'document.documentElement.style.setProperty("--kcat-art","url(\\""+url+"\\")");' + h.slice(j + set.length);
          n.postArt = (n.postArt || 0) + 1;
        }
      }
      // Poems show their picture only as the side photo beside the poem (about 170-370px wide, checked on all 61 poems at
      // phone, landscape, tablet and desktop widths), never full width, so ask for that size (2026-12-09, PageSpeed
      // "Improve image delivery": the 1200px picture was fetched for a 326px box). The preload below copies these sizes.
      if ((p.labelNames || []).includes('Poetry')) {
        const before = h;
        h = h.replace(/ sizes="\(max-width: 760px\) 100vw, 760px"/g, ' sizes="(max-width: 700px) 45vw, 370px"');
        // and a 400px step, which is what most phones need for a ~185px photo
        h = h.replace(/ srcset="(https:\/\/img\.kafka\.blog\/[^"=\s]+)=w600-(r[a-z0-9-]+) 600w, /g, (all, b, f) => ` srcset="${b}=w400-${f} 400w, ${b}=w600-${f} 600w, `);
        if (h !== before) n.poemSz = (n.poemSz || 0) + 1;
      }
      // The cover preload in the theme names the full-size original (=w1600: often a multi-MB PNG) while the page shows
      // the resized copy from its srcset, so the reader downloaded the cover twice. Preload exactly what the <img> uses.
      h = h.replace(/<link as="image" href="(https:\/\/img\.kafka\.blog\/googleusercontent\.com\/d\/[^"=]+)=w\d+" fetchpriority="high" rel="preload">/g, (all, base) => {
        const img = h.match(new RegExp(`<img\\b[^>]*\\ssrc="(${base.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}=[^"]+)"[^>]*>`));
        if (!img) return all;
        const ss = (img[0].match(/\ssrcset="([^"]+)"/) || [])[1], sz = (img[0].match(/\ssizes="([^"]+)"/) || [])[1];
        n.pre = (n.pre || 0) + 1;
        return `<link as="image" href="${img[1]}"${ss ? ` imagesrcset="${ss}"` : ''}${sz ? ` imagesizes="${sz}"` : ''} fetchpriority="high" rel="preload">`;
      });
      // Share pictures: a 1200px JPEG (quality 85) instead of the original, which can be a 4 MB PNG that some apps refuse.
      h = h.replace(/(<meta content="https:\/\/img\.kafka\.blog\/googleusercontent\.com\/d\/[^"=]+)=w\d+(" (?:property="og:image"|name="twitter:image")>)/g, (all, a, b) => { n.og = (n.og || 0) + 1; return `${a}=w1200-rj-l85${b}`; });
      const pair = pairOf[p.path];
      if (pair && !/<link[^>]*hreflang=/.test(head)) {
        add += `<link href="${attr(pair.en)}" hreflang="en" rel="alternate"><link href="${attr(pair.ne)}" hreflang="ne" rel="alternate"><link href="${attr(pair.en)}" hreflang="x-default" rel="alternate">`;
        n.hl++;
      }
    }
    h = h.replace(/<title>([^<]*)<\/title>/, (all, t) => {
      if (!BRAND.test(t) || unattr(t).length <= 60) return all;
      n.title++;
      return `<title>${t.replace(BRAND, '')}</title>`;
    });
    if (p.home) {
      const t = (head.match(/<title>([^<]*)<\/title>/) || [])[1];
      if (t) h = h.replace(/<meta content="[^"]*" property="og:title">/, `<meta content="${attr(unattr(t))}" property="og:title">`).replace(/<meta content="[^"]*" name="twitter:title">/, `<meta content="${attr(unattr(t))}" name="twitter:title">`);
    }
    if ((NOINDEX.has(p.path) || p.noindex) && !head.includes('name="robots"')) { add += '<meta content="noindex, follow" name="robots">'; n.noindex++; }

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
  console.log(`seo-pages: twitter:description on ${n.tw}, image alt on ${n.alt}, item WebPage+image JSON-LD on ${n.ld}, cover first on ${n.cover}, noindex on ${n.noindex}, header picture preload on ${n.hero || 0}, post header picture early on ${n.postArt || 0}, article tags on ${n.art}, keywords from labels on ${n.kw}, hreflang from pair labels on ${n.hl}, long titles trimmed ${n.title}, cover preload matched on ${n.pre || 0}, share pictures as JPEG on ${n.og || 0}, poem photos sized on ${n.poemSz || 0}, finished titles on ${n.headBaked || 0} (${n.headStale || 0} out of date)`);
  // REKEY=1 npm run build: store fresh fingerprints (only after checking the titles in the file are still right)
  if (process.env.REKEY) fs.writeFileSync(HEADS_FILE, JSON.stringify(allHeads()).replace(/\},"/g, '},\n"'));
  return n;
}
