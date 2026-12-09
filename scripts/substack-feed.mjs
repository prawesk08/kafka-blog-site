// A one-off RSS feed for Substack's importer (Settings > Import posts): every published post at least a week old, in
// full, as a normal article: a one-line Listen link (both narrations) at the top, "first published on kafka.blog" and a
// link back at the end, the original date. Blog-only furniture is left out (the "In short" box, references, FAQ,
// read-also and read-next lists, more poems, the shelf box). dist/substack-map.json lists each post's Substack section
// and cover picture, for sorting the imported posts into sections afterwards. Written to dist/substack-import.xml; public/_headers keeps it out of search engines and nothing
// links to it. The site's design (inline styles, hidden excerpts, Blogger's picture tables, the audio player) is
// turned into plain HTML that Substack's editor understands.
import fs from 'node:fs';
import { sectionOf } from './substack-podcasts.mjs';
import path from 'node:path';

// Posts to leave out of the feed (for example ones already on Substack). Empty: in December 2026 the 14 older Substack
// copies were deleted and every post is imported fresh from here.
const ON_SUBSTACK = new Set([]);

const AUDIO = 'https://audio.kafka.blog/';
const NE_DIGITS = (n) => String(n).replace(/\d/g, (d) => '०१२३४५६७८९'[d]);

// The narrations (audio.kafka.blog/manifest.json, the same list the site's Listen button reads): a line with both voices.
async function audioManifest() {
  try {
    const r = await fetch(AUDIO + 'manifest.json', { signal: AbortSignal.timeout(20000) });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return await r.json();
  } catch (e) { console.warn('substack-feed: no narrations (' + e.message + ')'); return {}; }
}
function listenLine(a, ne) {
  if (!a || !(a.f || a.m)) return '';
  const min = Math.max(1, Math.round((a.sf || a.sm || 0) / 60));
  const v = [];
  if (a.f) v.push(`<a href="${AUDIO + a.f}">${ne ? 'महिला स्वर' : 'female voice'}</a>`);
  if (a.m) v.push(`<a href="${AUDIO + a.m}">${ne ? 'पुरुष स्वर' : 'male voice'}</a>`);
  return ne ? `<p>सुन्नुहोस् (${NE_DIGITS(min)} मिनेट): ${v.join(' · ')}</p>` : `<p>Listen (${min} min): ${v.join(' · ')}</p>`;
}

