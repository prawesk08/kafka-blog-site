#!/usr/bin/env python3
"""One page per author (Books), director (Movies) and creator (Series), made from the book, film and show pages
already on the site, and links from those pages and shelves back to them. A person with work on more than one shelf
gets one page that lists all of it. Bios are in tools/people_bios.py. Idempotent: run again after adding items.
Usage: tools/people_pages.py"""
import re, glob, json, html, os, collections, datetime, sys, urllib.parse

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from people_bios import BIOS
from people_features import feature_parts

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
P = os.path.join(ROOT, 'content', 'pages')
SITE = 'https://www.kafka.blog'
T = lambda s: html.unescape(re.sub(r'<[^>]+>', '', s)).strip()
A = lambda s: html.escape(s, quote=True)

KIND = {  # item kind -> (credit label on the page, role word, prefix, shelf page, shelf name, list heading)
    'book': ('Author', 'Author', 'author', '/p/books.html', 'Books', 'Books on my shelf'),
    'movie': ('Directed by', 'Director', 'director', '/p/movies.html', 'Movies', 'Films on my shelf'),
    'show': ('Created by', 'Creator', 'creator', '/p/series.html', 'Series', 'Series on my shelf'),
}
ALIAS = {'Dha. Cha. Gotame': 'Dhanush Chandra Gautam', 'Mike Gunton': 'Michael Gunton', 'Joseph E. Schwartzberg (ed.)': 'Joseph E. Schwartzberg'}
NOT_PEOPLE = {'Netflix'}
SHE = {'Anaïs Nin', 'Arundhati Roy', 'Chimamanda Ngozi Adichie', 'Edith Wharton', 'Emily Brontë', 'Han Kang', 'Jane Austen', 'Louisa May Alcott',
       'Mary Shelley', 'Parijat', 'Sylvia Plath', 'Virginia Woolf', 'Amy Sherman-Palladino', 'Ann Druyan', 'Brit Marling', 'Isabelle Clarke',
       'Lynn Novick', 'Lesley Chilcott', 'Martha Holmes', 'Mary Beard', 'Phoebe Waller-Bridge', 'Rachel Kondo'}
SP = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#1db954"/><path d="M6.5 9.2c3.7-1 7.7-.7 11 1.1M7.2 12.3c3-.8 6.1-.5 8.8 1M7.8 15.2c2.4-.6 4.6-.3 6.7.9" stroke="#fff" stroke-width="1.7" fill="none" stroke-linecap="round"/></svg>'


def names_in(credit):
    """'Ken Burns and Lynn Novick' -> both; drops 'from X's book', '(presenter)', 'executive producers', '(ed.)'."""
    c = re.sub(r',?\s*(adapted\s+)?from\b.*$', '', credit)
    c = re.sub(r',?\s*executive producers?$', '', c)
    c = re.sub(r'\s*\((presenter|ed\.)\)', '', c)
    out = []
    for n in re.split(r',\s*|\s+and\s+', c):
        n = ALIAS.get(n.strip(), n.strip())
        if n and n not in NOT_PEOPLE: out.append(n)
    return out


def slug_of(name, prefix):
    s = urllib.parse.quote(name)  # keep it ascii: strip accents first
    import unicodedata
    a = unicodedata.normalize('NFKD', name).encode('ascii', 'ignore').decode()
    return prefix + '-' + re.sub(r'[^a-z0-9]+', '-', a.lower().replace('&', 'and')).strip('-')


ABBR = re.compile(r'(?:\b(?:Dr|Mr|Mrs|Ms|St|Jr|Sr|Vol|No|vs|ed)|\b[A-Z](?:\.[A-Z])*)\.$')


def sentences(s):
    """Split into sentences, but not after Dr., Jr., E.T., or initials like J. R. R."""
    out, cur = [], ''
    for part in re.split(r'(?<=[.!?])\s+', s or ''):
        cur = f'{cur} {part}' if cur else part
        if not ABBR.search(cur) and (part[:1].isupper() or True):
            out.append(cur); cur = ''
    if cur: out.append(cur)
    # a piece that starts lower-case belongs to the one before it
    merged = []
    for x in out:
        if merged and x[:1].islower(): merged[-1] += ' ' + x
        else: merged.append(x)
    return merged


def first_sentence(s):
    return sentences(s)[0] if s else ''


