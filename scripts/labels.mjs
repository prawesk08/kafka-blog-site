// Labels decide which lists a post shows up in (Poetry page, English / Nepali lists, Literature tabs,
// History, Science, series rows, Nepali/English twins). This file keeps them right without anyone
// having to remember every label, and fills the hand-made list pages from the labels.
//
// 1. normalizeLabels(): run on every post at build time. From the post's language (lang-en / lang-ne,
//    or English / Nepali, or the script its text is written in) it adds the labels that follow from it:
//    lang-xx + English/Nepali, and English Poetry / Nepali Poetry for poems. Contradicting ones are removed
//    (e.g. "Nepali Poetry" on an English poem). Anything it cannot fix is printed as a warning.
// 2. checkPairs(): every pair-* label must sit on exactly one English and one Nepali post.
// 3. fillAutoLists(): a page list written as <ol class="kser-items" data-auto="Poetry lang-ne"> is
//    rebuilt from every post carrying all those labels, newest first. Rows already written by hand are
//    kept as they are (their wording, shortened titles, excerpts); posts missing from the list get a row
//    in the same style, rows whose post no longer has the labels are dropped. Tab counts marked
//    <span data-auto-count="id-of-section"> and the page's JSON-LD ItemList follow the list.

const CATEGORIES = ['Articles', 'Poetry', 'Letters', 'Stories', 'Monologues', 'Ramblings', 'Musings'];

const scriptLang = (html) => {
  const txt = String(html || '').replace(/<[^>]+>/g, ' ').replace(/https?:\/\/\S+/g, ' ');
  const dev = (txt.match(/[ऀ-ॿ]/g) || []).length;
  const lat = (txt.match(/[A-Za-z]/g) || []).length;
  if (dev + lat < 40) return '';
  return dev > lat ? 'ne' : 'en';
};

export function normalizeLabels(post, warn) {
  const L = [...post.labels];
  const has = (l) => L.includes(l);
  const add = (l) => { if (!has(l)) L.push(l); };
  const del = (l) => { const i = L.indexOf(l); if (i > -1) L.splice(i, 1); };
  const text = scriptLang(post.title + ' ' + post.body);
  let lang = has('lang-en') && !has('lang-ne') ? 'en' : has('lang-ne') && !has('lang-en') ? 'ne' : '';
  if (!lang) lang = has('English') && !has('Nepali') ? 'en' : has('Nepali') && !has('English') ? 'ne' : '';
  if (!lang) lang = text;
  if (!lang) { warn(`${post.path}: cannot tell its language; add lang-en or lang-ne`); return L; }
  if (text && text !== lang) warn(`${post.path}: labelled ${lang} but its text looks ${text}`);
  const other = lang === 'en' ? 'ne' : 'en';
  const name = { en: 'English', ne: 'Nepali' };
  add(`lang-${lang}`); add(name[lang]); del(`lang-${other}`); del(name[other]);
  if (has('English Poetry') || has('Nepali Poetry')) add('Poetry');
  if (has('Poetry')) { add(`${name[lang]} Poetry`); del(`${name[other]} Poetry`); }
  // The Nepali literature shelf (home and Literature lists) reads this label, so every Nepali poem carries it.
  if (lang === 'ne' && has('Poetry')) add('Nepali literature');
  if (!L.some((l) => CATEGORIES.includes(l))) warn(`${post.path}: has no kind label (${CATEGORIES.join(' / ')}), so it shows in no section list`);
  return L;
}

export function checkPairs(posts, warn) {
  const by = {};
  for (const p of posts) for (const l of p.labels) if (/^pair-/.test(l)) (by[l] = by[l] || []).push(p);
  for (const [l, ps] of Object.entries(by)) {
    const langs = ps.map((p) => (p.labels.includes('lang-ne') ? 'ne' : 'en')).sort().join(',');
    if (langs !== 'en,ne') warn(`${l}: needs one English and one Nepali post, has ${ps.map((p) => p.path).join(' ') || 'none'}`);
  }
}

