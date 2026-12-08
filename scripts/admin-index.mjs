// Build-time list for the new admin (/admin/next/): every post and page (drafts too), its language, twin,
// series, cover photo, whether it has In short / References / narration / a film, and every picture used on the site.
// Written to dist/_admin/index.json. The Worker only hands that file to someone signed in to the editor
// (see "/_admin/" in worker/index.js and run_worker_first in wrangler.jsonc), because it names drafts.
// It never fails the build: if the audio or film list cannot be read, those marks are simply left empty.
import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';
import { execSync } from 'node:child_process';

const AUDIO = 'https://audio.kafka.blog/';
const walk = (d) => (fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)])) : []);
const unesc = (s) => String(s || '').replace(/&#x([0-9a-f]+);/gi, (m, h) => String.fromCodePoint(parseInt(h, 16))).replace(/&#(\d+);/g, (m, n) => String.fromCodePoint(+n)).replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const text = (html) => unesc(String(html || '').replace(/<style[\s\S]*?<\/style>|<script[\s\S]*?<\/script>/gi, ' ').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
const attr = (tag, name) => { const m = new RegExp(`\\s${name}\\s*=\\s*("([^"]*)"|'([^']*)')`, 'i').exec(tag); return m ? unesc(m[2] ?? m[3]) : ''; };

async function getJson(url) {
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(20000) });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return await r.json();
  } catch (e) {
    console.warn(`admin-index: could not read ${url} (${e.message})`);
    return null;
  }
}

