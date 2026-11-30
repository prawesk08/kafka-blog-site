// "What you'll find" pull-down: built from a post's <h2> headings at build time.
// Added to every post with 3+ section headings (not poems or songs).
const SKIP = ['Poetry', 'Songs', 'कविता', 'गीत'];
const strip = (s) => s.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
const slug = (s) => s.normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/&[a-z]+;/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);

export function addToc(body, labelNames = []) {
  if (!body || /class="kafka-toc"/.test(body) || labelNames.some((l) => SKIP.includes(l))) return body;
  const heads = [...body.matchAll(/<h2(\s[^>]*)?>([\s\S]*?)<\/h2>/gi)];
  if (heads.length < 3) return body;
  const isNe = labelNames.includes('lang-ne');
  const used = new Set();
  const items = [];
  let n = 0;
  const out = body.replace(/<h2(\s[^>]*)?>([\s\S]*?)<\/h2>/gi, (m, attrs = '', inner) => {
    n += 1;
    const text = strip(inner);
    let id = (attrs.match(/\sid="([^"]+)"/) || [])[1];
    if (!id) {
      id = slug(text) || `section-${n}`;
      while (used.has(id)) id += '-' + n;
    }
    used.add(id);
    items.push(`<li style="margin:.28em 0;"><a href="#${id}" style="color:#3b2f25;text-decoration:none;border-bottom:1px solid #d9c9a8;">${text}</a></li>`);
    return /\sid=/.test(attrs) ? m : `<h2 id="${id}"${attrs}>${inner}</h2>`;
  });
  const label = isNe ? 'यस लेखमा के छ' : 'What you’ll find';
  const toc = `<details class="kafka-toc" style="background:#F3EFE6;border-left:3px solid #a8665b;border-radius:4px;margin:1.4em 0;padding:10px 18px;"><summary style="cursor:pointer;color:#a8665b;font-weight:600;">${label} <span style="color:#8a7a68;font-weight:400;font-size:.9em;">(${items.length})</span></summary><ol style="margin:.6em 0 .2em;padding-left:1.3em;">${items.join('')}</ol></details><style>.prose h2[id]{scroll-margin-top:84px}</style>`;
  // place it after the "In short" box, else at the read-more break, else before the first heading
  const inShort = out.search(/<strong>(In short|छोटकरीमा)<\/strong>/);
  if (inShort > -1) {
    const end = out.indexOf('</div>', inShort);
    if (end > -1) return out.slice(0, end + 6) + '\n' + toc + out.slice(end + 6);
  }
  const more = out.indexOf('<!--more-->');
  if (more > -1) return out.slice(0, more + 11) + '\n' + toc + out.slice(more + 11);
  const h = out.search(/<h2[\s>]/i);
  return out.slice(0, h) + toc + '\n' + out.slice(h);
}
