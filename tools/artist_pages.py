#!/usr/bin/env python3
"""Make one page per music artist on the Songs shelf (content/pages/artist-<slug>.html) from the song and album
pages already there, and link those pages back to it. Run again after adding songs or albums: idempotent.
Usage: tools/artist_pages.py"""
import sys as _s, os as _o
_s.path.insert(0, _o.path.dirname(_o.path.abspath(__file__)))
from people_features import feature_parts
import re, glob, json, html, os, collections, datetime

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
P = os.path.join(ROOT, 'content', 'pages')
SITE = 'https://www.kafka.blog'
T = lambda s: html.unescape(re.sub(r'<[^>]+>', '', s)).strip()
A = lambda s: html.escape(s, quote=True)

# one artist page can cover more than one billing
MERGE = {'The Jimi Hendrix Experience': 'Jimi Hendrix'}

# Who they are: plain facts (origin, years, members, the record that made them), then one line on why they matter.
# type: MusicGroup for bands, Person for solo artists.
ART = {
 'Bob Dylan': dict(type='Person', origin='Duluth, Minnesota, USA', active='1961–present', genre='folk, folk rock',
   who="Born Robert Zimmerman in 1941 and raised in Hibbing, Minnesota, Dylan arrived in New York's folk scene in 1961. He wrote the protest songs of a generation, then went electric in 1965 and changed what a rock song could say. In 2016 he became the first songwriter awarded the Nobel Prize in Literature.",
   why="No one else made the popular song carry this much poetry, anger and doubt."),
 'Pink Floyd': dict(type='MusicGroup', origin='London, England', active='1965–1995', genre='psychedelic rock, progressive rock',
   members='Syd Barrett, Roger Waters, Nick Mason, Richard Wright, David Gilmour',
   who="Pink Floyd began in London's 1960s underground with Syd Barrett's strange, playful psychedelia. After Barrett left in 1968, David Gilmour joined and Roger Waters became the main writer. The Dark Side of the Moon (1973), Wish You Were Here (1975) and The Wall (1979) are among the best-selling albums ever made.",
   why="They turned the album into one long thought, about time, madness, absence and walls."),
 'The Beatles': dict(type='MusicGroup', origin='Liverpool, England', active='1960–1970', genre='rock, pop rock, psychedelia',
   members='John Lennon, Paul McCartney, George Harrison, Ringo Starr',
   who="Four young men from Liverpool who went from Hamburg clubs to the most famous band in the world within a few years. Between 1963 and 1970 they released twelve studio albums, moving from love songs to Revolver, Sgt. Pepper and Abbey Road. They split in 1970.",
   why="They showed that a pop band could keep growing up in public, album after album."),
 'Led Zeppelin': dict(type='MusicGroup', origin='London, England', active='1968–1980', genre='hard rock, blues rock, folk rock',
   members='Jimmy Page, Robert Plant, John Paul Jones, John Bonham',
   who="Formed by guitarist Jimmy Page in 1968, Led Zeppelin mixed heavy blues with English folk and Eastern modes. Their untitled fourth album (1971) holds Stairway to Heaven. The band ended in 1980 after drummer John Bonham died.",
   why="The loudest band of their time, and often the most delicate."),
 'Joni Mitchell': dict(type='Person', origin='Fort Macleod, Alberta, Canada', active='1964–present', genre='folk, jazz folk',
   who="Born Roberta Joan Anderson in 1943 and raised in Saskatchewan, Mitchell moved from Canadian coffeehouses to Los Angeles' Laurel Canyon. Blue (1971) set the standard for the confessional album. Later records like Court and Spark and Hejira took her deep into jazz, with her own open guitar tunings.",
   why="She wrote about love and freedom more honestly than almost anyone."),
 'David Bowie': dict(type='Person', origin='Brixton, London, England', active='1962–2016', genre='art rock, glam rock',
   who="Born David Jones in 1947, Bowie broke through with Space Oddity in 1969 and kept changing: Ziggy Stardust, the Thin White Duke, the Berlin trilogy with Brian Eno. His last album, Blackstar, came out two days before his death in January 2016.",
   why="He made reinvention itself into an art form."),
 'The Doors': dict(type='MusicGroup', origin='Los Angeles, California, USA', active='1965–1973', genre='psychedelic rock, blues rock',
   members='Jim Morrison, Ray Manzarek, Robby Krieger, John Densmore',
   who="The Doors formed in Los Angeles in 1965, named after Aldous Huxley's The Doors of Perception. Ray Manzarek's organ played the bass lines, and Jim Morrison sang like a poet on the edge. Morrison died in Paris in 1971, aged 27.",
   why="Dark, theatrical rock that still sounds like the end of the night."),
 'Bob Marley & the Wailers': dict(type='MusicGroup', origin='Kingston, Jamaica', active='1963–1981', genre='reggae',
   members='Bob Marley, Peter Tosh, Bunny Wailer, later the Barrett brothers and the I Threes',
   who="The Wailers began in Kingston's Trenchtown in 1963. With Catch a Fire (1973) and Exodus (1977) Bob Marley carried reggae and Rastafari around the world. He died of cancer in 1981, aged 36.",
   why="Songs of love, faith and resistance that still belong to everyone."),
 'Jimi Hendrix': dict(type='Person', origin='Seattle, Washington, USA', active='1963–1970', genre='psychedelic rock, hard rock, blues',
   who="Born in Seattle in 1942, Hendrix found fame in London, where the Jimi Hendrix Experience formed in 1966 with Noel Redding and Mitch Mitchell. In four years he made Are You Experienced, Axis: Bold as Love and Electric Ladyland. He died in London in 1970, aged 27.",
   why="He changed what the electric guitar could do, and nobody has caught up."),
 'Joan Baez': dict(type='Person', origin='Staten Island, New York, USA', active='1958–2019', genre='folk',
   who="Born in 1941, Baez became the voice of the American folk revival after the 1959 Newport Folk Festival. She sang at the 1963 March on Washington and brought a young Bob Dylan to wide audiences. Her singing and her activism were never separate.",
   why="A clear voice used for conscience, again and again."),
 'Metallica': dict(type='MusicGroup', origin='Los Angeles, California, USA', active='1981–present', genre='thrash metal, heavy metal',
   members='James Hetfield, Lars Ulrich, Kirk Hammett, Robert Trujillo (earlier Cliff Burton, Jason Newsted)',
   who="Formed in 1981 by James Hetfield and Lars Ulrich, Metallica led the thrash metal wave with Ride the Lightning and Master of Puppets. The 1991 'Black Album' made them one of the biggest bands in the world.",
   why="Fury with a surprising amount of tenderness underneath."),
 'Jefferson Airplane': dict(type='MusicGroup', origin='San Francisco, California, USA', active='1965–1972', genre='psychedelic rock',
   members='Grace Slick, Marty Balin, Paul Kantner, Jorma Kaukonen, Jack Casady, Spencer Dryden',
   who="Jefferson Airplane were the first San Francisco band to break out nationally. Surrealistic Pillow (1967), with Grace Slick's White Rabbit and Somebody to Love, became the sound of that summer. They played Monterey, Woodstock and Altamont.",
   why="The Summer of Love, with its sharp edges left in."),
 'The Who': dict(type='MusicGroup', origin='London, England', active='1964–present', genre='rock',
   members='Roger Daltrey, Pete Townshend, John Entwistle, Keith Moon',
   who="The Who came out of London's mod scene in 1964, smashing guitars on stage. Pete Townshend wrote My Generation, the rock opera Tommy and Who's Next (1971), where synthesizers met hard rock.",
   why="Loud, clever and furious about growing up."),
 'Amy Winehouse': dict(type='Person', origin='London, England', active='2002–2011', genre='soul, jazz',
   who="Born in 1983 in north London, Winehouse sang jazz and soul with a voice far older than she was. Back to Black (2006), made with Mark Ronson and the Dap-Kings, won five Grammys. She died in 2011, aged 27.",
   why="Heartbreak sung with no protection at all."),
 'Prateek Kuhad': dict(type='Person', origin='Jaipur, India', active='2010s–present', genre='indie folk, Hindi indie',
   who="An Indian singer-songwriter who writes quiet, intimate songs in Hindi and English. His song cold/mess (2018) found listeners far beyond India.",
   why="Small, gentle songs about love that hit hard."),
 'Strings': dict(type='MusicGroup', origin='Karachi, Pakistan', active='1988–2023', genre='Pakistani pop rock',
   members='Bilal Maqsood, Faisal Kapadia',
   who="Strings is a Pakistani pop rock band formed in Karachi in 1988, led for most of its life by Bilal Maqsood and Faisal Kapadia. Duur (2000) brought them back to wide fame, and Najane Kyun was part of the Spider-Man 2 soundtrack in 2004.",
   why="Urdu songs of longing that grew up with a whole generation in South Asia."),
 'Khruangbin': dict(type='MusicGroup', origin='Houston, Texas, USA', active='2009–present', genre='psychedelic funk, instrumental',
   members='Laura Lee, Mark Speer, Donald "DJ" Johnson',
   who="A trio from Houston whose name means 'airplane' in Thai. Their mostly instrumental music draws on 1960s and 70s Thai funk, soul, dub and surf guitar.",
   why="Music for long drives and late evenings, from everywhere at once."),
 'Crosby, Stills, Nash & Young': dict(type='MusicGroup', origin='Los Angeles, California, USA', active='1969–1974 and reunions', genre='folk rock',
   members='David Crosby, Stephen Stills, Graham Nash, Neil Young',
   who="Crosby, Stills and Nash formed in 1968 from the Byrds, Buffalo Springfield and the Hollies; Neil Young joined in 1969, in time for Woodstock. Déjà Vu (1970) and the protest song Ohio followed.",
   why="Four voices in harmony, and a protest song written within days of the Kent State shootings."),
 'Rachana Dahal': dict(type='Person', origin='Nepal', active='2010s–present', genre='Nepali pop',
   who="A Nepali singer-songwriter. Her 2021 album Janmadaag includes Hey Bhagawan, a song that questions faith in the middle of grief.",
   why="Nepali songs that say what is usually left unsaid."),
 'Velvet Revolver': dict(type='MusicGroup', origin='Los Angeles, California, USA', active='2002–2008', genre='hard rock',
   members='Scott Weiland, Slash, Duff McKagan, Matt Sorum, Dave Kushner',
   who="A supergroup formed in 2002 by three former Guns N' Roses members and Stone Temple Pilots singer Scott Weiland. Their first album, Contraband (2004), went to number one in the US, and Slither won a Grammy.",
   why="Guns N' Roses swagger with a darker, older voice."),
 'The Animals': dict(type='MusicGroup', origin='Newcastle upon Tyne, England', active='1963–1969', genre='rhythm and blues, rock',
   members='Eric Burdon, Alan Price, Hilton Valentine, Chas Chandler, John Steel',
   who="The Animals were part of the British Invasion, led by Eric Burdon's deep blues voice. Their 1964 version of the folk song The House of the Rising Sun went to number one in Britain and the US.",
   why="A blues band from the north of England that made an old folk song immortal."),
 'George Harrison': dict(type='Person', origin='Liverpool, England', active='1958–2001', genre='rock',
   who="The Beatles' lead guitarist, born in Liverpool in 1943. He brought Indian music into rock, and after the Beatles split he released the triple album All Things Must Pass (1970). He died in 2001.",
   why="The quiet Beatle, whose songs were often the most spiritual."),
 'Miles Davis': dict(type='Person', origin='Alton, Illinois, USA', active='1944–1991', genre='jazz',
   who="A trumpeter and bandleader born in 1926 who changed jazz again and again, from bebop and cool jazz to modal jazz and fusion. Kind of Blue (1959), with John Coltrane and Bill Evans, is the best-selling jazz album of all time. He died in 1991.",
   why="He played fewer notes than anyone and said more with them."),
 'The Beach Boys': dict(type='MusicGroup', origin='Hawthorne, California, USA', active='1961–present', genre='pop, baroque pop',
   members='Brian Wilson, Mike Love, Carl Wilson, Dennis Wilson, Al Jardine',
   who="Three Wilson brothers, a cousin and a friend from Hawthorne, California, who began with surf songs. Brian Wilson then used the studio as an instrument on Pet Sounds (1966), which pushed the Beatles to make Sgt. Pepper.",
   why="Sunshine harmonies that hide a lot of sadness."),
 'Prince': dict(type='Person', origin='Minneapolis, Minnesota, USA', active='1975–2016', genre='funk, pop, rock',
   who="Born Prince Rogers Nelson in Minneapolis in 1958, he wrote, produced and played most instruments on his own records. Purple Rain (1984), the soundtrack to his film, made him a superstar. He died in 2016.",
   why="A one-man band who could play anything and did."),
 'Fleetwood Mac': dict(type='MusicGroup', origin='London, England', active='1967–present', genre='soft rock, blues rock',
   members='Mick Fleetwood, John McVie, Christine McVie, Lindsey Buckingham, Stevie Nicks',
   who="Fleetwood Mac began as a London blues band in 1967. After Lindsey Buckingham and Stevie Nicks joined in 1974 they made Rumours (1977), written while the band's couples were breaking up, one of the best-selling albums ever.",
   why="Breakup songs, written and sung by the people breaking up."),
}

