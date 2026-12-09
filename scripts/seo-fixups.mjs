// Last search fixes written into the built HTML (called from postbuild.mjs after seoPages).
// 1) Internal links never pass through a redirect: a link to an old address that the Worker 301s (worker/redirects.js)
//    points straight at the new page, and a link to a series label (/search/label/series-sumer) points at the series
//    page the theme's script would send the reader to anyway (window.KAFKA_SERIES_PAGES). robots.txt keeps search
//    engines out of /search, so without this the site-wide series links lead crawlers nowhere.
// 2) Posts: the BlogPosting description in the structured data is the page's own meta description (the hand-written
//    search description), not the first lines of the body.
// 3) About page: ProfilePage structured data whose main entity is the author (same @id as on the home page), so search
//    engines tie the posts' author to one person with one set of profiles.
// 4) 404 page: noindex, and no canonical pointing at the home page.
import fs from 'node:fs';
import path from 'node:path';
import { lookup } from '../worker/redirects.js';

const unattr = (s) => String(s).replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&#x27;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const attr = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const ldJson = (o) => JSON.stringify(o).replace(/</g, '\\u003c');

function seriesPages() {
  try {
    const t = fs.readFileSync(new URL('../src/layouts/Theme.astro', import.meta.url), 'utf8');
    const m = t.match(/window\.KAFKA_SERIES_PAGES=(\{[^}]*\})/);
    return m ? JSON.parse(m[1]) : {};
  } catch { return {}; }
}

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { if (!/^(admin|_admin)$/.test(e.name)) walk(p, out); }
    else if (e.name.endsWith('.html')) out.push(p);
  }
  return out;
}

export function seoFixups({ out, site }) {
  const n = { links: 0, series: 0, files: 0, desc: 0, about: 0, e404: 0 };
  const SERIES = seriesPages();
  const cache = new Map();
  const target = (href) => {
    if (cache.has(href)) return cache.get(href);
    let res = null;
    const m = href.match(/^(?:https:\/\/(?:www\.)?kafka\.blog)?(\/[^?#"]*)([?#][^"]*)?$/);
    if (m && !m[1].startsWith('//')) {
      const [, p, rest = ''] = m;
      const s = p.match(/^\/search\/label\/(series-[\w-]+)$/);
      if (s && SERIES[s[1]]) res = { u: site + SERIES[s[1]], series: true };
      else if (p !== '/' && !p.startsWith('/search') && !p.startsWith('/feeds')) {
        const to = lookup(p);
        // only a moved page: keep the query or fragment of the old link only when the new address has none
        if (to && to !== p) res = { u: (to.startsWith('/') ? site + to : to) + (to.includes('?') || to.includes('#') ? '' : rest) };
      }
    }
    cache.set(href, res);
    return res;
  };

  for (const f of walk(out)) {
    let h = fs.readFileSync(f, 'utf8');
    const o = h;
    const rel = '/' + path.relative(out, f).split(path.sep).join('/');

    // 1) links
    h = h.replace(/(<a\b[^>]*?\shref=")([^"]+)(")/g, (all, a, href, b) => {
      const t = target(unattr(href));
      if (!t) return all;
      if (t.series) n.series++; else n.links++;
      return a + attr(t.u) + b;
    });

    // 2) BlogPosting description = meta description (the theme writes the BlogPosting script in the body)
    {
      const desc = (h.slice(0, Math.max(0, h.indexOf('</head>'))).match(/<meta content="([^"]*)" name="description">/) || [])[1];
      if (desc && /^\/\d{4}\/\d{2}\/[^/]+\.html$/.test(rel)) {
        h = h.replace(/<script type="application\/ld\+json">(\{"@context":\s*"https:\/\/schema\.org",\s*"@type":\s*"BlogPosting"[\s\S]*?)<\/script>/, (all, json) => {
          let j; try { j = JSON.parse(json); } catch { return all; }
          const d = unattr(desc);
          if (!d || j.description === d) return all;
          j.description = d; n.desc++;
          return `<script type="application/ld+json">${ldJson(j)}</script>`;
        });
      }
    }

    const headEnd = h.indexOf('</head>');
    if (headEnd > 0) {
      let head = h.slice(0, headEnd);
      const body = h.slice(headEnd);
      const desc = (head.match(/<meta content="([^"]*)" name="description">/) || [])[1];

      // 3) About: ProfilePage + Person
      if (rel === '/p/about.html' && !head.includes('"ProfilePage"')) {
        let person = null;
        try {
          const home = fs.readFileSync(path.join(out, 'index.html'), 'utf8');
          for (const m of home.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
            const j = JSON.parse(m[1]);
            const g = Array.isArray(j['@graph']) ? j['@graph'] : [j];
            person = g.find((x) => x['@type'] === 'Person' && x['@id'] === site + '/#author') || person;
          }
        } catch { /* home page missing or unreadable: leave About as it is */ }
        if (person) {
          const title = unattr((head.match(/<title>([^<]*)<\/title>/) || [])[1] || 'About');
          const page = {
            '@context': 'https://schema.org', '@type': 'ProfilePage', '@id': site + '/p/about.html', url: site + '/p/about.html',
            name: title, description: desc ? unattr(desc) : undefined, inLanguage: 'en',
            isPartOf: { '@type': 'WebSite', '@id': site + '/#site', name: 'Kafkaintherun', url: site + '/' },
            mainEntity: person,
          };
          const re = /<script type="application\/ld\+json">\{"@context":"https:\/\/schema\.org","@type":"WebPage"[\s\S]*?<\/script>/;
          const tag = `<script type="application/ld+json">${ldJson(JSON.parse(JSON.stringify(page)))}</script>`;
          head = re.test(head) ? head.replace(re, tag) : head + tag;
          n.about++;
        }
      }

      // 4) 404
      if (rel === '/404.html') {
        head = head.replace(/<link href="[^"]*" rel="canonical">/, '');
        if (!head.includes('name="robots"')) head += '<meta content="noindex" name="robots">';
        n.e404++;
      }
      h = head + body;
    }
    if (h !== o) { fs.writeFileSync(f, h); n.files++; }
  }
  console.log(`seo-fixups: ${n.links} links to moved pages and ${n.series} series-label links pointed at their pages (${n.files} files), BlogPosting description from meta on ${n.desc}, About ProfilePage ${n.about}, 404 noindex ${n.e404}`);
  return n;
}
