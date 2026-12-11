// kafka-podcast-feed: finishes the podcast RSS feeds in R2 (kafka-audio).
//
// The feeds podcast-en.xml and podcast-ne.xml are built on the owner's machine
// (build_podcast_feeds.py) and uploaded to R2 together with manifest.json.
// Spotify (and any other app) reads them from https://audio.kafka.blog/.
// This Worker runs on a cron and makes sure every episode has:
//   1. the "Read the full post" line first and the sign-off last in
//      <description> and <itunes:summary>;
//   2. an <itunes:season>, so new episodes land in the right season.
// It writes the feed back only when something changed, and only if nobody
// uploaded a newer feed while it was working.
//
// Season for a post, first match wins:
//   podcast-seasons.json on assets.kafka.blog  (owner's choice, always wins)
//   BUILTIN_SEASONS below                       (snapshot, used if that fetch fails)
//   the season of its other-language pair       (labels "pair-...")
//   label rules (LABEL_RULES)                   (labels from the blog feed)
// A post that matches nothing is left without a season and listed at /status.

import { BUILTIN_SEASONS } from './seasons.js';

export const FEEDS = ['podcast-en.xml', 'podcast-ne.xml'];
const SEASONS_URL = 'https://assets.kafka.blog/podcast-seasons.json';
const BLOG_FEED_URL = 'https://www.kafka.blog/feeds/posts/default?alt=json&max-results=500';
const SITE = 'https://www.kafka.blog';

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const TEXT = {
  en: {
    first: (u) => `Read the full post (or switch voices): ${u}`,
    last: 'Kafkaintherun by बासभ (Basava) — essays, poems, science and history. https://www.kafka.blog',
    oldTail: (u) => new RegExp(`\\s*Read the full post or switch voices at\\s*${esc(u)}\\s*$`),
  },
  ne: {
    first: (u) => `पूरा लेख पढ्नुहोस् (वा आवाज बदल्नुहोस्): ${u}`,
    last: 'Kafkaintherun · बासभ — नेपाली र अंग्रेजी कविता, निबन्ध र इतिहास। https://www.kafka.blog',
    oldTail: (u) => new RegExp(`\\s*पूरा लेख पढ्न वा आवाज बदल्न:\\s*${esc(u)}\\s*$`),
  },
};

// Label rules, checked in order. `all` = every label must be present.
// Season numbers follow podcast-seasons.json: 1 नेपाली कविता, 2 English Poems,
// 3 Stories, 4 Letters, 5 History: Sumer, 6 History: Roman Britannia,
// 7 History: Nepal, 8 Biology, 9 Cancer, 10 Essays & Memoir.
export const LABEL_RULES = [
  { all: ['series-britannia'], season: 6 },
  { all: ['series-birth-of-civilization'], season: 5 },
  { all: ['Letters'], season: 4 },
  { all: ['Stories'], season: 3 },
  { all: ['Nepali Poetry'], season: 1 },
  { all: ['English Poetry'], season: 2 },
  { all: ['Science', 'Cancer'], season: 9 },
  { all: ['Science'], season: 8 },
  { all: ['History', 'Nepal'], season: 7 },
  { all: ['Ramblings'], season: 10 },
  { all: ['Musings'], season: 10 },
];