def ad_year(y):
    m = re.search(r'\d{4}', y or '')
    if not m: return '9999'
    v = int(m.group(0))
    if re.search(r'\bBS\b|वि\.?\s*सं', y) or v > 2030: v -= 57  # Bikram Sambat runs 56-57 years ahead
    return str(v)


def read_items():
    items = []
    for kind, (label, *_r) in KIND.items():
        for f in sorted(glob.glob(os.path.join(P, f'{kind}-*.html'))):
            s = open(f, encoding='utf-8').read()
            m = re.search(r'<dt>%s</dt><dd>(.*?)</dd>' % re.escape(label), s)
            if not m: continue
            credit = T(m.group(1))
            name = json.loads('"' + re.search(r'"name": "((?:[^"\\]|\\.)*)"', s).group(1) + '"')
            yr = re.search(r'<dt>(?:Published|Year|Years)</dt><dd>(.*?)</dd>', s)
            img = re.search(r'<header class="kpg-top"><img src="([^"]+)"', s)
            like = re.search(r'<aside class="kpg-like"><h2>Why I like it</h2><p>(.*?)</p>', s, re.S)
            lead = re.search(r'<p class="kpg-lead">(.*?)</p>', s, re.S)
            note = T(like.group(1)) if like else ''
            if not note or re.search(r'note coming soon', note, re.I): note = T(lead.group(1)) if lead else ''
            pm = re.search(r'<ul class="kpg-pills">(.*?)</ul>', s)
            ac = re.search(r'<div class="kpg[^"]*" style="(--ac:[^"]+)"', s)
            feats = re.findall(r'<a class="kpg-feat" href="([^"]+)"><span class="kf-k">([^<]*)</span><span class="kf-t">([^<]*)</span><span class="kf-d">([^<]*)</span>', s)
            y = T(yr.group(1)) if yr else ''
            items.append(dict(file=f, kind=kind, path='/p/' + os.path.basename(f), name=name, credit=credit, people=names_in(credit),
                              year=y, sortyear=ad_year(y),
                              img=img.group(1) if img else '', note=first_sentence(note),
                              pills=[T(p) for p in re.findall(r'<li>(.*?)</li>', pm.group(1))] if pm else [],
                              ac=ac.group(1) if ac else '', feats=feats))
    return items


def plan(items):
    by = collections.defaultdict(list)
    for x in items:
        for n in x['people']: by[n].append(x)
    pages = {}
    for n, xs in by.items():
        kinds = collections.Counter(x['kind'] for x in xs)
        main = max(kinds, key=lambda k: (kinds[k], {'book': 3, 'movie': 2, 'show': 1}[k]))
        pages[n] = dict(name=n, items=xs, main=main, slug=slug_of(n, KIND[main][2]), kinds=kinds)
    return pages


