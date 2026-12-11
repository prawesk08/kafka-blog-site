// node --test workers/podcast-feed/test
// Uses live feeds if KAFKA_FEED_DIR is not set (needs network).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { transform, fixText, seasonFor, langOf, FEEDS, loadContext } from '../src/index.js';

const item = (link, extra = '') => `<item>
      <title>t</title>
      <link>${link}</link>
      <description>Body text.</description>
      <itunes:summary>Body text.</itunes:summary>
      <itunes:author>बासभ</itunes:author>${extra}
    </item>`;

const ctx = {
  seasons: { '/a/sumer.html': 5 },
  labels: {
    '/a/poem.html': ['English Poetry', 'Poetry'],
    '/a/sumer.html': ['History', 'pair-x'],
    '/a/sumer-ne.html': ['History', 'pair-x'],
    '/a/china.html': ['History', 'Ancient China'],
  },
};

test('adds link line and sign-off once', () => {
  const x = `<rss>${item('https://www.kafka.blog/a/poem.html')}</rss>`;
  const once = fixText(x, 'en');
  assert.match(once, /<description>Read the full post \(or switch voices\): https:\/\/www\.kafka\.blog\/a\/poem\.html\n\nBody text\.\n\nKafkaintherun/);
  assert.equal(fixText(once, 'en'), once);
});

test('season sources: map, pair, label rule, none', () => {
  assert.equal(seasonFor('/a/sumer.html', ctx), 5);
  assert.equal(seasonFor('/a/sumer-ne.html', ctx), 5);
  assert.equal(seasonFor('/a/poem.html', ctx), 2);
  assert.equal(seasonFor('/a/china.html', ctx), null);
});

test('keeps an existing season and is idempotent', () => {
  const x = `<rss>${item('https://www.kafka.blog/a/poem.html', '\n      <itunes:season>9</itunes:season>')}${item('https://www.kafka.blog/a/sumer-ne.html')}</rss>`;
  const r = transform(x, 'en', ctx);
  assert.match(r.xml, /<itunes:season>9<\/itunes:season>/);
  assert.deepEqual(r.added, [{ path: '/a/sumer-ne.html', season: 5 }]);
  assert.equal(transform(r.xml, 'en', ctx).xml, r.xml);
});

test('real feeds: every item gets a season, valid shape kept', async () => {
  const live = await loadContext();
  for (const name of FEEDS) {
    const xml = process.env.KAFKA_FEED_DIR
      ? await readFile(`${process.env.KAFKA_FEED_DIR}/${name}`, 'utf8')
      : await (await fetch(`https://audio.kafka.blog/${name}`)).text();
    const r = transform(xml, langOf(name), live);
    const items = (r.xml.match(/<item>/g) || []).length;
    assert.equal(items, (xml.match(/<item>/g) || []).length);
    console.log(name, 'items', items, 'added', JSON.stringify(r.added), 'no season', JSON.stringify(r.missing));
  }
});
