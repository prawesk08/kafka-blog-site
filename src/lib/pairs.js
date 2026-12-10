// EN/ने article pairs (posts that share a pair-* label): which one is the original and which the translation.
// The original is the Nepali one when the English post says it is the author's own translation (or the Nepali one says
// where it was first published); otherwise the one published first. Used by the home banner (HomeVip) and by the tile
// index (scripts/postbuild.mjs), so every list agrees.
import { plainText } from './site.js';

const isNe = (p) => p.lang === 'ne' || (p.labelNames || []).includes('lang-ne');
const TR_EN = /own English translation|Translated into English|English translation by the author|Originally published in Nepali|first published in Nepali/i;
const FIRST_NE = /पहिलो पटक[^।]{0,120}प्रकाशित/;

/** Map: pair label -> { original, translation } for every pair with exactly one English and one Nepali post. */
export function pairRoles(posts) {
  const by = {};
  for (const p of posts) for (const l of p.labelNames || []) if (/^pair-/.test(l)) (by[l] = by[l] || []).push(p);
  const out = {};
  for (const [l, g] of Object.entries(by)) {
    const en = g.filter((p) => !isNe(p)), ne = g.filter(isNe);
    if (en.length !== 1 || ne.length !== 1) continue;
    const neFirst = TR_EN.test(plainText(String(en[0].body || ''))) || FIRST_NE.test(plainText(String(ne[0].body || '')))
      ? true : Date.parse(ne[0].published) < Date.parse(en[0].published);
    out[l] = neFirst ? { original: ne[0], translation: en[0] } : { original: en[0], translation: ne[0] };
  }
  return out;
}

/** Set of posts that are the translation in a pair. */
export function translations(posts) {
  return new Set(Object.values(pairRoles(posts)).map((r) => r.translation));
}
