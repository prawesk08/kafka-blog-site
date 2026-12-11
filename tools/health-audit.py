#!/usr/bin/env python3
"""Weekly health check for www.kafka.blog (read-only; standard library only).

    python3 -I tools/health-audit.py                 -> markdown report on stdout
    python3 -I tools/health-audit.py --json out.json -> also save the numbers, for comparing with the next run

It never changes anything. It reads the public site, its feeds and sitemaps, the narration manifest,
the podcast feeds, and checks every page for the basics search engines need.
Exit code: 0 = no problems, 1 = problems found (listed under "Problems").
"""
import concurrent.futures as cf
import html
import json
import re
import ssl
import sys
import urllib.error
import urllib.request
import xml.etree.ElementTree as ET
from collections import Counter

SITE = 'https://www.kafka.blog'
AUDIO = 'https://audio.kafka.blog'
UA = 'kafka-health-audit/1 (+https://www.kafka.blog/)'
WORKERS = 6


def _opener(follow=True):
    ctx = ssl.create_default_context()
    try:
        ctx.load_verify_locations('/root/.ccr/ca-bundle.crt')  # cloud sessions re-sign TLS through a proxy
    except OSError:
        pass
    hs = [urllib.request.HTTPSHandler(context=ctx)]
    if not follow:
        class NoRedirect(urllib.request.HTTPRedirectHandler):
            def redirect_request(self, *a, **k):
                return None
        hs.append(NoRedirect())
    return urllib.request.build_opener(*hs)


OP, OP_NR = _opener(), _opener(False)


def get(url, head=False, follow=True, timeout=40):
    req = urllib.request.Request(url, method='HEAD' if head else 'GET', headers={'User-Agent': UA, 'Accept-Encoding': 'identity'})
    try:
        with (OP if follow else OP_NR).open(req, timeout=timeout) as r:
            return r.status, {k.lower(): v for k, v in r.headers.items()}, (b'' if head else r.read())
    except urllib.error.HTTPError as e:
        return e.code, {k.lower(): v for k, v in e.headers.items()}, b''
    except Exception as e:  # network error: report as status 0
        return 0, {}, str(e).encode()


def pmap(fn, items):
    with cf.ThreadPoolExecutor(WORKERS) as ex:
        return list(ex.map(fn, items))


def path_of(u):
    return re.sub(r'^https?://[^/]+', '', u)


def attr(tag_re, name, text):
    """Value of attribute `name` in the first tag matching tag_re (either quote style, any attribute order)."""
    m = re.search(tag_re, text, re.I)
    if not m:
        return None
    a = re.search(r'\b' + name + r'\s*=\s*("([^"]*)"|\'([^\']*)\')', m.group(0), re.I)
    return html.unescape(a.group(2) if a.group(2) is not None else a.group(3)).strip() if a else None