def page(pp, order, idx, now):
    n, xs, main = pp['name'], pp['items'], pp['main']
    bio = BIOS.get(n)
    if not bio: raise SystemExit('No bio for ' + n)
    lived, origin, who = bio
    url = f"{SITE}/p/{pp['slug']}.html"
    roles = [KIND[k][1] for k in ('book', 'movie', 'show') if k in pp['kinds']]
    role = ' · '.join(roles)
    shelf, shelfname = KIND[main][3], KIND[main][4]
    groups = [(k, sorted([x for x in xs if x['kind'] == k], key=lambda x: (x['sortyear'], x['name']))) for k in ('book', 'movie', 'show')]
    groups = [(k, g) for k, g in groups if g]
    allx = [x for _, g in groups for x in g]
    cover = next((x for x in allx if x['img']), None)
    ac = next((x['ac'] for x in allx if x['ac']), '--ac:#2b2a26;--ac2:#b8904a')
    noun = {'book': ('book', 'books'), 'movie': ('film', 'films'), 'show': ('series', 'series')}
    count = ', '.join(f"{len(g)} {noun[k][0] if len(g) == 1 else noun[k][1]}" for k, g in groups)
    yrs = sorted(x['sortyear'] for x in allx if x['sortyear'] != '9999')
    span = (yrs[0] if yrs[0] == yrs[-1] else f'{yrs[0]}–{yrs[-1]}') if yrs else ''
    tags = [t for t, _ in collections.Counter(p for x in allx for p in x['pills'] if not re.fullmatch(r"\d{4}s|\d{4}|Nepali|English", p) and not set(p.lower().split()) & set(n.lower().split())).most_common(4)]

    def li(x):
        co = [p for p in x['people'] if p != n]
        withs = f' <span class="kpg-meta">with {A(", ".join(co))}</span>' if co and x['kind'] == 'show' else ''
        yr = f' <span class="kpg-meta">({A(x["year"])})</span>' if x['year'] else ''
        note = f' — {A(x["note"])}' if x['note'] else ''
        return f'<li><a href="{x["path"]}"><b>{A(x["name"])}</b></a>{yr}{withs}{note}</li>'

    facts = []
    if lived: facts.append(('Lived' if '–' in lived else 'Born', lived.replace('born ', ''), ''))
    if origin: facts.append(('From', origin, ''))
    facts.append(('Known here as', role, 's' if len(facts) % 2 == 0 else ''))
    if span: facts.append(('On my shelf', f'{count}, {span}', 'w'))
    dl = ''.join(f'<div{f" class=\"{c}\"" if c else ""}><dt>{k}</dt><dd>{A(v)}</dd></div>' for k, v, c in facts)

    feats = {}
    for x in allx:
        for h, k, t, d in x['feats']: feats.setdefault(h, (k, t, d))
    featsh = ''.join(f'<a class="kpg-feat" href="{h}"><span class="kf-k">{k}</span><span class="kf-t">{t}</span><span class="kf-d">{d}</span><span class="kf-b">Read it ›</span></a>' for h, (k, t, d) in feats.items())

    # search text: as much of the bio as fits, plus what is on the shelf
    titles = [x['name'] for x in allx]
    rolew = {'book': 'books', 'movie': 'films', 'show': 'series'}
    sents = sentences(who)
    shelfs = [f"{titles[0]} is on my shelf."] if len(allx) == 1 else [f"On my shelf: {', '.join(titles[:3])}.", f"On my shelf: {', '.join(titles[:2])}.", f"{count} on my shelf."]
    desc = None
    for k in range(len(sents), 0, -1):
        for sh in shelfs:
            c = f"{n}: {' '.join(sents[:k])} {sh}"
            if len(c) <= 158: desc = c; break
        if desc: break
    if not desc:
        for k in range(len(sents), 0, -1):
            c = f"{n}: {' '.join(sents[:k])}"
            if len(c) <= 158: desc = c; break
    if not desc:  # one long first sentence: keep its first clauses
        s1 = sents[0].rstrip('.')
        cuts = [m.start() for m in re.finditer(r'(?<=[a-z])[:;] | who | whose |, including |, which |, and ', s1)]
        for c in reversed(cuts):
            for sh in shelfs + ['']:
                d = f"{n}: {s1[:c].rstrip(',;: ')}. {sh}".strip()
                if c >= 12 and len(d) <= 158: desc = d; break
            if desc: break
    if not desc: desc = f"{n}: {shelfs[0] if len(shelfs[0]) < 140 else shelfs[-1]}"
    what = titles[0] if len(allx) == 1 else 'Best ' + ('Books' if main == 'book' and len(groups) == 1 else 'Films' if main == 'movie' and len(groups) == 1 else 'Series' if len(groups) == 1 else 'Work')
    seo = f"{n}: {what} | Kafkaintherun"
    if len(seo) > 72: seo = f"{n} | Kafkaintherun"
    tags = tags
    kws = [n] + [f"{n} {rolew[k]}" for k, _ in groups] + ([f"best {n} {rolew[main]}"] if len(allx) > 1 else []) + titles[:6] + tags[:2] + ([origin.split(',')[-1].strip() + ' ' + {'book': 'writers', 'movie': 'film directors', 'show': 'television'}[main]] if origin else [])
    seen = set(); kws = [k for k in kws if not (k.lower() in seen or seen.add(k.lower()))]

    ld_item = {'@type': 'Person', '@id': url + '#person', 'name': n, 'url': url, 'description': who, 'jobTitle': role}
    if origin and lived and not lived.startswith('born '): ld_item['birthDate'] = lived.split('–')[0]; ld_item['deathDate'] = lived.split('–')[1]
    elif lived.startswith('born '): ld_item['birthDate'] = lived[5:]
    if origin: ld_item['birthPlace' if lived else 'homeLocation'] = {'@type': 'Place', 'name': origin}
    works = []
    for x in allx:
        t = {'book': 'Book', 'movie': 'Movie', 'show': 'TVSeries'}[x['kind']]
        w = {'@type': t, 'name': x['name'], 'url': SITE + x['path']}
        if x['sortyear'] != '9999': w['datePublished' if t != 'TVSeries' else 'startDate'] = x['sortyear']
        works.append(w)
    ld_item['subjectOf' if False else 'workExample'] = works
    ld = {'@context': 'https://schema.org', '@graph': [ld_item, {'@type': 'BreadcrumbList', 'itemListElement': [
        {'@type': 'ListItem', 'position': 1, 'name': 'Home', 'item': SITE + '/'},
        {'@type': 'ListItem', 'position': 2, 'name': shelfname, 'item': SITE + shelf},
        {'@type': 'ListItem', 'position': 3, 'name': n, 'item': url}]}]}

    prev, nxt = order[idx - 1], order[(idx + 1) % len(order)]
    pron = 'she' if n in SHE else 'he'
    body = [f'<div class="kpg kpg-person" style="{ac}">',
            f'<a class="kpg-back" href="{shelf}">‹ All {shelfname.lower()}</a>',
            '<header class="kpg-top">' + (f'<img src="{A(cover["img"])}" alt="{A(cover["name"])} cover, by {A(n)}" loading="lazy" referrerpolicy="no-referrer">' if cover else '') +
            f'<div><p class="kpg-tag">{A(role)}</p><p class="kpg-sub">{A(" · ".join(v for v in (origin, lived) if v)) or A(role)}</p>' +
            ('<ul class="kpg-pills">' + ''.join(f'<li>{A(t)}</li>' for t in tags[:4]) + '</ul>' if tags else '') +
            '<p class="kpg-stats">' + ''.join(f'<span>{len(g)} {noun[k][0] if len(g) == 1 else noun[k][1]}</span>' for k, g in groups) + (f'<span>{span}</span>' if span else '') + '</p></div></header>',
            f'<dl class="kpg-facts">{dl}</dl>',
            f'<h2>Who {pron} is</h2><p class="kpg-lead">{A(who)}</p>' if not lived or lived.startswith('born') else f'<h2>Who {pron} was</h2><p class="kpg-lead">{A(who)}</p>']
    story, quotes, after = feature_parts(n, 'her' if n in SHE else 'his')
    if story: body.append(story)
    if quotes: body.append(quotes)
    for k, g in groups:
        body.append(f'<h2>{KIND[k][5]}</h2><ul class="kpg-songs">{"".join(li(x) for x in g)}</ul>')
    if after: body.append(after)
    if featsh: body.append(f'<h2>From my own pages</h2>{featsh}')
    body.append(f'<nav class="kpg-next"><a href="/p/{prev["slug"]}.html">‹ {A(prev["name"])}</a><a href="/p/{nxt["slug"]}.html">{A(nxt["name"])} ›</a></nav>')
    body.append('<script type="application/ld+json">' + json.dumps(ld, ensure_ascii=False) + '</script>')
    body.append('</div>')

    f = os.path.join(P, pp['slug'] + '.html')
    date = now
    if os.path.exists(f):
        m = re.search(r"^date: '([^']+)'", open(f, encoding='utf-8').read(), re.M); date = m.group(1) if m else now
    fm = ['---', f'title: {json.dumps(n, ensure_ascii=False)}', f"date: '{date}'", f"updated: '{now}'", 'labels: []',
          f'description: {json.dumps(desc, ensure_ascii=False)}', f'seo_title: {json.dumps(seo, ensure_ascii=False)}',
          f'social: {json.dumps(desc, ensure_ascii=False)}', f'keywords: {json.dumps(kws, ensure_ascii=False)}', '---']
    new = '\n'.join(fm) + '\n' + '\n'.join(body) + '\n'
    if os.path.exists(f):
        old = open(f, encoding='utf-8').read()
        if re.sub(r"^updated: .*$", '', old, flags=re.M) == re.sub(r"^updated: .*$", '', new, flags=re.M): return False
    open(f, 'w', encoding='utf-8').write(new)
    return True