// The picture to use as a post's cover on Substack: the first real photo or illustration. Skipped: newspaper and column
// graphics (Shilapatra, Onlinekhabar, Ukalo headers with the author's photo and headline), and, in posts that ran in a
// newspaper, the opening cover, which is the outlet's graphic. SVG diagrams are skipped too.
const OUTLET = /shilapatra|शिलापत्र|onlinekhabar|अनलाइन\s*खबर|ukalo|उकालो|setopati|सेतोपाटी|kantipur|कान्तिपुर|column|स्तम्भ|header|हेडर|^\s*title\s*:|logo/i;
export function coverOf(p, site) {
  const body = String(p.body || '');
  const published = (p.labelNames || []).includes('Published Articles');
  let i = 0;
  for (const m of body.matchAll(/<img\b[^>]*>/gi)) {
    const tag = m[0];
    let src = ((tag.match(/\ssrc=["']([^"']+)["']/i) || [])[1] || '').replace(/&amp;/g, '&');
    const alt = (tag.match(/\salt=["']([^"']*)["']/i) || [])[1] || '';
    const isCover = /kafka-cover/.test(body.slice(Math.max(0, m.index - 80), m.index));
    const first = i++ === 0;
    if (OUTLET.test(alt) || (published && (isCover || first))) continue;
    if (src.startsWith('/') && !src.startsWith('//')) src = site + src;
    const g = src.match(/googleusercontent\.com\/d\/([^=?#/]+)/);
    if (g) return `https://img.kafka.blog/googleusercontent.com/d/${g[1]}=w1600`;
    if (/^https:\/\/(img\.kafka\.blog\/)?blogger\.googleusercontent\.com\//.test(src)) return src;
    if (/^https:\/\/www\.kafka\.blog\/media\/[^?#]+\.(jpe?g|png|webp)$/i.test(src)) return src;
  }
  return '';
}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const cdata = (s) => '<![CDATA[' + String(s).replace(/]]>/g, ']]]]><![CDATA[>') + ']]>';

export function cleanBody(html, site, parseHTML) {
  const { document } = parseHTML(`<!doctype html><html><body><div id="r">${html}</div></body></html>`);
  const root = document.getElementById('r');
  const abs = (u) => (u && u.startsWith('/') && !u.startsWith('//') ? site + u : u);

  // things that only make sense on the site
  root.querySelectorAll('script, style, noscript, .kafka-excerpt, .kx-shelf').forEach((e) => e.remove());
  root.querySelectorAll('[style]').forEach((e) => { if (/display\s*:\s*none/i.test(e.getAttribute('style'))) e.remove(); });

  // blog-only furniture: related-post lists, the shelf box, more poems
  root.querySelectorAll('.kafka-readalso, .kafka-more-poems, .kx-shelf').forEach((e) => e.remove());
  // the "In short" summary box (a styled div whose first line is a bold "In short" / "छोटकरीमा")
  const SUMMARY = /^(in short|छोटकरीमा|संक्षेपमा|tl;?dr)\s*:?$/i;
  root.querySelectorAll('strong, b').forEach((b) => {
    if (!b.isConnected || !SUMMARY.test(b.textContent.trim())) return;
    const box = b.closest('div');
    if (box && box !== root && (/background/i.test(box.getAttribute('style') || '') || box.textContent.length < 6000)) { box.remove(); return; }
    const p = b.closest('p') || b;
    const next = p.nextElementSibling;
    if (next && /^(UL|OL)$/.test(next.tagName)) next.remove();
    p.remove();
  });
  // whole sections that end the post on the blog: references, FAQ, read next (heading and everything up to the next
  // heading of the same or higher level)
  const DROP = /^(references|sources|notes and references|further reading|frequently asked questions|faq|read next|read also|सन्दर्भ सामग्री|सन्दर्भ|स्रोत|धेरैले सोध्ने प्रश्न|यो पनि पढ्नुहोस्|थप पढ्नुहोस्)\s*:?$/i;
  const DROP_ANY = /frequently asked questions|धेरैले सोध्ने प्रश्न/i;
  root.querySelectorAll('h2, h3, h4').forEach((h) => {
    if (!h.isConnected || !(DROP.test(h.textContent.trim()) || DROP_ANY.test(h.textContent))) return;
    const lvl = +h.tagName[1];
    let n = h.nextElementSibling;
    while (n && !(/^H[1-6]$/.test(n.tagName) && +n.tagName[1] <= lvl)) { const nx = n.nextElementSibling; n.remove(); n = nx; }
    h.remove();
  });

  // Blogger picture tables -> figure with caption
  root.querySelectorAll('table.tr-caption-container').forEach((t) => {
    const img = t.querySelector('img');
    if (!img) { t.remove(); return; }
    const fig = document.createElement('figure');
    const im = document.createElement('img');
    im.setAttribute('src', abs(img.getAttribute('src')));
    if (img.getAttribute('alt')) im.setAttribute('alt', img.getAttribute('alt'));
    fig.appendChild(im);
    const cap = t.querySelector('.tr-caption');
    if (cap && cap.textContent.trim()) {
      const fc = document.createElement('figcaption');
      fc.innerHTML = cap.innerHTML;
      fig.appendChild(fc);
    }
    t.replaceWith(fig);
  });

  // audio player -> a plain "Listen" link
  root.querySelectorAll('audio').forEach((a) => {
    const src = a.getAttribute('src') || (a.querySelector('source') || { getAttribute: () => '' }).getAttribute('src');
    const p = document.createElement('p');
    if (src) { const l = document.createElement('a'); l.setAttribute('href', abs(src)); l.textContent = 'Listen'; p.appendChild(l); }
    a.replaceWith(p);
  });

  // plain attributes only, absolute addresses
  root.querySelectorAll('*').forEach((e) => {
    for (const { name } of [...e.attributes]) {
      if (!['href', 'src', 'alt', 'title', 'colspan', 'rowspan'].includes(name)) e.removeAttribute(name);
    }
    if (e.hasAttribute('href')) e.setAttribute('href', abs(e.getAttribute('href')));
    if (e.hasAttribute('src')) e.setAttribute('src', abs(e.getAttribute('src')));
  });

  // unwrap the site's layout boxes (div, span) so only text structure is left
  let changed = true;
  while (changed) {
    changed = false;
    root.querySelectorAll('div, span').forEach((e) => { e.replaceWith(...e.childNodes); changed = true; });
  }
  let out = root.innerHTML.replace(/<!--[\s\S]*?-->/g, '');
  // empty paragraphs left behind
  out = out.replace(/<p>\s*<\/p>/g, '');
  return out.trim();
}

// a post goes to Substack about a week after it appears on kafka.blog, so search engines find the blog's copy first
const DELAY_DAYS = 7;

// linkedom is loaded here, not at the top, so the site still builds if it is ever missing
export async function buildSubstackFeed({ posts, out, site, title, now = Date.now() }) {
  const { parseHTML } = await import('linkedom');
  const audio = await audioManifest();
  const cutoff = now - DELAY_DAYS * 864e5;
  const list = posts.filter((p) => !ON_SUBSTACK.has(p.path) && Date.parse(p.published) <= cutoff).slice().sort((a, b) => Date.parse(a.published) - Date.parse(b.published));
  const map = {};
  const items = list.map((p) => {
    const ne = p.lang === 'ne';
    const end = ne
      ? `<p><em>यो रचना पहिलो पटक <a href="${p.href}">kafka.blog</a> मा प्रकाशित भएको हो।</em></p>`
      : `<p><em>First published on <a href="${p.href}">kafka.blog</a>.</em></p>`;
    const body = listenLine(audio[p.path], ne) + cleanBody(p.body, site, parseHTML) + end;
    const sec = sectionOf(p);
    map[p.href] = { title: p.title, section: sec ? sec.title : null, cover: coverOf(p, site) || null };
    const desc = String(p.description || p.snippets?.short || '').trim();
    return `<item><title>${esc(p.title)}</title><link>${esc(p.href)}</link><guid isPermaLink="true">${esc(p.href)}</guid>`
      + `<pubDate>${new Date(p.published).toUTCString()}</pubDate><dc:creator>बासभ</dc:creator>`
      + (desc ? `<description>${cdata(desc)}</description>` : '')
      + `<content:encoded>${cdata(body)}</content:encoded></item>`;
  });
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:dc="http://purl.org/dc/elements/1.1/"><channel>`
    + `<title>${esc(title)}</title><link>${site}/</link><description>Import feed for Substack</description><language>ne</language>`
    + items.join('') + `</channel></rss>\n`;
  fs.writeFileSync(path.join(out, 'substack-import.xml'), xml);
  fs.writeFileSync(path.join(out, 'substack-map.json'), JSON.stringify(map));
  console.log(`substack-feed: ${list.length} posts written to substack-import.xml (${Math.round(xml.length / 1024)} KB)`);
  return list.length;
}