slug = lambda a: 'artist-' + re.sub(r'[^a-z0-9]+', '-', a.lower().replace('&', 'and')).strip('-')
SP = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#1db954"/><path d="M6.5 9.2c3.7-1 7.7-.7 11 1.1M7.2 12.3c3-.8 6.1-.5 8.8 1M7.8 15.2c2.4-.6 4.6-.3 6.7.9" stroke="#fff" stroke-width="1.7" fill="none" stroke-linecap="round"/></svg>'
AP = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#fa2d48"/><path d="M15.8 6.2v8.1a2.1 2.1 0 1 1-1.3-1.9V8.4l-4.6 1v6.3a2.1 2.1 0 1 1-1.3-1.9V7.9z" fill="#fff"/></svg>'
q = lambda s: re.sub(r'%20', '%20', __import__('urllib.parse').parse.quote(s, safe=''))


def read_items():
    out = []
    for f in sorted(glob.glob(os.path.join(P, 'song-*.html')) + glob.glob(os.path.join(P, 'album-*.html'))):
        n = os.path.basename(f); s = open(f, encoding='utf-8').read()
        kind = n.split('-')[0]
        subm = re.search(r'<p class="kpg-sub">(.*?)</p>', s)
        sub = [T(x) for x in subm.group(1).split(' · ')] if subm else ['']
        fa = re.search(r'<dt>Artist</dt><dd>(.*?)</dd>', s)
        billed = T(fa.group(1)) if fa else sub[0]
        yr = next((x for x in sub if re.fullmatch(r'\d{4}', x)), '')
        if not yr:
            m = re.search(r'<dt>(?:Year|Released)</dt><dd>[^<]*?(\d{4})', s); yr = m.group(1) if m else ''
        name = json.loads('"' + re.search(r'"name": "((?:[^"\\]|\\.)*)"', s).group(1) + '"')
        img = re.search(r'<header class="kpg-top"><img src="([^"]+)"', s)
        like = re.search(r'<aside class="kpg-like"><h2>Why I like it</h2><p>(.*?)</p>', s, re.S)
        pm = re.search(r'<ul class="kpg-pills">(.*?)</ul>', s)
        ac = re.search(r'<div class="kpg[^"]*" style="(--ac:[^"]+)"', s)
        feats = re.findall(r'<a class="kpg-feat" href="([^"]+)"><span class="kf-k">([^<]*)</span><span class="kf-t">([^<]*)</span><span class="kf-d">([^<]*)</span>', s)
        fr = re.search(r'<dt>From</dt><dd>(.*?)</dd>', s)
        out.append(dict(file=f, path='/p/' + n, kind=kind, name=name, billed=billed, artist=MERGE.get(billed, billed),
                        year=yr, img=img.group(1) if img else '', like=T(like.group(1)) if like else '',
                        pills=[T(p) for p in re.findall(r'<li>(.*?)</li>', pm.group(1))] if pm else [],
                        ac=ac.group(1) if ac else '', feats=feats, frm=T(fr.group(1)) if fr else ''))
    return out