def link_back(items, pages):
    """The credit on each book, film and show page links each person to their page; header line too for books and films."""
    n = 0
    for x in items:
        s = open(x['file'], encoding='utf-8').read(); o = s
        label = KIND[x['kind']][0]
        m = re.search(r'(<dt>%s</dt><dd>)(.*?)(</dd>)' % re.escape(label), s)
        if m and '<a ' not in m.group(2):
            dd = m.group(2)
            for p in sorted(x['people'], key=len, reverse=True):
                raw = [k for k, v in ALIAS.items() if v == p] + [p]
                for r in raw:
                    for form in {html.escape(r, quote=False), r}:
                        if form in dd:
                            dd = dd.replace(form, f'<a href="/p/{pages[p]["slug"]}.html">{form}</a>', 1); break
                    else: continue
                    break
            s = s[:m.start()] + m.group(1) + dd + m.group(3) + s[m.end():]
        if x['kind'] in ('book', 'movie') and len(x['people']) == 1:
            p = x['people'][0]; href = f'/p/{pages[p]["slug"]}.html'
            for form in {html.escape(x['credit'], quote=False), x['credit']}:
                s = s.replace(f'<p class="kpg-sub">{form} · ', f'<p class="kpg-sub"><a href="{href}">{form}</a> · ', 1)
                s = s.replace(f'<p class="kpg-sub">{form}</p>', f'<p class="kpg-sub"><a href="{href}">{form}</a></p>', 1)
        # structured data: the person node gets the page's address
        for p in x['people']:
            u = f'{SITE}/p/{pages[p]["slug"]}.html'
            if u not in s:
                s = s.replace(f'{{"@type": "Person", "name": {json.dumps(p, ensure_ascii=False)}}}', f'{{"@type": "Person", "name": {json.dumps(p, ensure_ascii=False)}, "url": "{u}"}}', 1)
        if s != o: open(x['file'], 'w', encoding='utf-8').write(s); n += 1
    return n


