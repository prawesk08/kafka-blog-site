// Podcast feeds, one per Substack section, built from the narrations on audio.kafka.blog (female voice).
// Written to dist/podcast/<section>.xml. Each episode is a whole post: the female narration as the audio, the full
// text as show notes (with a "first published on kafka.blog" line and a link to the male voice), the original date
// and the post's picture. Substack imports or syncs these into its sections (Podcast > Create new section > Import an
// existing podcast); the same feeds can be sent to Apple Podcasts and Spotify. Like the Substack import feed, a post
// appears here a week after it is published on the blog. public/_headers keeps the feeds out of search results.
import fs from 'node:fs';
import path from 'node:path';
import { cleanBody } from './substack-feed.mjs';

const AUDIO = 'https://audio.kafka.blog/';
const DELAY_DAYS = 7;
const OWNER = { name: 'बासभ (Basava)', email: 'naharchowck@gmail.com' };
const art = (id) => `https://img.kafka.blog/googleusercontent.com/d/${id}=w1400-h1400-c`;

const CANCER = new Set([
  '/2026/11/viruses-that-live-in-us-and-cancer-part-1.html', '/2026/11/sharirma-dera-jamaune-virus-cancer-bhag-1.html',
  '/2026/11/viruses-that-live-in-us-and-cancer-part-2.html', '/2026/11/cancer-janya-virus-sabaima-bhag-2.html',
  '/2026/10/elephant-and-cancer.html', '/2026/10/hatti-lai-cancer-kina-lagdaina.html',
  '/2026/09/we-have-beaten-cancer-in-mice-when-will-it-be-beaten-in-humans.html', '/2026/09/musama-cancer-jitiyo-manisma-kahile.html',
  '/2026/01/pancreatic-cancer-breakthrough-spain-cnio-reality-check.html', '/2025/12/darkantigens.html',
]);
const EVOLUTION = new Set([
  '/2026/11/lovers-of-solitude-slaves-of-crowd-how.html', '/2026/11/phatyangra-salah-kasari-banchha.html',
  '/2026/11/how-salamandar-grows-its-limbs-story.html', '/2026/11/thakthake-salamander-khutta-feri-palauchha.html',
  '/2026/11/lobsters-dont-age-they-die-of-exhaustion-the-trade-off-multicellular-life-makes-with-death.html', '/2026/11/lobster-budho-hudaina-telomerase.html',
  '/2026/11/the-mysterious-life-of-the-eel-guests-of-the-river-children-of-the-sea.html', '/2026/11/bam-machha-rahasyamaya-jiwan.html',
  '/2026/10/cousin-marriage-genetic-disease-tutankhamun-habsburgs.html', '/2026/10/mamachela-phupuchela-bihe-genetic-rog.html',
  '/2026/09/how-dna-copies-itself.html', '/2026/09/jin-ra-dna-pratilipi.html',
]);
const SCIENCE_EXTRA = new Set(['/2026/09/rosalind-franklin-the-dark-lady-of-dna.html']);
const has = (p, ...ls) => ls.some((l) => (p.labelNames || []).includes(l));
const isPoem = (p) => has(p, 'Poetry', 'Nepali Poetry', 'English Poetry');

// First match wins. A post that matches none (letters, stories, essays) stays in the main publication, without a section.
export const SECTIONS = [
  { slug: 'cancer', title: 'Cancer', match: (p) => CANCER.has(p.path), lang: 'en', art: null,
    desc: 'Cancer and the immune system, in Nepali and English: viruses that cause cancer, why elephants rarely get it, and why a cure in mice is not yet a cure in people.' },
  { slug: 'evolution', title: 'Evolution', match: (p) => EVOLUTION.has(p.path), lang: 'en', art: null,
    desc: 'Strange lives that explain evolution, in Nepali and English: eels, lobsters, locusts and salamanders, DNA that copies itself, and what cousin marriage does to genes.' },
  { slug: 'science', title: 'Science', match: (p) => SCIENCE_EXTRA.has(p.path) || has(p, 'Science'), lang: 'en', art: '1zofepyAOc7J4Ix7E-RDmTUku5KK93w6f',
    desc: 'Science and the people behind it, in Nepali and English: Rosalind Franklin, the Nobel Prize, transplants, and COVID-19.' },
  { slug: 'history', title: 'History', match: (p) => has(p, 'History'), lang: 'en', art: '1AE5LQFPIDLDleZ49ESSsYJrabgR1Cplr',
    desc: 'History in Nepali and English: Sumer and the birth of civilization, Roman Britannia, smallpox in Nepal, and the stories of Nepal\'s own past.' },
  { slug: 'nepali-kavita', title: 'नेपाली कविता', match: (p) => isPoem(p) && p.lang === 'ne', lang: 'ne', art: '12Z1JmwB3w8TlMvgV1skjub7WQCSdba7I',
    desc: 'बासभका नेपाली कविताहरू, लेखक आफैँले लेखेका र सुनाउन तयार पारिएका।' },
  { slug: 'english-poems', title: 'English Poems', match: (p) => isPoem(p) && p.lang !== 'ne', lang: 'en', art: '1GArnguqNjLqaCnwqZo-9ARDbeQ1dAA4P',
    desc: 'Poems in English by बासभ (Basava): love, loss, cities and first snow.' },
];
export const sectionOf = (p) => SECTIONS.find((s) => s.match(p)) || null;

