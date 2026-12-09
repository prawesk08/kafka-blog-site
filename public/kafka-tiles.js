/* kafka-tiles.js: one hover panel for every list row and series row, sitewide.
   Rows: the home lists (Recent posts, Most read), the series tiles under "Archive & Series", and the rows of every
   series page (Sumer, Roman Britannia, ...). Older scripts gave these rows a "What you'll find" panel that was either
   hidden, covered the title, or showed the opening lines of the article. This replaces it with one panel:
     - the post's title in gold, then two lines of its description (the search description, from the feed summary),
       and the Read button, all over a translucent, photo-tinted veil;
     - desktop: shows on hover; phone (no hover): fades in by itself while the row crosses the middle of the screen;
     - one click or tap anywhere on the row opens the post (the Read button, language and listen buttons still work).
   The old panels stay in the page, hidden, so nothing that reads them breaks. */
(function () {
  if (window.__kq) return; window.__kq = 1;
  var ROWS = '.three .col ol.klist>li, ol.kser-items>li, a.kser-row, .ku, .kdoors a.kd-pick, .kx-fp a.fp-part';
  /* home tiles that keep their own look but get the same hover panel, drawn from the tile index */
  var EXTRA = '.kdoors a.kd-pick, .kx-fp a.fp-part';
  var NE = /[ऀ-ॿ]/;
  var touch = window.matchMedia && matchMedia('(hover: none)').matches;
  var SUMS = null, SUBS = null;

  function path(h) { try { return new URL(h, location.origin).pathname; } catch (e) { return ''; } }
  function esc(s) { return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  function clean(s) { return String(s || '').replace(/\s+/g, ' ').trim(); }
  /* the description is the summary's first sentence or two, up to ~200 characters */
  function about(s) {
    s = clean(s); if (s.length <= 200) return s;
    var c = s.slice(0, 200), i = Math.max(c.lastIndexOf('. '), c.lastIndexOf('। '), c.lastIndexOf('? '), c.lastIndexOf('! '));
    if (i > 80) return c.slice(0, i + 1);
    i = c.lastIndexOf(' '); return c.slice(0, i > 0 ? i : 200) + '…';
  }
  function sums() {
    if (!SUMS) SUMS = (window.__kxFeed ? window.__kxFeed() : fetch('/feeds/posts/summary?alt=json&max-results=500').then(function (r) { return r.json(); }).then(function (j) {
      var m = {}; ((j.feed || {}).entry || []).forEach(function (e) { var l = (e.link || []).filter(function (x) { return x.rel === 'alternate'; })[0]; if (l) m[path(l.href)] = ((e.summary || {}).$t || ''); }); return m;
    })).catch(function () { return {}; });
    return SUMS;
  }
  function subs() {
    if (!SUBS) SUBS = fetch('/post-subs.json').then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; });
    return SUBS;
  }
  /* the row's own link: the post (or series page) it stands for */
  function mainLink(h) {
    if (h.__kuShelf) return h.__kuShelf;
    if (h.__ku) return h.tagName === 'A' ? h : (h.querySelector('a[href="' + h.__ku.href + '"]') || h.querySelector('a[href]'));
    if (h.matches('a.kser-row')) return h;
    return h.querySelector('a.tt[href], :scope>h2 a[href], a.kser-pic[href], a.pic[href]');
  }
  function titleOf(h) {
    if (h.__ku) return h.__ku.t;
    if (h.matches('a.kser-row')) { var nm = h.querySelector('.nm'); return clean(nm && nm.textContent); }
    var a = h.querySelector('a.tt, :scope>h2 a'); if (!a) return '';
    /* the whole title: main part and subtitle part, as the post names itself */
    var m = a.querySelector('.kt-m'), sb = a.querySelector('.kt-s');
    if (!m) return clean(a.textContent);
    var t = clean(m.textContent).replace(/[:：]\s*$/, ''), u = clean(sb && sb.textContent);
    return u ? t + ': ' + u : t;
  }

  function panel(h, text) {
    var a = mainLink(h); if (!a) return;
    var href = h.__ku ? h.__ku.href : a.getAttribute('href');
    var ne = NE.test(titleOf(h)) || h.getAttribute('lang') === 'ne';
    var p = h.querySelector(':scope>.kq-pn');
    if (!p) { p = document.createElement(h.tagName === 'A' ? 'span' : 'div'); p.className = 'kq-pn'; p.setAttribute('aria-hidden', 'true'); h.appendChild(p); }
    var series = h.matches('a.kser-row');
    var go = series ? (ne ? 'सबै हेर्नुहोस् ›' : 'See the series ›') : (ne ? 'पढ्नुहोस् ›' : 'Read ›');
    var head = esc(titleOf(h));
    if (series) { var n = h.querySelector('.cnt'); n = n && n.getAttribute('data-n'); if (n) head += ' <i>· ' + esc(n) + (ne ? ' रचना' : ' pieces') + '</i>'; }
    /* the post's own photo: sharp on the left, and blurred behind the panel so its colours tint it */
    var img = h.__ku && h.__ku.img;
    if (!img) { var im = h.querySelector('img'); img = im && (im.currentSrc || im.getAttribute('src')); }
    p.innerHTML = (img ? '<span class="kq-bgi" style="background-image:url(&quot;' + esc(img) + '&quot;)"></span><span class="kq-ph"><img alt="" loading="lazy" decoding="async" src="' + esc(img) + '"></span>' : '') +
      '<span class="kq-t"' + (NE.test(titleOf(h)) ? ' lang="ne"' : '') + '>' + head + '</span>' + (text ? '<span class="kq-d"' + (NE.test(text) ? ' lang="ne"' : '') + '>' + esc(text) + '</span>' : '') +
      (h.tagName === 'A' ? '<span class="kq-go">' + go + '</span>' : '<a class="kq-go" href="' + esc(href) + '" tabindex="-1">' + go + '</a>');
    p.classList.toggle('kq-img', !!img);
    h.classList.add('kq-host');
    if (!text) h.classList.add('kq-short'); else h.classList.remove('kq-short');
  }

  function rowText(h, S) {
    if (h.__ku && h.__ku.d) return about(h.__ku.d);
    if (h.matches('a.kser-row')) { var old = h.querySelector(':scope>.kx-pn>p'); return clean(old && old.textContent); }
    var a = mainLink(h); var s = a && S[path(a.href)];
    if (s) return about(s);
    var d = h.querySelector(':scope>p:not(.kt-sub):not(.kser-ne)'); return d ? about(d.textContent.replace(/(In English|नेपालीमा):.*$/, '')) : '';
  }

  /* series pages: every row gets the same three lines: title, subtitle, one line of description */
  function seriesRow(li, SB) {
    var h2 = li.querySelector(':scope>h2'); if (!h2) return;
    var a = h2.querySelector('a[href]'), s = a && SB[path(a.href)];
    var sub = li.querySelector(':scope>p.kt-sub:not(.kq-hide)');
    /* poem lists (Poems page): no excerpt line under the title. Poems have no real subtitle, so the line would only be
       the poem's opening lines or its signing note (place, date) */
    var ol = li.parentElement;
    if (ol && /\bPoetry\b/.test(ol.getAttribute('data-auto') || '')) s = '';
    /* a row whose only line under the title is the description standing in for the subtitle: show the real subtitle instead */
    if (s && (!sub || sub.classList.contains('kt-dek')) && !li.querySelector(':scope>p.kq-sub')) {
      var n = document.createElement('p'); n.className = 'kt-sub kq-sub'; if (NE.test(s)) { n.setAttribute('lang', 'ne'); n.classList.add('kt-ne'); } n.textContent = s;
      h2.insertAdjacentElement('afterend', n);
      if (sub) sub.classList.add('kq-hide');
    }
    [].forEach.call(li.querySelectorAll(':scope>p'), function (p) { if (!p.classList.contains('kt-sub') && !p.classList.contains('kser-ne')) p.classList.add('kq-dek'); });
    /* every row keeps a slot for the translate button, so listen and film line up down the list */
    var acts = li.querySelector('.kser-acts');
    if (acts && !acts.querySelector('.ka-tr, .kq-slot')) {
      var sl = document.createElement('span'); sl.className = 'ka-ico kq-slot'; sl.setAttribute('aria-hidden', 'true');
      var ls = acts.querySelector('.ka-listen'); if (ls) ls.insertAdjacentElement('afterend', sl); else acts.insertBefore(sl, acts.firstChild);
    }
    li.classList.toggle('kq-hastr', !!(acts && acts.querySelector('.ka-tr')));
    li.classList.add('kq-srow');
  }


  /* shelves (Songs, Books, Movies, Photos, TV): the top pick fills the first column; the other tiles are spread over as few
     columns as possible, 3, 2 or 1 per column, so no column is left half empty (sizes in kafka-home-fix.css v57) */
  function shelves() {
    [].forEach.call(document.querySelectorAll('.kafka-list .kshelf-strip'), function (st) {
      var k = [].filter.call(st.children, function (c) { return c.classList.contains('kafka-item'); });
      var sig = k.length + ':' + (k[0] && k[0].className);
      if (st.__kq === sig && st.classList.contains('kq-shelf')) return;
      k.forEach(function (c) { c.classList.remove('kq-r2', 'kq-r3', 'kq-r6'); });
      if (k.length < 4) { st.classList.remove('kq-shelf'); return; }
      var M = k.length - 1, C = Math.ceil(M / 3), base = Math.floor(M / C), extra = M % C, j = 1;
      k[0].classList.add('kq-r6');
      for (var i = 0; i < C; i++) { var n = base + (i < extra ? 1 : 0); for (var q = 0; q < n; q++) k[j++].classList.add('kq-r' + (6 / n)); }
      st.setAttribute('data-kq-cols', String(Math.min(1 + C, 3)));
      st.classList.add('kq-shelf'); st.__kq = k.length + ':' + k[0].className;
    });
  }

  /* home: a post shows once. The New banner's post is left out of the strips below it; the Most recent and Most read
     strips skip posts already shown in Where to start and Featured, so each block adds something new */
  function homeOnce() {
    var vip = document.querySelector('.kvip-in'); if (!vip) return Promise.resolve();
    var seen = {}, lists = 0, waits = []; seen[path(vip.href)] = 1;
    [].forEach.call(document.querySelectorAll('.kstart3 a.k5, .kstart5 a.k5, #kafka-home .kx-fp a[href]'), function (a) {
      if (!a.offsetParent) return; seen[path(a.href)] = 1; if (a.classList.contains('k5')) lists++;
    });
    [].forEach.call(document.querySelectorAll('#kafka-home .sec-h'), function (hd) {
      var t = hd.textContent; if (!/Most recent|More posts|Most read/.test(t)) return;
      var strip = hd.nextElementSibling; if (!strip || !strip.classList.contains('kxs3')) return;
      var tiles = [].filter.call(strip.children, function (c) { return c.matches('article'); });
      var keep = tiles.filter(function (c) { var a = c.querySelector('a[href*="/20"]'); return !(a && seen[path(a.href)]); });
      /* बासभ 2026-12-09: Most recent and Most read stay true to their names: every post, newest / most read first,
         even when it is also in the columns above. Only an EN/ने pair shows once there, in its original language
         (the translation is marked in the tile index). */
      if (/Most recent|Most read/.test(t)) {
        waits.push(idx().then(function (I) {
          var gone = 0;
          [].forEach.call(strip.children, function (c) {
            if (!c.matches('article')) return; var a = c.querySelector('a[href*="/20"]'), e = a && (I[path(a.href)] || I[decodeURI(path(a.href))]);
            if (e && e[6] === 1) { c.remove(); gone++; }
          });
          if (gone) relead(strip);
          if (gone) try { strip.dispatchEvent(new Event('scroll')); window.dispatchEvent(new Event('resize')); } catch (e) {}
        }));
        return;
      }
      if (keep.length < 6) return; /* never empty a strip */
      tiles.forEach(function (c) { var a = c.querySelector('a[href*="/20"]'); if (a && seen[path(a.href)]) c.remove(); });
    });
    return Promise.all(waits);
  }


  /* ---------- one tile, sitewide ----------
     Every tile that stands for a post (home lists and strips, topic and label pages, series pages, Read next, the series
     strip and "more" links on posts, the three first picks) is redrawn the same way, from one small index
     (/tile-index.json, written at build time): picture on the left, title, a much smaller subtitle, then topic and date;
     the part or rank number in gold before the picture; the tile's own buttons (listen, translate, film) in one fixed
     slot on the right. The original markup stays in the page, hidden, so the scripts that read it keep working. */
  var KINDS = [
    ['.k3list>a.k5', '.ktr-b,.k5-ic'],
    ['.kstart5>a.k5', '.ktr-b,.k5-ic'],
    ['.kxs3>article.kx-tile', ''],
    ['.three .col ol.klist>li', ''],
    ['ol.kser-items>li', '.kser-acts'],
    ['section.related li>a', ''],
    ['.kmore-grid>a.kmore-link', '']
  ];
  var IDX = null, MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function idx() {
    if (!IDX) IDX = fetch('/tile-index.json').then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; });
    return IDX;
  }
  function day(d) { var m = /^(\d{4})-(\d\d)-(\d\d)/.exec(d || ''); return m ? (+m[3]) + ' ' + MON[+m[2] - 1] + ' \u2019' + m[1].slice(2) : ''; }
  function split(t) { var m = /^(.{5,}?)\s*[:：]\s+(\S.*)$/.exec(t || ''); return m ? [m[1], m[2]] : [t || '', '']; }
  function firstLine(s) { s = clean(s); var m = /^(.{20,140}?[.।?!])\s/.exec(s + ' '); return m ? m[1] : s; }
  function linkOf(h) {
    if (h.tagName === 'A') return h.getAttribute('href');
    if (h.closest('.is-cur') && !h.querySelector('a[href]')) return location.pathname;
    var a = h.querySelector('a.tt[href], :scope>h2 a[href], a.kx-cv[href], a.kser-pic[href], a.pic[href], a[href]');
    return a && a.getAttribute('href');
  }
  function numOf(h) {
    var n = h.querySelector('.kx-n, .kser-n, .ksh-n, .kd-pth>b, .kser-badge');
    var t = n && clean(n.textContent);
    if (!t && h.matches('ol.klist.ranked>li')) t = String([].indexOf.call(h.parentNode.children, h) + 1);
    var m = /[0-9०-९]{1,3}/.exec(t || '');
    return m ? m[0] : '';
  }
  /* the buttons always in the same order and the same three places: listen, translate (or an empty place), film */
  function order(A) {
    if (!A) return;
    var rank = function (b) { return b.matches('.ka-listen, .k5-listen') ? 0 : b.matches('.ka-tr, .ktr-b, .kq-slot') ? 1 : b.matches('.kfilm-btn, .kact-film') ? 2 : 3; };
    var kids = [].slice.call(A.children);
    if (!kids.some(function (b) { return rank(b) === 1; }) && kids.some(function (b) { return rank(b) === 0 || rank(b) === 2; })) {
      var sl = document.createElement('span'); sl.className = 'ka-ico kq-slot'; sl.setAttribute('aria-hidden', 'true'); A.appendChild(sl); kids.push(sl);
    }
    var sorted = kids.slice().sort(function (a, b) { return rank(a) - rank(b); });
    if (sorted.some(function (b, i) { return b !== kids[i]; })) sorted.forEach(function (b) { A.appendChild(b); });
  }
  /* buttons that another script adds to a tile after it was redrawn go into the tile's button slot too */
  function adopt() {
    [].forEach.call(document.querySelectorAll('.ku[data-ku-acts]'), function (h) {
      var acts = h.getAttribute('data-ku-acts'), box = h.querySelector(':scope>.ku-in'); if (!box) return;
      var A = box.querySelector(':scope>.ku-a');
      [].forEach.call(h.querySelectorAll(acts), function (b) {
        if (A && (b === A || A.contains(b))) return;
        if (b.matches('.kser-acts') && !A) { b.classList.add('ku-a'); box.appendChild(b); A = b; return; }
        if (!A) { A = document.createElement('span'); A.className = 'ku-a'; box.appendChild(A); }
        if (!b.closest('.ku-a')) A.appendChild(b);
      });
      if (A && !h.classList.contains('ku-has-a')) { h.classList.add('ku-has-a'); }
      order(A);
      if (A) { var w = (A.offsetWidth + 16) + 'px'; if (h.style.getPropertyValue('--ku-aw') !== w) h.style.setProperty('--ku-aw', w); }
    });
  }
  /* the big first tile with the photo on top (home Most recent / Most read) stays as it was (बासभ) */
  function lead(h) { return h.matches('.kxs3:not(.kxt):not(.kxl)>article.kx-tile:first-child'); }
  function unify() {
    try { adopt(); } catch (e) {}
    var list = [];
    KINDS.forEach(function (k) { [].forEach.call(document.querySelectorAll(k[0]), function (h) { if (!h.__kuDone && !lead(h)) list.push([h, k[1]]); }); });
    if (!list.length) return Promise.resolve();
    return idx().then(function (I) {
      var touched = {};
      list.forEach(function (x) {
        var h = x[0], acts = x[1];
        if (h.__kuDone) return;
        var href = linkOf(h), p = path(href), e = I[p] || I[decodeURI(p)];
        h.__kuDone = 1;
        if (!e) { h.classList.add('ku-skip'); return; }
        var tt = split(e[0]), sub = e[1] || tt[1] || firstLine(e[5]);
        if (tt[1] && e[1] && tt[1] !== e[1]) sub = tt[1];
        /* Poems page: poems have no subtitle of their own, so the borrowed line is an excerpt or the signing note; show none
           (a title written as "Title: rest" still keeps its second half) */
        var pl = h.parentElement; if (pl && /\bPoetry\b/.test(pl.getAttribute('data-auto') || '')) sub = tt[1] || '';
        var ne = NE.test(e[0]);
        h.__ku = { href: new URL(href, location.href).href, t: e[0], d: e[5], img: e[4] };
        var n = numOf(h);
        var box = document.createElement('span'); box.className = 'ku-in'; box.setAttribute('aria-hidden', 'true');
        box.innerHTML = '<span class="ku-bg"' + (e[4] ? ' style="background-image:url(&quot;' + esc(e[4]) + '&quot;)"' : '') + '></span>' +
          (n ? '<span class="ku-n">' + esc(n) + '</span>' : '') +
          '<span class="ku-p">' + (e[4] ? '<img alt="" loading="lazy" decoding="async" src="' + esc(e[4]) + '">' : '') + '</span>' +
          '<span class="ku-b"' + (ne ? ' lang="ne"' : '') + '><span class="ku-t">' + esc(tt[0]) + '</span>' +
          (sub ? '<span class="ku-s"' + (NE.test(sub) ? ' lang="ne"' : ' lang="en"') + '>' + esc(sub) + '</span>' : '') +
          '<span class="ku-m" lang="en">' + (e[2] ? '<b>' + esc(e[2]) + '</b>' : '') + (e[2] && e[3] ? '<i>·</i>' : '') + '<span class="ku-d">' + esc(day(e[3])) + '</span></span></span>';
        h.insertBefore(box, h.firstChild);
        /* the tile's own buttons: one slot on the right, the same place on every tile of the list */
        if (acts) {
          h.setAttribute('data-ku-acts', acts);
          var A = h.querySelector(':scope>' + acts.split(',')[0]);
          if (A) A.classList.add('ku-a');
          else {
            var bs = h.querySelectorAll(acts);
            if (bs.length) { A = document.createElement('span'); A.className = 'ku-a'; [].forEach.call(bs, function (b) { A.appendChild(b); }); }
          }
          if (A) { box.appendChild(A); order(A); h.classList.add('ku-has-a'); requestAnimationFrame(function () { h.style.setProperty('--ku-aw', (A.offsetWidth + 16) + 'px'); }); }
        }
        h.classList.add('ku'); if (n) h.classList.add('ku-has-n');
        /* the piece being read, in a series strip on a post */
        if (path(h.__ku.href) === location.pathname && h.closest('nav.kser-hero, .kser-grid')) h.classList.add('ku-cur');
        if (!sub) h.classList.add('ku-nosub');
        [].forEach.call(h.querySelectorAll(':scope>.kx-pn'), function (o) { o.style.setProperty('display', 'none', 'important'); });
        if (h.parentNode && h.parentNode.tagName === 'LI') h.parentNode.classList.add('ku-li');
        if (h.parentNode && h.parentNode.classList.contains('kser-grid') && h.parentNode.parentNode) h.parentNode.parentNode.classList.add('ku-stage');
        var par = h.parentNode; if (par) { par.classList.add('ku-list'); touched[par.__kuId || (par.__kuId = Math.random())] = par; }
      });
      Object.keys(touched).forEach(function (k) { strip(touched[k]); });
    });
  }
  /* strips that scroll sideways (home Most recent / Most read, topic rows on category and label pages): as many rows as the
     tiles need (no empty rows under a short topic), and as many columns per view as fit, at least ~250px each, so a short
     topic fills the width instead of leaving a hole */
  var STRIPS = [];
  function strip(el) {
    if (!el.classList.contains('kxs3') && !el.classList.contains('kstart5')) return;
    if (el.classList.contains('kxs3') && !el.classList.contains('kxt') && !el.classList.contains('kxl')) return;
    if (STRIPS.indexOf(el) < 0) STRIPS.push(el);
    var tiles = [].filter.call(el.children, function (c) { return c.classList.contains('ku') && c.offsetParent !== null; });
    var cnt = tiles.length; if (!cnt) return;
    var maxR = el.classList.contains('kxl') ? 5 : el.classList.contains('kxt') ? (innerWidth <= 640 ? 3 : 2) : 3;
    var w = el.clientWidth || el.getBoundingClientRect().width, g = 10;
    var fit = Math.max(1, Math.min(4, Math.floor((w + g) / (250 + g))));
    var r = Math.max(1, Math.min(maxR, Math.ceil(cnt / fit)));
    var cols = Math.ceil(cnt / r), n = Math.min(fit, cols);
    el.style.setProperty('--ku-r', r); el.style.setProperty('--ku-n', n);
    el.classList.add('ku-strip');
  }
  var rz = 0;
  addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(function () { STRIPS.forEach(strip); }, 200); });


  /* shelves (Movies, Books, Songs, Series): the hover panel is the same as on every other tile: the title in gold,
     the "why I keep it" line, and the gold Read more button */
  function shelfHover() {
    [].forEach.call(document.querySelectorAll('.kafka-list .kshelf-strip>.kafka-item'), function (it) {
      var old = it.querySelector(':scope>.kx-pn'); if (!old || it.querySelector(':scope>.kq-pn')) return;
      var go = old.querySelector('a.kx-go[href]'), lb = old.querySelector('b'), tx = old.querySelector('p'), h3 = it.querySelector(':scope>h3');
      var p = document.createElement('div'); p.className = 'kq-pn'; p.setAttribute('aria-hidden', 'true');
      var ne = NE.test(clean(h3 && h3.textContent));
      var cv = it.querySelector('img'), cs = cv && (cv.currentSrc || cv.getAttribute('src'));
      p.innerHTML = (cs ? '<span class="kq-bgi" style="background-image:url(&quot;' + esc(cs) + '&quot;)"></span>' : '') + '<span class="kq-t">' + esc(clean(h3 && h3.textContent)) + (lb ? ' <i>· ' + esc(clean(lb.textContent)) + '</i>' : '') + '</span>' +
        (tx ? '<span class="kq-d"' + (NE.test(tx.textContent) ? ' lang="ne"' : '') + '>' + esc(clean(tx.textContent)) + '</span>' : '') +
        (go ? '<a class="kq-go" href="' + esc(go.getAttribute('href')) + '" tabindex="-1">' + (ne ? 'थप पढ्नुहोस् ›' : 'Read more ›') + '</a>' : '');
      if (go) it.__kuShelf = go;
      old.style.setProperty('display', 'none', 'important');
      it.appendChild(p); it.classList.add('kq-host', 'ku-shelf');
    });
  }

  /* the tile that is first in a home strip after a translation left it may have been drawn small already: give it the
     big lead look back (unify() never draws the first tile of a strip) */
  function relead(strip) {
    var f = strip.querySelector(':scope>article.kx-tile');
    if (!f || !f.__kuDone || !lead(f)) return;
    [].forEach.call(f.querySelectorAll(':scope>.ku-in'), function (b) { b.remove(); });
    f.classList.remove('ku', 'ku-has-a', 'ku-has-n', 'ku-nosub', 'kq-host', 'ku-shelf', 'kq-short'); f.style.removeProperty('--ku-aw');
    [].forEach.call(f.querySelectorAll(':scope>.kx-pn'), function (o) { o.style.removeProperty('display'); });
    [].forEach.call(f.querySelectorAll(':scope>.kq-pn'), function (o) { o.remove(); });
    f.__kuDone = 0; f.__kqTr = 0; f.__ku = null;
  }
  /* home Most recent / Most read: the original of an EN/ने pair says a translation is there (a button in the tile's
     button slot, same look as the EN / ने buttons in the columns above) */
  var TRSVG = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 5h9M8 3v2M5.5 5c.6 3.3 2.7 6.1 6 7.6M10.5 5c-.8 3.9-3.2 6.9-7 8.5"></path><path d="M13 21l4-10 4 10M14.5 17.5h5"></path></svg>';
  function trMark() {
    var hs = [].filter.call(document.querySelectorAll('#kafka-home .sec-h'), function (hd) { return /Most recent|Most read/.test(hd.textContent); });
    if (!hs.length) return;
    return idx().then(function (I) {
      hs.forEach(function (hd) {
        var strip = hd.nextElementSibling; if (!strip || !strip.classList.contains('kxs3')) return;
        relead(strip);
        [].forEach.call(strip.children, function (c) {
          if (c.__kqTr || !c.matches('article')) return;
          var box = c.matches('.ku') ? c.querySelector(':scope>.ku-in') : lead(c) ? c.querySelector('.kx-meta') : null; if (!box) return;
          var a = c.querySelector('a[href*="/20"]'), e = a && (I[path(a.href)] || I[decodeURI(path(a.href))]);
          c.__kqTr = 1; if (!e || e[6] !== 0 || !e[7]) return;
          var toNe = !NE.test(e[0]), b = document.createElement('span');
          b.className = 'ktr-b kq-tr'; b.setAttribute('role', 'link'); b.setAttribute('tabindex', '0'); b.setAttribute('data-to', e[7]);
          var lab = toNe ? 'नेपालीमा पनि पढ्नुहोस्' : 'Also in English';
          b.title = lab; b.setAttribute('aria-label', lab); b.innerHTML = TRSVG + '<b>' + (toNe ? 'ने' : 'EN') + '</b>';
          if (!c.matches('.ku')) {
            b.className = 'kq-tr kq-tr-lead';
            b.style.cssText = 'display:inline-flex;align-items:center;gap:3px;margin-left:auto;padding:2px 8px;border-radius:999px;border:1px solid rgba(154,107,47,.35);background:rgba(255,255,255,.55);color:#9a6b2f;font:600 10px/1.2 Inter,system-ui,sans-serif;cursor:pointer;position:relative;z-index:2;pointer-events:auto';
            var sv = b.querySelector('svg'); if (sv) sv.style.cssText = 'width:12px;height:12px;flex:0 0 auto';
            box.appendChild(b); return;
          }
          var A = box.querySelector(':scope>.ku-a'); if (!A) { A = document.createElement('span'); A.className = 'ku-a'; box.appendChild(A); }
          A.appendChild(b); order(A); c.classList.add('ku-has-a');
          requestAnimationFrame(function () { c.style.setProperty('--ku-aw', (A.offsetWidth + 16) + 'px'); });
        });
      });
    });
  }
  function trGo(ev) {
    var b = ev.target.closest && ev.target.closest('.kq-tr[data-to]'); if (!b) return;
    if (ev.type === 'keydown' && ev.key !== 'Enter' && ev.key !== ' ') return;
    ev.preventDefault(); ev.stopPropagation(); location.href = b.getAttribute('data-to');
  }
  document.addEventListener('click', trGo, true);
  document.addEventListener('keydown', trGo, true);

  function run() {
    shelves();
    try { shelfHover(); } catch (e) {}
    /* the translations leave the home strips before the tiles are drawn, so the first tile left is drawn as the big one */
    var once; try { once = homeOnce(); } catch (e) {}
    Promise.resolve(once).catch(function () {}).then(unify).then(trMark).then(extra).then(panels, panels);
  }
  function extra() {
    var hs = [].filter.call(document.querySelectorAll(EXTRA), function (h) { return !h.__ku && !h.__kuNo; });
    if (!hs.length) return;
    return idx().then(function (I) {
      hs.forEach(function (h) {
        var href = h.getAttribute('href'), p = path(href), e = I[p] || I[decodeURI(p)];
        if (e) h.__ku = { href: new URL(href, location.href).href, t: e[0], d: e[5], img: e[4] }; else h.__kuNo = 1;
      });
    });
  }
  function panels() {
    var hosts = document.querySelectorAll(ROWS);
    if (!hosts.length) return;
    /* the 380 KB post feed is only fetched for rows that are not drawn from the small tile index */
    var needS = [].some.call(hosts, function (h) { return !h.__ku && !h.matches('a.kser-row') && !h.closest('.kx-topics'); });
    var needSB = !!document.querySelector('ol.kser-items>li');
    Promise.all([needS ? sums() : {}, needSB ? subs() : {}]).then(function (r) {
      var S = r[0] || {}, SB = r[1] || {};
      [].forEach.call(document.querySelectorAll(ROWS), function (h) {
        if (h.closest('.kx-topics') && !h.__ku) return;
        if (h.matches('ol.kser-items>li')) seriesRow(h, SB);
        var t = rowText(h, S);
        var key = t + '|' + titleOf(h);
        if (h.__kq === key) return; h.__kq = key;
        panel(h, t);
        if (touch && io) io.observe(h);
        /* the second line of a home row: a row without a subtitle keeps its title and date centred, not floating at the top */
        if (h.matches('.three .col ol.klist>li')) h.classList.toggle('kq-nosub', !h.querySelector('.kt-s'));
      });
    });
  }

  /* phone: only the row nearest the middle of the screen shows its panel */
  var io = null, near = [], tick = 0;
  function pick() {
    tick = 0; var mid = innerHeight / 2, best = null, bd = 1e9;
    var wide = innerWidth >= 641;
    near.forEach(function (h) { if (wide && h.closest('.three')) return; /* footer lists on landscape phones and tablets: no auto panel (three columns side by side looked cluttered) */ var r = h.getBoundingClientRect(); var d = Math.abs(r.top + r.height / 2 - mid); if (d < bd && r.top < mid + 40 && r.bottom > mid - 40) { bd = d; best = h; } });
    [].forEach.call(document.querySelectorAll('.kq-auto'), function (h) { if (h !== best) h.classList.remove('kq-auto'); });
    if (best) best.classList.add('kq-auto');
  }
  if (touch && 'IntersectionObserver' in window) {
    io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { var i = near.indexOf(e.target); if (e.isIntersecting) { if (i < 0) near.push(e.target); } else if (i >= 0) near.splice(i, 1); });
      pick();
    }, { rootMargin: '-30% 0px -30% 0px', threshold: 0 });
    addEventListener('scroll', function () { if (!tick) tick = requestAnimationFrame(pick); }, { passive: true });
  }

  /* one click or tap anywhere on a row opens it. Runs before the older handlers, which wanted a first tap to open the panel. */
  var SKIP = '.kser-acts, button, input, textarea, select, audio, label, summary, .kser-ne a, .kx-ne a, [data-kpair], .klisten, .kact, .kq-go';
  function open(e) {
    if (e.button > 0 || e.defaultPrevented) return;
    var h = e.target.closest && e.target.closest('.kq-host'); if (!h) return;
    var inner = e.target.closest('a[href]');
    if (e.target.closest(SKIP) && !(inner && inner.classList.contains('kq-go'))) return;
    if (inner && inner !== h && !h.__ku && inner !== mainLink(h) && !inner.classList.contains('kq-go') && !inner.classList.contains('pic') && !inner.classList.contains('kser-pic') && !inner.classList.contains('tt')) return;
    var a = mainLink(h); if (!a) return;
    var to = h.__ku ? h.__ku.href : a.href;
    e.preventDefault(); e.stopPropagation();
    if (e.ctrlKey || e.metaKey || e.shiftKey) window.open(to, '_blank'); else location.href = to;
  }
  window.addEventListener('click', open, true);

  run();
  document.addEventListener('DOMContentLoaded', run);
  window.addEventListener('load', run);
  window.addEventListener('kafka:items', function () { setTimeout(run, 50); });
  [800, 2000, 4500, 8000].forEach(function (t) { setTimeout(run, t); });
  /* tiles drawn later (lists that load as the reader scrolls, paging, the language switch): redraw them once they appear */
  if ('MutationObserver' in window) {
    var mt = 0, sel = KINDS.map(function (k) { return k[0]; }).join(',');
    new MutationObserver(function () {
      if (mt) return;
      mt = setTimeout(function () {
        mt = 0;
        var any = [].some.call(document.querySelectorAll(sel), function (h) { return !h.__kuDone; });
        if (!any) any = [].some.call(document.querySelectorAll(EXTRA), function (h) { return !h.__ku && !h.__kuNo; });
        if (any) unify().then(extra).then(panels, panels); else { try { adopt(); } catch (e) {} }
      }, 300);
    }).observe(document.documentElement, { childList: true, subtree: true });
  }
  /* rows added later (paging through Recent posts / Most read, the language switch) */
  document.addEventListener('click', function () { setTimeout(run, 350); }, true);
})();