def page(a, xs, prev, nxt, now):
    info = ART[a]; s = slug(a); url = f'{SITE}/p/{s}.html'
    albums = sorted([x for x in xs if x['kind'] == 'album'], key=lambda x: (x['year'] or '9999', x['name']))
    songs = sorted([x for x in xs if x['kind'] == 'song'], key=lambda x: (x['year'] or '9999', x['name']))
    cover = next((x for x in albums + songs if x['img']), None)
    ac = next((x['ac'] for x in albums + songs if x['ac']), '--ac:#2b2a26;--ac2:#b8904a')
    yrs = sorted(x['year'] for x in xs if x['year'])
    span = (yrs[0] if yrs[0] == yrs[-1] else f'{yrs[0]}–{yrs[-1]}') if yrs else ''
    tags = [t for t, _ in collections.Counter(p for x in xs for p in x['pills'] if not re.fullmatch(r'\d{4}s', p)).most_common(3)]
    decades = sorted({p for x in xs for p in x['pills'] if re.fullmatch(r'\d{4}s', p)})
    n_s, n_a = len(songs), len(albums)
    count = ', '.join(([f'{n_a} album' + ('s' if n_a > 1 else '')] if n_a else []) + ([f'{n_s} song' + ('s' if n_s > 1 else '')] if n_s else []))

    def li(x):
        first = re.split(r'(?<=[.!?])\s', x['like'])[0] if x['like'] else ''
        note = f' — {A(first)}' if first else ''
        yr = f' <span class="kpg-meta">({x["year"]})</span>' if x['year'] else ''
        return f'<li><a href="{x["path"]}"><b>{A(x["name"])}</b></a>{yr}{note}</li>'

    facts = [('Origin', info['origin'], ''), ('Active', info['active'], ''), ('Genre', info['genre'], 's')]
    if info.get('members'): facts.append(('Members', info['members'], 'w'))
    if span: facts.append(('On my shelf', f'{count}, {span}', 'w'))
    dl = ''.join(f'<div{f" class=\"{c}\"" if c else ""}><dt>{k}</dt><dd>{A(v)}</dd></div>' for k, v, c in facts)

    feats = {}
    for x in xs:
        for h, k, t, d in x['feats']: feats.setdefault(h, (k, t, d))
    featsh = ''.join(f'<a class="kpg-feat" href="{h}"><span class="kf-k">{k}</span><span class="kf-t">{t}</span><span class="kf-d">{d}</span><span class="kf-b">Read it ›</span></a>' for h, (k, t, d) in feats.items())

    picks = albums + sorted(songs, key=lambda x: -len(x['like']))
    place = info['origin'].split(',')[-1].strip() if info['origin'].count(',') else info['origin']
    lead = f"{a}, {info['genre'].split(',')[0].strip()} from {place}"
    if len(xs) == 1:
        x = xs[0]; mine = f"{x['name']} ({x['year']}) is on my shelf" if x['year'] else f"{x['name']} is on my shelf"
        cands = [f"{lead}. {mine}. {info['why']}", f"{a}: {mine}. {info['why']}"]
    else:
        top = ', '.join(x['name'] for x in picks[:3]); top2 = ', '.join(x['name'] for x in picks[:2])
        cands = [f"{lead}: {count} on my shelf, including {top}. {info['why']}", f"{lead}: {count} on my shelf, including {top2}. {info['why']}",
                 f"{a}: {count} on my shelf, including {top2}. {info['why']}", f"{lead}: {count} on my shelf. {info['why']}", f"{a}: {count} on my shelf. {info['why']}"]
    desc = next((c for c in cands if len(c) <= 158), cands[-1][:155].rsplit(' ', 1)[0] + '…')
    kws = [a, f'{a} songs', f'best {a} songs'] + ([f'{a} albums'] if n_a else []) + [x['name'] for x in (albums + songs)[:6]] + [g.strip() for g in info['genre'].split(',')][:2] + [info['origin'].split(',')[0] + ' music']
    seen = set(); kws = [k for k in kws if not (k.lower() in seen or seen.add(k.lower()))]
    ptype = info['type']
    ld = {'@context': 'https://schema.org', '@graph': [
        {'@type': ptype, '@id': url + '#artist', 'name': a, 'url': url, 'description': info['who'], 'genre': [g.strip() for g in info['genre'].split(',')],
         **({'foundingLocation' if ptype == 'MusicGroup' else 'birthPlace': {'@type': 'Place', 'name': info['origin']}}),
         **({'member': [{'@type': 'Person', 'name': m.strip()} for m in re.sub(r'\(.*?\)|later ', '', info['members']).split(',') if m.strip() and ' the ' not in m]} if info.get('members') else {}),
         **({'album': [{'@type': 'MusicAlbum', 'name': x['name'], 'url': SITE + x['path'], **({'datePublished': x['year']} if x['year'] else {})} for x in albums]} if albums else {}),
         **({'track': [{'@type': 'MusicRecording', 'name': x['name'], 'url': SITE + x['path']} for x in songs]} if songs else {})},
        {'@type': 'BreadcrumbList', 'itemListElement': [
            {'@type': 'ListItem', 'position': 1, 'name': 'Home', 'item': SITE + '/'},
            {'@type': 'ListItem', 'position': 2, 'name': 'Songs & albums', 'item': SITE + '/p/songs.html'},
            {'@type': 'ListItem', 'position': 3, 'name': a, 'item': url}]}]}

    body = [f'<div class="kpg kpg-artist" style="{ac}">',
            '<a class="kpg-back" href="/p/songs.html">‹ All songs &amp; albums</a>',
            '<header class="kpg-top">' + (f'<img src="{A(cover["img"])}" alt="{A(cover["name"])} cover art, by {A(a)}" loading="lazy" referrerpolicy="no-referrer">' if cover else '') +
            f'<div><p class="kpg-tag">Artist</p><p class="kpg-sub">{A(info["origin"])} · {A(info["active"])}</p>' +
            ('<ul class="kpg-pills">' + ''.join(f'<li>{A(t)}</li>' for t in (decades[:2] + tags)[:4]) + '</ul>' if (decades or tags) else '') +
            '<p class="kpg-stats">' + (f'<span>{n_a} album{"s" if n_a > 1 else ""}</span>' if n_a else '') + (f'<span>{n_s} song{"s" if n_s > 1 else ""}</span>' if n_s else '') + (f'<span>{span}</span>' if span else '') + '</p></div></header>',
            f'<dl class="kpg-facts">{dl}</dl>',
            f'<h2>Who they are</h2><p class="kpg-lead">{A(info["who"])}</p>' if ptype == 'MusicGroup' else f'<h2>Who {"he" if a not in ("Joni Mitchell", "Joan Baez", "Amy Winehouse", "Rachana Dahal") else "she"} is</h2><p class="kpg-lead">{A(info["who"])}</p>',
            f'<aside class="kpg-like"><h2>Why I keep listening</h2><p>{A(info["why"])}</p></aside>']
    story, quotes, after = feature_parts(a, 'their' if ptype == 'MusicGroup' else ('her' if a in ("Joni Mitchell", "Joan Baez", "Amy Winehouse", "Rachana Dahal") else 'his'))
    if story: body.append(story)
    if quotes: body.append(quotes)
    if albums: body.append(f'<h2>Albums on my shelf</h2><ul class="kpg-songs">{"".join(li(x) for x in albums)}</ul>')
    if songs: body.append(f'<h2>Songs on my shelf</h2><ul class="kpg-songs">{"".join(li(x) for x in songs)}</ul>')
    if after: body.append(after)
    if featsh: body.append(f'<h2>From my own pages</h2>{featsh}')
    body.append(f'<p class="kpg-links">Listen: <a class="sp" href="https://open.spotify.com/search/{q(a)}" target="_blank" rel="noopener">{SP} Spotify</a> <a class="ap" href="https://music.apple.com/us/search?term={q(a)}" target="_blank" rel="noopener">{AP} Apple Music</a></p>')
    body.append(f'<nav class="kpg-next"><a href="/p/{slug(prev)}.html">‹ {A(prev)}</a><a href="/p/{slug(nxt)}.html">{A(nxt)} ›</a></nav>')
    body.append('<script type="application/ld+json">' + json.dumps(ld, ensure_ascii=False) + '</script>')
    body.append('</div>')

    f = os.path.join(P, s + '.html')
    date = now
    if os.path.exists(f):
        old = open(f, encoding='utf-8').read()
        m = re.search(r"^date: '([^']+)'", old, re.M); date = m.group(1) if m else now
    what = xs[0]['name'] if len(xs) == 1 else ('Songs & Albums' if n_a and n_s else 'Albums' if n_a else 'Songs')
    seo = f"{a}: {what if len(xs) == 1 else 'Best ' + what} | Kafkaintherun"
    fm = ['---', f'title: {json.dumps(a, ensure_ascii=False)}', f"date: '{date}'", f"updated: '{now}'", 'labels: []',
          f'description: {json.dumps(desc, ensure_ascii=False)}',
          f'seo_title: {json.dumps(seo, ensure_ascii=False)}',
          f'social: {json.dumps(desc, ensure_ascii=False)}',
          f'keywords: {json.dumps(kws, ensure_ascii=False)}', '---']
    new = '\n'.join(fm) + '\n' + '\n'.join(body) + '\n'
    if os.path.exists(f):
        old = open(f, encoding='utf-8').read()
        if re.sub(r"^updated: .*$", '', old, flags=re.M) == re.sub(r"^updated: .*$", '', new, flags=re.M): return False
    open(f, 'w', encoding='utf-8').write(new)
    return True