// Series pages on the blog become Substack tags
export const SERIES = { 'series-sumer': 'Sumer', 'series-britannia': 'Roman Britannia', 'series-biology': 'Biology and Cancer', 'series-birth-of-civilization': 'Birth of Civilization' };

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const cdata = (s) => '<![CDATA[' + String(s).replace(/]]>/g, ']]]]><![CDATA[>') + ']]>';
const squareOf = (u) => { const m = String(u || '').match(/googleusercontent\.com\/d\/([^=?#/]+)/); return m ? art(m[1]) : ''; };
const bytesOf = (f) => +((String(f).match(/[?&]v=(\d+)/) || [])[1] || 0);

export async function buildPodcasts({ posts, out, site, now = Date.now() }) {
  const { parseHTML } = await import('linkedom');
  let audio = {};
  try {
    const r = await fetch(AUDIO + 'manifest.json', { signal: AbortSignal.timeout(20000) });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    audio = await r.json();
  } catch (e) { console.warn('podcasts: no narrations (' + e.message + '), feeds not written'); return 0; }
  const cutoff = now - DELAY_DAYS * 864e5;
  fs.mkdirSync(path.join(out, 'podcast'), { recursive: true });
  const counts = {};
  for (const s of SECTIONS) {
    const list = posts.filter((p) => sectionOf(p) === s && audio[p.path]?.f && Date.parse(p.published) <= cutoff)
      .sort((a, b) => Date.parse(b.published) - Date.parse(a.published));
    const cover = s.art ? art(s.art) : (squareOf(list.find((p) => squareOf(p.featuredImage))?.featuredImage) || art('1MI5eUhUk92qsXnV71Qraa94USqGbCIu0'));
    const self = `${site}/podcast/${s.slug}.xml`;
    const items = list.map((p) => {
      const a = audio[p.path], ne = p.lang === 'ne';
      const top = ne
        ? `<p><em>यो रचना पहिलो पटक <a href="${p.href}">kafka.blog</a> मा प्रकाशित भएको हो।</em></p>`
        : `<p><em>First published on <a href="${p.href}">kafka.blog</a>.</em></p>`;
      const male = a.m ? (ne ? `<p>पुरुष स्वरमा सुन्नुहोस्: <a href="${AUDIO + a.m}">यहाँ</a></p>` : `<p>Also read in a male voice: <a href="${AUDIO + a.m}">listen</a></p>`) : '';
      const end = ne ? `<p><a href="${p.href}">kafka.blog मा पढ्नुहोस् ›</a></p>` : `<p><a href="${p.href}">Read it on kafka.blog ›</a></p>`;
      const notes = top + male + cleanBody(p.body, site, parseHTML) + end;
      const desc = String(p.description || p.snippets?.short || '').trim();
      const img = squareOf(p.featuredImage) || cover;
      const tags = (p.labelNames || []).map((l) => SERIES[l]).filter(Boolean);
      return `<item><title>${esc(p.title)}</title><link>${esc(p.href)}</link><guid isPermaLink="false">${esc(p.href)}#audio</guid>`
        + `<pubDate>${new Date(p.published).toUTCString()}</pubDate>`
        + `<enclosure url="${esc(AUDIO + a.f)}" length="${bytesOf(a.f)}" type="audio/mpeg"/>`
        + `<itunes:duration>${Math.round(a.sf || 0)}</itunes:duration><itunes:explicit>false</itunes:explicit><itunes:episodeType>full</itunes:episodeType>`
        + `<itunes:image href="${esc(img)}"/>`
        + tags.map((t) => `<category>${esc(t)}</category>`).join('')
        + `<itunes:summary>${cdata(desc)}</itunes:summary><description>${cdata(desc)}</description>`
        + `<content:encoded>${cdata(notes)}</content:encoded></item>`;
    });
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:itunes="http://www.itunes.com/dtds/podcast-1.0.dtd" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:atom="http://www.w3.org/2005/Atom"><channel>`
      + `<title>${esc('बासभका गन्थन: ' + s.title)}</title><link>${site}/</link><atom:link href="${self}" rel="self" type="application/rss+xml"/>`
      + `<language>${s.lang}</language><description>${cdata(s.desc)}</description><itunes:summary>${cdata(s.desc)}</itunes:summary>`
      + `<itunes:author>${esc(OWNER.name)}</itunes:author><itunes:owner><itunes:name>${esc(OWNER.name)}</itunes:name><itunes:email>${OWNER.email}</itunes:email></itunes:owner>`
      + `<itunes:image href="${esc(cover)}"/><image><url>${esc(cover)}</url><title>${esc('बासभका गन्थन: ' + s.title)}</title><link>${site}/</link></image>`
      + `<itunes:category text="${s.slug.includes('kavita') || s.slug.includes('poems') ? 'Arts' : s.slug === 'history' ? 'History' : 'Science'}"/>`
      + `<itunes:explicit>false</itunes:explicit><itunes:type>episodic</itunes:type>`
      + items.join('') + `</channel></rss>\n`;
    fs.writeFileSync(path.join(out, 'podcast', s.slug + '.xml'), xml);
    counts[s.slug] = list.length;
  }
  console.log('podcasts: ' + Object.entries(counts).map(([k, v]) => `${k} ${v}`).join(', '));
  return counts;
}