// A small picture for lists: Google-hosted photos take a size suffix, everything else is used as it is.
export const thumb = (u, w = 240) => {
  let m;
  if ((m = /^(https:\/\/(?:lh\d\.googleusercontent\.com|img\.kafka\.blog\/googleusercontent\.com)\/d\/[^=?#]+)/.exec(u))) return `${m[1]}=w${w}`;
  if ((m = /^(https:\/\/(?:blogger\.googleusercontent\.com|img\.kafka\.blog\/blogger\.googleusercontent\.com)\/img\/.+?)\/(?:s\d+|w\d+-h\d+[^/]*)\/([^/]+)$/.exec(u))) return `${m[1]}/w${w}/${m[2]}`;
  return u;
};

function read(file, type) {
  const raw = fs.readFileSync(file, 'utf8');
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) return null;
  const f0 = yaml.load(m[1]) || {};
  // posts written in the /admin/ form keep their fields in groups; flatten them like scripts/load-content.mjs does
  const fm = { ...f0, ...(f0.settings || {}), ...(f0.image || {}), ...(f0.share || {}), ...(f0.seo || {}) };
  const body = m[2];
  const dir = type === 'page' ? 'content/pages' : 'content/posts';
  const rel = path.relative(dir, file).replace(/\\/g, '/');
  const p = (type === 'page' ? '/p/' : '/') + rel.replace(/\.(md|html)$/, '.html');
  const labels = [...new Set([fm.category, ...(fm.tags || []), ...(fm.labels || []), fm.language].filter(Boolean).map(String))];
  const lang = labels.includes('lang-ne') ? 'ne' : labels.includes('lang-en') ? 'en' : /[ऀ-ॿ]/.test(String(fm.title || '')) ? 'ne' : 'en';
  const imgs = [];
  const imgRe = /<img\b[^>]*>/gi;
  for (let mi; (mi = imgRe.exec(body));) {
    const t = mi[0], src = attr(t, 'src');
    if (!src || src.startsWith('data:')) continue;
    const alt = attr(t, 'alt');
    // a picture with no description of its own (a decorative tile cover) is named by the heading or caption that follows it
    let label = '';
    if (!alt.trim()) {
      const after = body.slice(mi.index + t.length, mi.index + t.length + 900);
      const h = /<(h[2-4]|figcaption)\b[^>]*>([\s\S]*?)<\/\1>/i.exec(after);
      const by = /<p class="kafka-item-by">([\s\S]*?)<\/p>/i.exec(after);
      if (h && !/<img\b/i.test(after.slice(0, h.index))) label = [text(h[2]), by && by.index < h.index + 400 ? text(by[1]) : ''].filter(Boolean).join(', ').slice(0, 120);
    }
    imgs.push({ src, alt, label });
  }
  const coverTag = (/<div class="kafka-cover">\s*(<img\b[^>]*>)/i.exec(body) || [])[1];
  const cover = fm.cover || (coverTag ? attr(coverTag, 'src') : (imgs[0] || {}).src) || '';
  // the subtitle is the grey line the posts open with (or the form's own field)
  const sub = fm.subtitle || text((/^\s*<p (?:class="kafka-subtitle"|style="color:#555;[^"]*")>([\s\S]*?)<\/p>/i.exec(body) || [])[1]);
  const paras = (body.match(/<p[\s>]/gi) || []).length;
  return {
    path: p, file: file.replace(/\\/g, '/'), type, ext: file.endsWith('.md') ? 'md' : 'html',
    title: String(fm.title ?? ''), sub, date: new Date(String(fm.date)).toISOString(), updated: fm.updated ? new Date(String(fm.updated)).toISOString() : '',
    draft: !!fm.draft, lang,
    labels: labels.filter((l) => !/^(lang-|pair-|series-)|^(Nepali|English)$/.test(l)),
    pair: (labels.find((l) => l.startsWith('pair-')) || ''), series: (labels.find((l) => l.startsWith('series-')) || ''),
    cover: cover ? thumb(cover) : '', words: text(body).split(' ').filter(Boolean).length, paras,
    short: /<strong>\s*(In short|छोटकरीमा)\s*<\/strong>/i.test(body),
    refs: /<h[23][^>]*>\s*(References|सन्दर्भ(?:हरू|\s*सामग्री|\s*सूची)?|स्रोत(?:हरू)?)\s*<\/h[23]>/i.test(body),
    desc: !!(fm.description || fm.synopsis), nImg: imgs.length, noAlt: imgs.filter((i) => !i.alt.trim()).length,
    _imgs: imgs,
  };
}

export async function buildAdminIndex({ out = 'dist' } = {}) {
  const posts = walk('content/posts').filter((f) => /\.(html|md)$/.test(f)).map((f) => read(f, 'post')).filter(Boolean);
  const pages = walk('content/pages').filter((f) => /\.(html|md)$/.test(f)).map((f) => read(f, 'page')).filter(Boolean);
  const [films, audio] = await Promise.all([getJson(AUDIO + 'video-manifest.json'), getJson(AUDIO + 'manifest.json')]);

  // pairs the build made by itself (scripts/labels.mjs autoPair) are only in src/data/posts.json: use them too
  try {
    const built = Object.fromEntries(JSON.parse(fs.readFileSync('src/data/posts.json', 'utf8')).map((p) => [p.path, p.labels || []]));
    for (const p of posts) {
      const L = built[p.path] || [];
      if (!p.pair) p.pair = L.find((l) => l.startsWith('pair-')) || '';
      if (!p.series) p.series = L.find((l) => l.startsWith('series-')) || '';
    }
  } catch (e) { console.warn('admin-index: could not read built labels (' + e.message + ')'); }
  // twin = the other post carrying the same pair- label
  const byPair = {};
  for (const p of posts) if (p.pair) (byPair[p.pair] ||= []).push(p);
  // some pairs are not labelled: the theme keeps them in a path map (window.KAFKA_PATH_PAIRS)
  let pathPairs = {};
  try {
    const m = /window\.KAFKA_PATH_PAIRS=(\{[^}]*\})/.exec(fs.readFileSync('src/layouts/Theme.astro', 'utf8'));
    if (m) pathPairs = JSON.parse(m[1]);
  } catch (e) { console.warn('admin-index: could not read the theme pair map (' + e.message + ')'); }
  const byPath = Object.fromEntries(posts.map((p) => [p.path, p]));
  for (const p of posts) {
    const t = (p.pair ? (byPair[p.pair] || []).find((o) => o !== p) : null) || byPath[pathPairs[p.path]] || null;
    p.twin = t ? { path: t.path, title: t.title } : null;
    p._t = t;
    const a = audio && audio[p.path], f = films && films[p.path];
    p.audio = a ? { f: !!a.f, m: !!a.m } : null;
    p.film = f && (f.v16 || f.v9) ? { title: f.title || '', seconds: f.duration || 0 } : null;
  }

  // a post whose twin is in a series belongs to that series too, even when only one of the two carries the label
  for (const p of posts) if (!p.series && p._t && p._t.series) p.series = p._t.series;
  // part number = place in the series, counted per language, part 1 first. The order is the number the pair label ends in
  // (pair-sumer3, pair-rb2: the same for both twins), and the date where there is none.
  const order = (p) => { const m = /(\d+)$/.exec(p.pair || (p._t && p._t.pair) || ''); return m ? +m[1] : null; };
  const bySeries = {};
  for (const p of posts) if (p.series && !p.draft) (bySeries[p.series + '|' + p.lang] ||= []).push(p);
  for (const list of Object.values(bySeries)) {
    const numbered = list.every((p) => order(p) !== null);
    list.sort((a, b) => (numbered ? order(a) - order(b) : 0) || a.date.localeCompare(b.date)).forEach((p, i) => { p.part = i + 1; });
  }
  for (const p of posts) delete p._t;

  // every picture used anywhere, with where it is used; plus files uploaded to public/media that nothing uses yet
  const images = new Map();
  for (const it of [...posts, ...pages]) {
    for (const i of it._imgs) {
      const key = i.src.replace(/^https:\/\/www\.kafka\.blog\/media\//, '/media/');
      const e = images.get(key) || { src: key, alt: '', label: '', used: [] };
      if (!e.alt && i.alt) e.alt = i.alt;
      if (!e.label && i.label) e.label = i.label;
      if (!e.used.includes(it.path)) e.used.push(it.path);
      images.set(key, e);
    }
    delete it._imgs;
  }
  for (const f of walk('public/media')) {
    if (!/\.(jpe?g|png|webp|gif|avif|svg)$/i.test(f)) continue;
    const key = '/' + path.relative('public', f).replace(/\\/g, '/');
    if (!images.has(key)) images.set(key, { src: key, alt: '', label: '', used: [] });
  }
  const pics = [...images.values()].map((e) => ({ ...e, thumb: thumb(e.src, 320), name: decodeURIComponent(e.src.split('/').pop().split(/[?#=]/)[0]).slice(0, 60) }));

  const filmList = films && typeof films === 'object'
    ? Object.entries(films).map(([p, f]) => ({ path: p, title: f.title || '', lang: f.l || '', seconds: f.duration || 0, wide: !!f.v16, tall: !!f.v9 }))
    : null;
  // which commit this build is made from, so the admin can tell when a saved post has reached the site
  // (on a manually started build the variable holds the branch name, so only a full commit id counts)
  const isSha = (v) => /^[0-9a-f]{40}$/.test(v);
  let commit = process.env.WORKERS_CI_COMMIT_SHA || '';
  if (!isSha(commit)) { try { commit = execSync('git rev-parse HEAD', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch (e) { commit = ''; } }
  if (!isSha(commit)) commit = '';
  const data = {
    built: new Date().toISOString(), commit,
    posts: posts.sort((a, b) => b.date.localeCompare(a.date)),
    pages: pages.sort((a, b) => a.title.localeCompare(b.title)),
    pics, films: filmList, audioKnown: !!audio,
  };
  const file = path.join(out, '_admin', 'index.json');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(data));
  fs.writeFileSync(path.join(out, '_admin', 'build.json'), JSON.stringify({ built: data.built, commit }));
  console.log(`admin-index: ${posts.length} posts, ${pages.length} pages, ${pics.length} pictures`);
  return data;
}

if (import.meta.url === `file://${process.argv[1]}`) await buildAdminIndex({ out: process.argv[2] || 'dist' });