def link_back(items):
    """Song and album pages: the artist's name links to the artist page (header line and the Artist fact)."""
    n = 0
    for x in items:
        s = open(x['file'], encoding='utf-8').read(); o = s
        href = f'/p/{slug(x["artist"])}.html'; nm = A(x['billed']).replace('&amp;', '&amp;')
        for raw in {html.escape(x['billed'], quote=False), x['billed']}:
            s = s.replace(f'<p class="kpg-sub">{raw} · ', f'<p class="kpg-sub"><a href="{href}">{raw}</a> · ', 1)
            s = s.replace(f'<p class="kpg-sub">{raw}</p>', f'<p class="kpg-sub"><a href="{href}">{raw}</a></p>', 1)
            s = s.replace(f'<dt>Artist</dt><dd>{raw}</dd>', f'<dt>Artist</dt><dd><a href="{href}">{raw}</a></dd>', 1)
        # the structured data names the artist page too
        s = re.sub(r'("byArtist": \{"@type": "(?:Person|MusicGroup)", "name": "[^"]+")\}', lambda m: m.group(1) + f', "url": "{SITE}{href}"' + '}', s, count=1) if f'"url": "{SITE}{href}"' not in s else s
        if s != o: open(x['file'], 'w', encoding='utf-8').write(s); n += 1
    return n