def main():
    problems, notes, data = [], [], {}

    # 1. posts (feed) and sitemaps
    posts = {}
    start = 1
    while True:
        s, _, b = get(f'{SITE}/feeds/posts/default?alt=json&start-index={start}&max-results=50')
        if s != 200:
            problems.append(f'Post feed returned HTTP {s}')
            break
        entries = json.loads(b)['feed'].get('entry', [])
        for e in entries:
            u = next(l['href'] for l in e['link'] if l['rel'] == 'alternate')
            posts[path_of(u)] = {'title': e['title']['$t'], 'labels': [c['term'] for c in e.get('category', [])]}
        if len(entries) < 50:
            break
        start += 50
    sitemap_urls = []
    for sm in ('sitemap.xml', 'sitemap-pages.xml'):
        s, _, b = get(f'{SITE}/{sm}')
        if s != 200:
            problems.append(f'/{sm} returned HTTP {s}')
            continue
        sitemap_urls += re.findall(r'<loc>([^<]+)</loc>', b.decode())
    post_sm = {path_of(u) for u in sitemap_urls if re.match(r'/\d{4}/', path_of(u))}
    data.update(posts=len(posts), sitemap_urls=len(sitemap_urls))
    if set(posts) - post_sm:
        problems.append(f'{len(set(posts) - post_sm)} posts missing from sitemap.xml: {sorted(set(posts) - post_sm)[:5]}')
    if post_sm - set(posts):
        problems.append(f'{len(post_sm - set(posts))} sitemap posts not in the feed: {sorted(post_sm - set(posts))[:5]}')

    # 2. every page in the sitemaps
    def scan(u):
        s, h, b = get(u)
        t = b.decode('utf8', 'replace')
        r = {'u': path_of(u), 's': s, 'kb': len(b) // 1024}
        if s != 200:
            return r
        m = re.search(r'<title>(.*?)</title>', t, re.S)
        r['title'] = html.unescape(m.group(1)).strip() if m else ''
        r['desc'] = attr(r'<meta\b[^>]*\bname\s*=\s*["\']description["\'][^>]*>', 'content', t) or ''
        r['canon'] = attr(r'<link\b[^>]*\brel\s*=\s*["\']canonical["\'][^>]*>', 'href', t) or ''
        r['og'] = bool(re.search(r'property\s*=\s*["\']og:image["\']', t))
        r['h1'] = len(re.findall(r'<h1[\s>]', t))
        r['noindex'] = bool(re.search(r'<meta\b[^>]*name\s*=\s*["\']robots["\'][^>]*noindex', t, re.I)) or 'noindex' in h.get('x-robots-tag', '')
        r['hreflang'] = len(re.findall(r'hreflang\s*=', t))
        types, bad = [], 0
        for blk in re.findall(r'<script[^>]*application/ld\+json[^>]*>(.*?)</script>', t, re.S):
            try:
                d = json.loads(re.sub(r'^\s*//<!\[CDATA\[|//\]\]>\s*$', '', blk.strip()))
                types.append(d.get('@type') or ('graph' if '@graph' in d else '?'))
            except Exception:
                bad += 1
        r['ld'], r['ldbad'] = types, bad
        body = re.sub(r'<(script|template)\b.*?</\1>', '', t, flags=re.S)
        r['links'] = sorted({l for l in re.findall(r'href=["\'](https://www\.kafka\.blog/[^"\'#?]+)', body)} |
                            {SITE + l for l in re.findall(r'href=["\'](/(?:\d{4}|p|search/label)/[^"\'#?]+)', body)})
        return r

    pages = pmap(scan, sitemap_urls)
    ok = [p for p in pages if p['s'] == 200]
    for p in pages:
        if p['s'] != 200:
            problems.append(f"Sitemap URL {p['u']} returned HTTP {p['s']}")
    is_post = lambda p: re.match(r'/\d{4}/', p['u'])

    def flag(label, cond, severe=True):
        hits = [p['u'] for p in ok if cond(p)]
        if hits:
            (problems if severe else notes).append(f'{label}: {len(hits)} ({", ".join(hits[:4])}{" ..." if len(hits) > 4 else ""})')
        return len(hits)

    flag('Pages without a title', lambda p: not p['title'])
    flag('Pages without a meta description', lambda p: not p['desc'])
    flag('Pages without a canonical link', lambda p: not p['canon'])
    flag('Canonical pointing elsewhere', lambda p: p['canon'] and path_of(p['canon']) not in (p['u'], p['u'].rstrip('/')))
    flag('Pages set to noindex', lambda p: p['noindex'])
    flag('Pages without exactly one h1', lambda p: p['h1'] != 1)
    flag('Pages without og:image', lambda p: not p['og'])
    flag('Pages with invalid JSON-LD', lambda p: p['ldbad'] > 0)
    flag('Posts without BlogPosting JSON-LD', lambda p: is_post(p) and 'BlogPosting' not in p['ld'])
    flag('Titles over 70 characters', lambda p: len(p['title']) > 70, severe=False)
    flag('Descriptions over 165 characters', lambda p: len(p['desc']) > 165, severe=False)
    for key in ('title', 'desc'):
        dup = [v for v, n in Counter(p[key] for p in ok if p[key]).items() if n > 1]
        if dup:
            notes.append(f'Duplicate {key}s: {len(dup)} (e.g. "{dup[0][:60]}")')
    sizes = sorted(p['kb'] for p in ok)
    data.update(pages_ok=len(ok), page_kb_median=sizes[len(sizes) // 2] if sizes else 0, page_kb_max=sizes[-1] if sizes else 0)

    # 3. internal links not already covered by the sitemap
    known = {SITE + p['u'] for p in ok}
    extra = sorted({l for p in ok for l in p['links']} - known)
    for u, s in pmap(lambda u: (u, get(u)[0]), extra):
        if s != 200:
            problems.append(f'Broken internal link ({s}): {path_of(u)}')
    data['internal_links_checked'] = len(extra)

    # 4. narration manifest and audio files
    s, h, b = get(f'{AUDIO}/manifest.json')
    if s != 200:
        problems.append(f'Narration manifest returned HTTP {s}')
        man = {}
    else:
        man = json.loads(b)
    missing = [p for p in posts if p not in man]
    orphan = [k for k in man if k not in posts]
    files = sorted({v[k] for v in man.values() for k in ('f', 'm') if v.get(k)})
    unversioned = [f for f in files if '?v=' not in f]
    bad_audio = [(f, st) for f, st in pmap(lambda f: (f, get(f'{AUDIO}/{f.lstrip("/")}', head=True)[0]), files) if st != 200]
    data.update(narrated=len(man), audio_files=len(files), posts_without_audio=len(missing))
    if missing:
        notes.append(f'Posts without narration: {len(missing)} ({", ".join(missing[:4])})')
    if orphan:
        problems.append(f'Manifest entries for posts that no longer exist: {len(orphan)} ({", ".join(orphan[:4])})')
    if unversioned:
        problems.append(f'Audio links without ?v= (listeners may get a stale cached file): {len(unversioned)}')
    for f, st in bad_audio:
        problems.append(f'Audio file HTTP {st}: {f}')

    # 5. podcast feeds
    items = 0
    for feed in ('podcast-en.xml', 'podcast-ne.xml'):
        s, _, b = get(f'{AUDIO}/{feed}')
        if s != 200:
            problems.append(f'{feed} returned HTTP {s}')
            continue
        try:
            ch = ET.fromstring(b).find('channel')
            its = ch.findall('item')
            items += len(its)
            nolen = sum(1 for i in its if i.find('enclosure') is None or not i.find('enclosure').get('length'))
            if nolen:
                problems.append(f'{feed}: {nolen} episodes without an enclosure length')
        except ET.ParseError as e:
            problems.append(f'{feed} is not valid XML: {e}')
    data['podcast_episodes'] = items
    if man and items != len(man):
        notes.append(f'Podcast episodes ({items}) differ from narrated posts ({len(man)})')

    # 6. redirects, headers, robots
    checks = [
        ('https://kafka.blog/', 301, SITE + '/'),
        (SITE + '/?m=1', 301, SITE + '/'),
        (SITE + '/atom.xml', 301, None),
    ]
    for u, want, loc in checks:
        s, h, _ = get(u, follow=False)
        if s != want or (loc and h.get('location') != loc):
            problems.append(f'Redirect {u}: got {s} -> {h.get("location")}, expected {want} -> {loc or "any"}')
    s, h, _ = get(SITE + '/')
    if 'strict-transport-security' not in h:
        problems.append('Home page has no Strict-Transport-Security header')
    s, h, _ = get(SITE + '/this-page-should-not-exist-' + 'x' * 8)
    if s != 404:
        problems.append(f'Missing pages return HTTP {s}, not 404')
    s, _, b = get(SITE + '/robots.txt')
    rob = b.decode('utf8', 'replace')
    if s != 200 or 'Sitemap: https://www.kafka.blog/sitemap.xml' not in rob or re.search(r'(?m)^Disallow:\s*/\s*$', rob):
        problems.append('robots.txt is missing, blocks the site, or lost its sitemap line')

    # report
    print('# kafka.blog health check\n')
    print('| Check | Result |\n|---|---|')
    for k, v in data.items():
        print(f'| {k.replace("_", " ")} | {v} |')
    print(f'\n## Problems ({len(problems)})')
    print('\n'.join(f'- {p}' for p in problems) or '- none')
    print(f'\n## Notes ({len(notes)})')
    print('\n'.join(f'- {n}' for n in notes) or '- none')
    if '--json' in sys.argv:
        out = sys.argv[sys.argv.index('--json') + 1]
        with open(out, 'w') as f:
            json.dump({'data': data, 'problems': problems, 'notes': notes}, f, ensure_ascii=False, indent=1)
    return 1 if problems else 0


if __name__ == '__main__':
    sys.exit(main())