CSS = ("html body .kafka-list[data-list] details.kafka-list-people{margin:2px 0 22px!important;text-align:left!important;hyphens:none!important;word-spacing:normal!important;font:500 12.5px/2 Inter,system-ui,sans-serif!important;color:#8a8478!important}"
       "html body .kafka-list[data-list] details.kafka-list-people>summary{cursor:pointer;font-weight:600;color:#4a453d;list-style:revert}"
       "html body .kafka-list[data-list] details.kafka-list-people a{color:#4a453d!important;text-decoration:none!important;border-bottom:1px solid rgba(184,144,74,.45);white-space:nowrap}"
       "html body .kafka-list[data-list] details.kafka-list-people a:hover{color:#1a1a18!important;border-bottom-color:#b8904a}")


def shelf_links(pages):
    out = []
    for kind, (_l, role, _p, shelf, shelfname, _h) in KIND.items():
        f = os.path.join(ROOT, 'content', shelf.lstrip('/').replace('p/', 'pages/')); s = open(f, encoding='utf-8').read(); o = s
        ppl = sorted([p for p in pages.values() if any(x['kind'] == kind for x in p['items'])], key=lambda p: p['name'].split()[-1].lower())
        word = {'book': 'authors', 'movie': 'directors', 'show': 'creators'}[kind]
        row = f'<details class="kafka-list-people" data-people><summary>All {len(ppl)} {word}</summary>' + ' · '.join(f'<a href="/p/{p["slug"]}.html">{A(p["name"])}</a>' for p in ppl) + '</details>'
        s = re.sub(r'\n?  <details class="kafka-list-people" data-people>.*?</details>', '', s)
        s = re.sub(r'(<p class="kafka-list-intro">.*?</p>)', lambda m: m.group(1) + '\n  ' + row, s, count=1)
        s = re.sub(r'\n*/\* people links \*/[^\n]*\n(?=</style>)', '\n', s, count=1)
        s = s.replace('</style>', '/* people links */' + CSS + '\n</style>', 1)
        if s != o: open(f, 'w', encoding='utf-8').write(s); out.append(shelfname)
    return out


if __name__ == '__main__':
    items = read_items()
    pages = plan(items)
    missing = sorted(n for n in pages if n not in BIOS)
    if missing: raise SystemExit('No bio for: ' + ', '.join(missing))
    order = sorted(pages.values(), key=lambda p: (p['main'] != 'book', p['main'] != 'movie', p['name'].split()[-1].lower()))
    now = datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%S.000Z')
    made = sum(page(p, order, i, now) for i, p in enumerate(order))
    print(f'{len(pages)} people ({collections.Counter(p["main"] for p in pages.values())}), {made} pages written, '
          f'{link_back(items, pages)} item pages linked, shelves updated: {shelf_links(pages)}')