const SITE = 'https://www.kafka.blog';
const escHtml = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const nyDate = (iso) => { const d = new Date(new Date(iso).toLocaleString('en-US', { timeZone: 'America/New_York' })); return d; };
const excerpt = (p) => {
  const m = p.body.match(/<p class="kafka-excerpt"[^>]*>([\s\S]*?)<\/p>/);
  let t = (p.description || (m && m[1]) || p.body).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  if (t.length > 150) t = t.slice(0, 147).replace(/\s+\S*$/, '') + '…';
  return t;
};
const pathOf = (href) => href.replace(/^https?:\/\/(www\.)?kafka\.blog/, '').replace(/[?#].*$/, '');

// Row in the style of the rows already on the page: "poem" rows (title, excerpt, full date) or "row" rows (title, "Month YYYY · language").
function makeRow(p, style) {
  const ne = p.labels.includes('lang-ne');
  const d = nyDate(p.published);
  const a = `<a href="${style === 'poem' ? SITE : ''}${p.path}">${escHtml(p.title)}</a>`;
  if (style === 'poem') return `<li><h2>${a}</h2>\n<p>${escHtml(excerpt(p))}</p>\n<p class="kser-date">${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}</p></li>`;
  const langAttr = ne ? ' lang="ne"' : '';
  return `<li${langAttr}><h2>${a}</h2><p class="kser-date">${MONTHS[d.getMonth()]} ${d.getFullYear()} · ${ne ? 'नेपाली' : 'English'}</p></li>`;
}

export function fillAutoLists(page, posts, warn) {
  if (!/data-auto="/.test(page.body)) return page.body;
  const listed = [];
  let body = page.body.replace(/<ol class="kser-items" data-auto="([^"]+)"([^>]*)>([\s\S]*?)<\/ol>/g, (all, rule, rest, inner) => {
    const need = rule.split(/\s+/).filter(Boolean);
    const style = (rest.match(/data-style="(\w+)"/) || [])[1] || (/<p class="kser-date">\d/.test(inner) ? 'poem' : 'row');
    const old = {};
    for (const li of inner.match(/<li[\s>][\s\S]*?<\/li>/g) || []) {
      const h = (li.match(/href="([^"]+)"/) || [])[1];
      if (h) old[pathOf(h)] = li;
    }
    const want = posts.filter((p) => need.every((l) => p.labels.includes(l)));
    const rows = want.map((p) => { listed.push(p); return old[p.path] || makeRow(p, style); });
    const gone = Object.keys(old).filter((k) => !want.some((p) => p.path === k));
    if (gone.length) warn(`${page.path}: dropped from "${rule}" list (labels no longer match): ${gone.join(' ')}`);
    return `<ol class="kser-items" data-auto="${rule}"${rest}>\n${rows.join('\n')}\n</ol>`;
  });
  // tab counts: <span data-auto-count="section-id">n</span>
  body = body.replace(/<span data-auto-count="([^"]+)">\d*<\/span>/g, (all, id) => {
    const sec = body.slice(body.indexOf(`id="${id}"`));
    const ol = sec.slice(0, sec.indexOf('</ol>'));
    return `<span data-auto-count="${id}">${(ol.match(/<li[\s>]/g) || []).length}</span>`;
  });
  // JSON-LD ItemList follows the lists
  body = body.replace(/(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/, (all, a, json, b) => {
    try {
      const j = JSON.parse(json);
      const list = j['@type'] === 'ItemList' ? j : j.mainEntity && j.mainEntity['@type'] === 'ItemList' ? j.mainEntity : null;
      if (!list) return all;
      list.itemListElement = listed.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: SITE + p.path, name: p.title }));
      if ('numberOfItems' in list) list.numberOfItems = listed.length;
      return a + JSON.stringify(j).replace(/</g, '\\u003c') + b;
    } catch { return all; }
  });
  return body;
}

