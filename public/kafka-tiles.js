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
  var ROWS = '.three .col ol.klist>li, ol.kser-items>li, a.kser-row';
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
    if (h.matches('a.kser-row')) return h;
    return h.querySelector('a.tt[href], :scope>h2 a[href], a.kser-pic[href], a.pic[href]');
  }
  function titleOf(h) {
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
    var href = a.getAttribute('href');
    var ne = NE.test(titleOf(h)) || h.getAttribute('lang') === 'ne';
    var p = h.querySelector(':scope>.kq-pn');
    if (!p) { p = document.createElement(h.tagName === 'A' ? 'span' : 'div'); p.className = 'kq-pn'; p.setAttribute('aria-hidden', 'true'); h.appendChild(p); }
    var series = h.matches('a.kser-row');
    var go = series ? (ne ? 'सबै हेर्नुहोस् ›' : 'See the series ›') : (ne ? 'पढ्नुहोस् ›' : 'Read ›');
    var head = esc(titleOf(h));
    if (series) { var n = h.querySelector('.cnt'); n = n && n.getAttribute('data-n'); if (n) head += ' <i>· ' + esc(n) + (ne ? ' रचना' : ' pieces') + '</i>'; }
    p.innerHTML = '<span class="kq-t">' + head + '</span>' + (text ? '<span class="kq-d"' + (NE.test(text) ? ' lang="ne"' : '') + '>' + esc(text) + '</span>' : '') +
      (h.tagName === 'A' ? '<span class="kq-go">' + go + '</span>' : '<a class="kq-go" href="' + esc(href) + '" tabindex="-1">' + go + '</a>');
    h.classList.add('kq-host');
    if (!text) h.classList.add('kq-short'); else h.classList.remove('kq-short');
  }

  function rowText(h, S) {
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
    var vip = document.querySelector('.kvip-in'); if (!vip) return;
    var seen = {}, lists = 0; seen[path(vip.href)] = 1;
    [].forEach.call(document.querySelectorAll('.kstart3 a.k5, .kstart5 a.k5, #kafka-home .kx-fp a[href]'), function (a) {
      if (!a.offsetParent) return; seen[path(a.href)] = 1; if (a.classList.contains('k5')) lists++;
    });
    [].forEach.call(document.querySelectorAll('#kafka-home .sec-h'), function (hd) {
      var t = hd.textContent; if (!/Most recent|More posts|Most read/.test(t)) return;
      var strip = hd.nextElementSibling; if (!strip || !strip.classList.contains('kxs3')) return;
      var tiles = [].filter.call(strip.children, function (c) { return c.matches('article'); });
      var keep = tiles.filter(function (c) { var a = c.querySelector('a[href*="/20"]'); return !(a && seen[path(a.href)]); });
      if (keep.length < 6) return; /* never empty a strip */
      tiles.forEach(function (c) { var a = c.querySelector('a[href*="/20"]'); c.classList.toggle('kq-dup', !!(a && seen[path(a.href)])); });
      var h2 = hd.querySelector('h2'); if (h2 && lists > 5 && /^\s*Most recent\s*$/.test(h2.textContent)) h2.textContent = 'More posts';
    });
  }

  function run() {
    shelves();
    try { homeOnce(); } catch (e) {}
    var hosts = document.querySelectorAll(ROWS);
    if (!hosts.length) return;
    Promise.all([sums(), subs()]).then(function (r) {
      var S = r[0] || {}, SB = r[1] || {};
      [].forEach.call(document.querySelectorAll(ROWS), function (h) {
        if (h.closest('.kx-topics')) return;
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
    near.forEach(function (h) { var r = h.getBoundingClientRect(); var d = Math.abs(r.top + r.height / 2 - mid); if (d < bd && r.top < mid + 40 && r.bottom > mid - 40) { bd = d; best = h; } });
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
    if (inner && inner !== h && inner !== mainLink(h) && !inner.classList.contains('kq-go') && !inner.classList.contains('pic') && !inner.classList.contains('kser-pic') && !inner.classList.contains('tt')) return;
    var a = mainLink(h); if (!a) return;
    e.preventDefault(); e.stopPropagation();
    if (e.ctrlKey || e.metaKey || e.shiftKey) window.open(a.href, '_blank'); else location.href = a.href;
  }
  window.addEventListener('click', open, true);

  run();
  document.addEventListener('DOMContentLoaded', run);
  window.addEventListener('load', run);
  window.addEventListener('kafka:items', function () { setTimeout(run, 50); });
  [800, 2000, 4500, 8000].forEach(function (t) { setTimeout(run, t); });
  /* rows added later (paging through Recent posts / Most read, the language switch) */
  document.addEventListener('click', function () { setTimeout(run, 350); }, true);
})();
