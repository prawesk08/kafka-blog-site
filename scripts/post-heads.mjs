// Post titles drawn in their final form at build time (PageSpeed "LCP render delay", 2026-12-09).
// The theme scripts used to finish the title in the browser: a kicker line above it (Science · Part 2), the
// subtitle joined onto it (.h1-sub), the Devanagari class. While that happened the whole post head and text
// stayed invisible (the no-jump hold), so the largest thing on a phone screen was drawn 1-4 s late.
// src/data/post-heads.json holds the finished title of each post, read from the live site after those scripts ran,
// keyed by a fingerprint of what they read (title, description, start of the text). When the fingerprint still
// matches, the finished title goes straight into the HTML (marked data-kbaked, with the original title in data-kraw
// for kafka-post.js), and the hold leaves the title visible. When it does not (new or edited post), nothing changes
// and the old behaviour stays. Refresh the file with the daily checkup (see health-checkup/heads-crawl.js).
import fs from 'node:fs';

let HEADS = {};
try { HEADS = JSON.parse(fs.readFileSync(new URL('../src/data/post-heads.json', import.meta.url), 'utf8')); } catch {}

export const fnv = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); };

/** Same fingerprint as the crawler computes from the served page. */
export const headKey = (html) => {
  const hd = html.match(/<header class="post-head"[^>]*>[\s\S]*?<h1>([\s\S]*?)<\/h1>/);
  const d = html.match(/<meta content="([^"]*)" name="description">/);
  const pi = html.indexOf('<article class="prose');
  // picture sizes and srcsets are taken out BEFORE cutting to 1500 characters: the build changes them after this point (poem photos)
  const pr = pi > 0 ? html.slice(pi, pi + 4000).replace(/ (?:sizes|srcset)="[^"]*"/g, '').slice(0, 1500) : '';
  return { kraw: hd ? hd[1] : null, key: fnv((hd ? hd[1] : '') + '|' + (d ? d[1] : '') + '|' + pr) };
};

const attr = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;');

export const HEADS_FILE = new URL('../src/data/post-heads.json', import.meta.url);
export const allHeads = () => HEADS;
export function bakeHead(path, html, n) {
  const e = HEADS[path];
  if (!e) return html;
  const k = headKey(html);
  if (process.env.REKEY) { e.key = k.key; n.rekey = (n.rekey || 0) + 1; }
  if (k.kraw == null || k.key !== e.key) { n.headStale = (n.headStale || 0) + 1; return html; }
  const m = html.match(/(<header class="post-head)("[^>]*>[\s\S]*?)<h1>[\s\S]*?<\/h1>/);
  if (!m || !/^<h1[\s>]/.test(e.h1)) return html;
  const h1 = e.h1.replace(/^<h1/, `<h1 data-kbaked="1" data-kraw="${attr(k.kraw)}"`);
  const out = html.replace(m[0], `${m[1]} kbk${m[2]}${e.kick || ''}${h1}`);
  n.headBaked = (n.headBaked || 0) + 1;
  return out;
}