// 4. autoPair(): a NEW post (published on or after AUTO_SINCE) that has no pair-* label is paired with its
//    translation by itself when there is exactly one match in the other language that is not paired yet:
//    - same series-* label and the same part number (Part II / भाग २ / part-2 / -2- in the address), or
//    - the same cover photo and at least one shared section label (History, Science, Poetry, ...).
//    The pair label lives only in the build (posts.json, feeds, lists, admin index); the files are not changed.
const AUTO_SINCE = '2026-12-08';
const ROMAN = { i: 1, ii: 2, iii: 3, iv: 4, v: 5, vi: 6, vii: 7, viii: 8, ix: 9, x: 10, xi: 11, xii: 12 };
const num = (s) => { s = String(s).toLowerCase().replace(/[०-९]/g, (d) => '०१२३४५६७८९'.indexOf(d)); return /^\d+$/.test(s) ? +s : ROMAN[s] || null; };
export function partNo(p) {
  const slug = p.path.split('/').pop().replace(/\.html$/, '');
  const m = /\bpart\s+([ivx]+|\d+)\b/i.exec(p.title) || /भाग\s*[-:(]?\s*([०-९\d]+)/.exec(p.title)
    || /(?:^|-)(?:part|bhag)-([ivx]+|\d+)(?:-|$)/i.exec(slug) || /-(\d{1,2})(?:-|$)/.exec(slug);
  return m ? num(m[1]) : null;
}
const coverOf = (p) => { const m = /<img\b[^>]*\bsrc="([^"]+)"/.exec(p.body || ''); return m ? m[1].replace(/=[swh]\d[^/]*$/, '').replace(/[?#].*$/, '') : ''; };
const SECTIONS = ['History', 'Science', 'Poetry', 'Letters', 'Stories', 'Monologues', 'Ramblings', 'Musings', 'Articles'];
export function autoPair(posts, warn) {
  const langOf = (p) => (p.labels.includes('lang-ne') ? 'ne' : 'en');
  const pairOf = (p) => p.labels.find((l) => /^pair-/.test(l));
  const seriesOf = (p) => p.labels.find((l) => /^series-/.test(l));
  const used = new Set(posts.flatMap((p) => p.labels.filter((l) => /^pair-/.test(l))));
  const matches = (a, b) => {
    if (langOf(a) === langOf(b) || pairOf(b)) return false;
    const sa = seriesOf(a), sb = seriesOf(b);
    if (sa && sb) return sa === sb && partNo(a) != null && partNo(a) === partNo(b);
    const ca = coverOf(a);
    return !!ca && ca === coverOf(b) && a.labels.some((l) => SECTIONS.includes(l) && l !== 'Articles' && b.labels.includes(l));
  };
  for (const p of posts) {
    if (pairOf(p) || p.published.slice(0, 10) < AUTO_SINCE) continue;
    const cand = posts.filter((o) => o !== p && matches(p, o));
    if (cand.length !== 1) { if (cand.length > 1) warn(`${p.path}: several possible translations, pick the twin in the editor: ${cand.map((c) => c.path).join(' ')}`); continue; }
    const t = cand[0];
    if (posts.filter((o) => o !== t && !pairOf(o) && matches(t, o)).length !== 1) continue; // must be unique both ways
    const en = langOf(p) === 'en' ? p : t;
    let name = 'pair-' + en.path.split('/').pop().replace(/\.html$/, '').slice(0, 40), k = 2;
    while (used.has(name)) name = name.replace(/-\d+$/, '') + '-' + k++;
    used.add(name); p.labels.push(name); t.labels.push(name);
    const s = seriesOf(p) || seriesOf(t);
    if (s) { if (!p.labels.includes(s)) p.labels.push(s); if (!t.labels.includes(s)) t.labels.push(s); }
    console.log(`labels: paired ${p.path} with ${t.path} (${name})`);
  }
}
