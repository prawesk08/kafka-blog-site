// A one-off RSS feed for Substack's importer (Settings > Import posts): every published post that is not already on
// naharchowck.substack.com, in full, with a "first published on kafka.blog" line at the top and a link back at the end,
// and its original date. Written to dist/substack-import.xml; public/_headers keeps it out of search engines and nothing
// links to it. The site's design (inline styles, hidden excerpts, Blogger's picture tables, the audio player) is
// turned into plain HTML that Substack's editor understands.
import fs from 'node:fs';
import path from 'node:path';

// posts already on Substack (published there in 2025-2026 before this feed existed)
const ON_SUBSTACK = new Set([
  '/2026/06/marginalia.html',
  '/2026/11/kushim-sukkalgir-first-names.html',
  '/2026/11/story-of-roman-britannia-part-1-work-of-giants.html',
  '/2026/11/the-story-of-roman-britannia-part-ii.html',
  '/2026/11/story-of-roman-britannia-part-3-hadrians-wall-warlords.html',
  '/2026/11/story-of-roman-britannia-part-4-end-of-roman-britain.html',
  '/2025/10/dear-you-i-hope-you.html',
  '/2025/08/the-fall-of-sumer-lamentations-and-ruins.html',
  '/2025/08/sumer-rises-again-the-guti-dark-age-and-neo-sumerian-renaissance.html',
  '/2025/08/sargon-of-akkad-akkadians-finally-have-their-seat-in-power-of-mesopotamia.html',
  '/2025/08/ur-and-lagash-a-new-age-of-trade-and-warfare.html',
  '/2025/08/the-city-of-uruk-the-first-metropolis-where-humans-found-first-letters.html',
  '/2025/08/from-flood-to-fields-how-eridu-turned-desert-into-civilization.html',
  '/2025/07/between-two-rivers-how-rain-rock-and-myth-gave-birth-to-civilization.html',
]);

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

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const cdata = (s) => '<![CDATA[' + String(s).replace(/]]>/g, ']]]]><![CDATA[>') + ']]>';

export function cleanBody(html, site, parseHTML) {
  const { document } = parseHTML(`<!doctype html><html><body><div id="r">${html}</div></body></html>`);
  const root = document.getElementById('r');
  const abs = (u) => (u && u.startsWith('/') && !u.startsWith('//') ? site + u : u);

  // things that only make sense on the site
  root.querySelectorAll('script, style, noscript, .kafka-excerpt, .kx-shelf').forEach((e) => e.remove());
  root.querySelectorAll('[style]').forEach((e) => { if (/display\s*:\s*none/i.test(e.getAttribute('style'))) e.remove(); });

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
  const items = list.map((p) => {
    const ne = p.lang === 'ne';
    const top = ne
      ? `<p><em>यो रचना पहिलो पटक <a href="${p.href}">kafka.blog</a> मा प्रकाशित भएको हो।</em></p>`
      : `<p><em>First published on <a href="${p.href}">kafka.blog</a>.</em></p>`;
    const end = ne
      ? `<p><a href="${p.href}">kafka.blog मा पढ्नुहोस् वा सुन्नुहोस् ›</a></p>`
      : `<p><a href="${p.href}">Read or listen on kafka.blog ›</a></p>`;
    const body = top + listenLine(audio[p.path], ne) + cleanBody(p.body, site, parseHTML) + end;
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
  console.log(`substack-feed: ${list.length} posts written to substack-import.xml (${Math.round(xml.length / 1024)} KB)`);
  return list.length;
}
