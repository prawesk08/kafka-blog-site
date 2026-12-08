// Injects quotes from scripts/quotes-to-fill.json into content/pages/*.html and mirrors the first quote onto shelf index pages.
import fs from 'node:fs';
import path from 'node:path';

const data = JSON.parse(fs.readFileSync('scripts/quotes-to-fill.json', 'utf8'));
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const clean = (s) => s.trim().replace(/^[“"‘]|[”"’]$/g, '').trim().replace(/—/g, ', ');

const indexMap = {
  book: 'books.html',
  song: 'songs.html',
  album: 'songs.html',
  movie: 'movies.html',
  show: 'series.html',
};

let pagesUpdated = 0;
const firstByIndex = {};

for (const [group, entries] of Object.entries(data)) {
  for (const [slug, info] of Object.entries(entries)) {
    const quotes = (info.quotes || []).map(clean).filter(Boolean);
    if (!quotes.length) continue;
    const file = path.join('content/pages', slug);
    if (!fs.existsSync(file)) continue;
    let txt = fs.readFileSync(file, 'utf8');
    const existing = [...txt.matchAll(/<blockquote class="kpg-quote">([\s\S]*?)<\/blockquote>/g)].map((m) => clean(m[1]));
    const seen = new Set(existing.map((q) => q.toLowerCase().replace(/\W+/g, '')));
    const fresh = quotes.filter((q) => {
      const k = q.toLowerCase().replace(/\W+/g, '');
      if (!k || seen.has(k)) return false;
      seen.add(k);
      return true;
    });
    if (!fresh.length) continue;
    const bq = fresh.map((q) => `<blockquote class="kpg-quote">“${esc(q)}”</blockquote>`).join('');

    if (['author', 'artist', 'director', 'creator'].includes(group)) {
      if (/<h2>In (?:his|her|their) own words<\/h2>/.test(txt)) {
        txt = txt.replace(/<h2>(Books|Songs|Albums|Films|TV shows) on my shelf<\/h2>/, `${bq}\n<h2>$1 on my shelf</h2>`);
      } else {
        txt = txt.replace(/<h2>(Books|Songs|Albums|Films|TV shows) on my shelf<\/h2>/, `<h2>Lines &amp; quotes worth keeping</h2>${bq}\n<h2>$1 on my shelf</h2>`);
      }
    } else {
      if (txt.includes('<h2>Lines worth keeping</h2>')) {
        txt = txt.replace(/(<h2>Lines worth keeping<\/h2>(?:<blockquote class="kpg-quote">[\s\S]*?<\/blockquote>)+)/, `$1${bq}`);
      } else if (txt.includes('<aside class="kpg-like">')) {
        txt = txt.replace('<aside class="kpg-like">', `<h2>Lines worth keeping</h2>${bq}\n<aside class="kpg-like">`);
      } else if (txt.includes('<nav class="kpg-next">')) {
        txt = txt.replace('<nav class="kpg-next">', `<h2>Lines worth keeping</h2>${bq}\n<nav class="kpg-next">`);
      }
    }
    fs.writeFileSync(file, txt, 'utf8');
    pagesUpdated++;

    if (indexMap[group]) {
      firstByIndex[indexMap[group]] ??= {};
      firstByIndex[indexMap[group]][slug] = quotes[0];
    }
  }
}

for (const [idxFile, map] of Object.entries(firstByIndex)) {
  const p = path.join('content/pages', idxFile);
  let txt = fs.readFileSync(p, 'utf8');
  let added = 0;
  txt = txt.replace(/<div class="kafka-item[^"]*">[\s\S]*?(?=\n  <div class="kafka-item|\n  <h2 class="kafka-list-shelf|\n<\/div>)/g, (blk) => {
    if (blk.includes('kafka-item-quote')) return blk;
    const m = blk.match(/href="\/p\/([^"]+\.html)"/);
    if (!m || !map[m[1]]) return blk;
    const bq = `<blockquote class="kafka-item-quote">“${esc(map[m[1]])}”</blockquote>`;
    if (blk.includes('<p class="kafka-item-note">')) {
      added++;
      return blk.replace('<p class="kafka-item-note">', bq + '<p class="kafka-item-note">');
    }
    if (blk.includes('<div class="kafka-item-more">')) {
      added++;
      return blk.replace('<div class="kafka-item-more">', bq + '<div class="kafka-item-more">');
    }
    return blk;
  });
  fs.writeFileSync(p, txt, 'utf8');
  console.log(`Mirrored ${added} quotes into ${idxFile}`);
}
console.log(`Updated ${pagesUpdated} detail/creator pages.`);