export const langOf = (name) => (name.includes('-ne') ? 'ne' : 'en');
const pathOf = (url) => url.replace(/^https?:\/\/[^/]+/, '').split(/[?#]/)[0];

// 1. Description and summary: link first, sign-off last.
export function fixText(xml, lang) {
  const T = TEXT[lang];
  return xml.replace(/<item>[\s\S]*?<\/item>/g, (item) => {
    const m = item.match(/<link>([^<]+)<\/link>/);
    if (!m) return item;
    const url = m[1].trim();
    const rw = (it, tag) =>
      it.replace(new RegExp(`(<${tag}>)([\\s\\S]*?)(</${tag}>)`), (all, o, body, c) => {
        if (body.startsWith(T.first(url))) return all;
        const rest = body.replace(T.oldTail(url), '').trim();
        return `${o}${T.first(url)}\n\n${rest}\n\n${T.last}${c}`;
      });
    return rw(rw(item, 'description'), 'itunes:summary');
  });
}

// Season for one post path; null when nothing matches.
export function seasonFor(path, ctx) {
  const { seasons, labels } = ctx;
  if (seasons[path]) return seasons[path];
  const own = labels[path] || [];
  const pair = own.find((l) => l.startsWith('pair-'));
  if (pair) {
    for (const [p, ls] of Object.entries(labels)) {
      if (p !== path && ls.includes(pair) && seasons[p]) return seasons[p];
    }
  }
  for (const r of LABEL_RULES) if (r.all.every((l) => own.includes(l))) return r.season;
  return null;
}

// 2. Seasons. Returns the new xml plus what it did.
export function fixSeasons(xml, ctx) {
  const added = [];
  const missing = [];
  const out = xml.replace(/<item>[\s\S]*?<\/item>/g, (it) => {
    if (/<itunes:season>/.test(it)) return it;
    const m = it.match(/<link>([^<]+)<\/link>/);
    if (!m) return it;
    const path = pathOf(m[1].trim());
    const s = seasonFor(path, ctx);
    if (!s) { missing.push(path); return it; }
    const tag = `<itunes:season>${s}</itunes:season>`;
    let next;
    if (it.includes('</itunes:author>')) next = it.replace('</itunes:author>', `</itunes:author>\n      ${tag}`);
    else next = it.replace('</item>', `  ${tag}\n    </item>`);
    added.push({ path, season: s });
    return next;
  });
  return { xml: out, added, missing };
}

export function transform(xml, lang, ctx) {
  return fixSeasons(fixText(xml, lang), ctx);
}

async function getJson(url) {
  const r = await fetch(url, { headers: { 'user-agent': 'kafka-podcast-feed' }, cf: { cacheTtl: 60 } });
  if (!r.ok) throw new Error(`${url} ${r.status}`);
  return r.json();
}

// Season map and blog labels, fetched on every run (never at module load:
// Workers do not allow fetch outside a request or cron handler).
export async function loadContext() {
  const seasons = { ...BUILTIN_SEASONS };
  const notes = [];
  try {
    Object.assign(seasons, (await getJson(SEASONS_URL)).seasons || {});
  } catch (e) { notes.push(`podcast-seasons.json not loaded: ${e.message}`); }
  const labels = {};
  try {
    const f = (await getJson(BLOG_FEED_URL)).feed || {};
    for (const e of f.entry || []) {
      const alt = (e.link || []).find((l) => l.rel === 'alternate');
      if (alt) labels[pathOf(alt.href)] = (e.category || []).map((c) => c.term);
    }
  } catch (e) { notes.push(`blog labels not loaded: ${e.message}`); }
  return { seasons, labels, notes };
}

async function run(env, { write }) {
  const ctx = await loadContext();
  const report = { notes: ctx.notes, feeds: {} };
  for (const name of FEEDS) {
    const obj = await env.AUDIO.get(name);
    if (!obj) { report.feeds[name] = { error: 'missing in R2' }; continue; }
    const xml = await obj.text();
    const { xml: out, added, missing } = transform(xml, langOf(name), ctx);
    const items = (xml.match(/<item>/g) || []).length;
    const r = { items, changed: out !== xml, seasonsAdded: added, noSeason: missing };
    if (write && out !== xml) {
      const put = await env.AUDIO.put(name, out, {
        onlyIf: { etagMatches: obj.etag },
        httpMetadata: { contentType: 'application/rss+xml; charset=utf-8', cacheControl: 'public, max-age=300' },
      });
      r.written = put !== null; // null = a newer feed was uploaded meanwhile; next run handles it
    }
    report.feeds[name] = r;
  }
  return report;
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname === '/status') {
      // Dry run: what the next cron would change. Never writes.
      return Response.json(await run(env, { write: false }), { headers: { 'cache-control': 'no-store' } });
    }
    const f = url.searchParams.get('f') || 'podcast-en.xml';
    if (!FEEDS.includes(f)) return new Response('unknown feed', { status: 404 });
    const o = await env.AUDIO.get(f);
    if (!o) return new Response('missing', { status: 404 });
    const { xml } = transform(await o.text(), langOf(f), await loadContext());
    return new Response(xml, { headers: { 'content-type': 'application/xml; charset=utf-8', 'cache-control': 'no-store' } });
  },
  async scheduled(event, env, c) {
    const report = await run(env, { write: true });
    console.log(JSON.stringify(report));
  },
};