def shelf_links(names):
    """Songs shelf page: each artist heading links to the artist page, and a row of all artists under the intro."""
    f = os.path.join(P, 'songs.html'); s = open(f, encoding='utf-8').read(); o = s
    for a in names:
        for h in {html.escape(a, quote=False), a}:
            s = s.replace(f'<h2 class="kafka-list-shelf">{h}</h2>', f'<h2 class="kafka-list-shelf"><a href="/p/{slug(a)}.html">{h}</a></h2>')
    row = '<p class="kafka-list-artists" data-artists>Artists: ' + ' · '.join(f'<a href="/p/{slug(a)}.html">{A(a)}</a>' for a in names) + '</p>'
    s = re.sub(r'\n?  <p class="kafka-list-artists" data-artists>.*?</p>', '', s)
    s = s.replace('<p class="kafka-list-intro">Songs I keep coming back to.</p>', '<p class="kafka-list-intro">Songs I keep coming back to.</p>\n  ' + row, 1)
    css = ("html body .kafka-list[data-list] p.kafka-list-artists{margin:4px 0 22px!important;text-align:left!important;hyphens:none!important;word-spacing:normal!important;font:500 12.5px/2 Inter,system-ui,sans-serif!important;color:#8a8478!important;letter-spacing:.01em}"
           "html body .kafka-list[data-list] p.kafka-list-artists a{color:#4a453d!important;text-decoration:none!important;border-bottom:1px solid rgba(184,144,74,.45);white-space:nowrap}"
           "html body .kafka-list[data-list] p.kafka-list-artists a:hover{color:#1a1a18!important;border-bottom-color:#b8904a}"
           "html body .kafka-list[data-list] h2.kafka-list-shelf>a{color:inherit!important;text-decoration:none!important}")
    s = re.sub(r'\n/\* artist links \*/[^\n]*', '', s)
    s = s.replace('</style>', '/* artist links */' + css + '\n</style>', 1) if '/* artist links */' not in s else s
    if s != o: open(f, 'w', encoding='utf-8').write(s); return True
    return False


if __name__ == '__main__':
    items = read_items()
    by = collections.defaultdict(list)
    for x in items: by[x['artist']].append(x)
    missing = [a for a in by if a not in ART]
    if missing: raise SystemExit('No "who they are" text yet for: ' + ', '.join(missing))
    names = sorted(by, key=lambda a: re.sub(r'^The ', '', a).lower())
    now = datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%S.000Z')
    made = sum(page(a, by[a], names[i - 1], names[(i + 1) % len(names)], now) for i, a in enumerate(names))
    print(f'{len(names)} artists, {made} pages written, {link_back(items)} song/album pages linked, songs shelf {"updated" if shelf_links(names) else "unchanged"}')
