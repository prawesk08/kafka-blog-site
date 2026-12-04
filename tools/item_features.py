"""Write fuller features into the shelf item pages (books, films, series, albums, songs).

Each module in tools/items/*.py defines ITEMS = {page_stem: dict(...)} with any of:
  story   [(heading, [paragraphs])]   -> h2 sections right after the lead
  bits    [str]                       -> replaces the Tidbits list
  quotes  [(text, source[, url])]     -> replaces "Lines worth keeping"; [] removes it
  said    [(text, who, url)]          -> "What people said about it"
Idempotent: generated blocks sit between <!--st--> / <!--sd--> markers.
Run: python3 tools/item_features.py
"""
import glob, html, importlib.util, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PAGES = os.path.join(ROOT, 'content', 'pages')


def load():
    items = {}
    for f in sorted(glob.glob(os.path.join(ROOT, 'tools', 'items', '*.py'))):
        spec = importlib.util.spec_from_file_location(os.path.basename(f)[:-3], f)
        m = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(m)
        for k, v in m.ITEMS.items():
            assert k not in items, k
            items[k] = v
    return items


def e(s):
    return html.escape(s, quote=False)


def link(text, url):
    return f'<a href="{e(url)}" target="_blank" rel="noopener">{e(text)}</a>' if url else e(text)


def quote_block(q):
    text, src = q[0], q[1]
    url = q[2] if len(q) > 2 else None
    return f'<blockquote class="kpg-quote">“{e(text)}”</blockquote><p class="kpg-meta">— {link(src, url)}</p>'


def apply(stem, d):
    path = os.path.join(PAGES, stem + '.html')
    s = open(path, encoding='utf-8').read()
    o = s
    # story sections after the lead
    s = re.sub(r'<!--st-->.*?<!--/st-->', '', s, flags=re.S)
    if d.get('story'):
        parts = []
        for h, paras in d['story']:
            parts.append(f'<h2>{e(h)}</h2>' + ''.join(f'<p>{e(p)}</p>' for p in paras))
        block = '<!--st-->' + ''.join(parts) + '<!--/st-->'
        s, n = re.subn(r'(<p class="kpg-lead">.*?</p>)', lambda m: m.group(1) + block, s, count=1, flags=re.S)
        assert n == 1, stem
    if 'bits' in d:
        ul = '<ul class="kpg-bits">' + ''.join(f'<li>{e(b)}</li>' for b in d['bits']) + '</ul>'
        if '<h2>Tidbits</h2>' in s:
            s, n = re.subn(r'(<h2>Tidbits</h2>)<ul class="kpg-bits">.*?</ul>', lambda m: m.group(1) + ul, s, count=1, flags=re.S)
            assert n == 1, stem
        else:
            s = s.replace('<!--/st-->', '<!--/st-->\n<h2>Tidbits</h2>' + ul, 1)
    if 'quotes' in d:
        s = re.sub(r'<!--q-->.*?<!--/q-->', '', s, flags=re.S)
        s = re.sub(r'<h2>Lines worth keeping</h2>.*?(?=\n)', '', s, count=1)
        s = re.sub(r'\n\n+', '\n', s)
        if d['quotes']:
            block = '<h2>Lines worth keeping</h2>' + ''.join(quote_block(q) for q in d['quotes'])
            s, n = re.subn(r'(<h2>Tidbits</h2><ul class="kpg-bits">.*?</ul>)', lambda m: m.group(1) + '\n' + block, s, count=1, flags=re.S)
            assert n == 1, stem
    s = re.sub(r'\n?<!--sd-->.*?<!--/sd-->', '', s, flags=re.S)
    if d.get('said'):
        block = '<!--sd--><h2>What people said about it</h2>' + ''.join(
            f'<blockquote class="kpg-quote">“{e(t)}”</blockquote><p class="kpg-meta">— {link(w, u)}</p>' for t, w, u in d['said']) + '<!--/sd-->'
        m = re.search(r'(<h2>Lines worth keeping</h2>.*?)(?=\n)', s)
        if m:
            s = s[:m.end()] + '\n' + block + s[m.end():]
        else:
            s, n = re.subn(r'(<h2>Tidbits</h2><ul class="kpg-bits">.*?</ul>)', lambda m: m.group(1) + '\n' + block, s, count=1, flags=re.S)
            assert n == 1, stem
    if s != o:
        open(path, 'w', encoding='utf-8').write(s)
        return True
    return False


if __name__ == '__main__':
    items = load()
    changed = [k for k, v in items.items() if apply(k, v)]
    print(f'{len(items)} items, {len(changed)} pages written')
