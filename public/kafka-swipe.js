/* kafka-swipe v2: on phones and tablets, a sideways swipe moves between pages.
   - Home and the sections in the menu bar: swipe left = next menu item, swipe right = previous one (menu order).
   - Posts: in a series, swipe left = next part, right = previous part (stops at the first and last part).
     Other posts follow the "‹ Previous / Next ›" links under the post.
   Never blocks scrolling (passive listeners, no preventDefault). Ignored when the swipe starts in anything that
   scrolls or swipes sideways itself (strips, wheels, menus, players, maps, tables, viewers), near the screen edges
   (the phone's own back gesture), with two fingers or while zoomed in, and when it is not clearly horizontal. */
(function () {
  if (window.__kswipe) return; window.__kswipe = 1;
  if (!('ontouchstart' in window) && !(navigator.maxTouchPoints > 0)) return;

  var d = document, root = d.documentElement;
  var MIN = 80, EDGE = 24;                    // px a finger must travel; dead zone at both screen edges
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ne = function () { return (root.getAttribute('lang') || '').indexOf('ne') === 0 || !!d.querySelector('.post-head[lang="ne"]'); };

  /* things that handle sideways movement themselves */
  var SKIP = 'input,textarea,select,button[role="slider"],[contenteditable=""],[contenteditable="true"],video,audio,iframe,canvas,embed,object,' +
    'pre,dialog,.leaflet-container,.maplibregl-map,.mapboxgl-map,.kn-menu,.knav-sticky,.wheel,.kshelf-strip,.klb,#kafka-viewer,' +
    '.kplayer,.kafka-player,[data-noswipe]';

  function path(u) { try { var x = new URL(u, location.href); return x.origin === location.origin ? x.pathname.replace(/\/index\.html$/, '/') : null; } catch (e) { return null; } }
  function here() { return location.pathname.replace(/\/index\.html$/, '/'); }

  /* ---- where a swipe goes ---- */
  function menuTargets() {
    var p = here();
    if (p === '/search' && /[?&]q=/.test(location.search)) return null;   // search results are not a section
    var links = [].slice.call(d.querySelectorAll('.knav-inner a.kn-home[href], .knav-inner .tabs-items > a[href]'));
    if (!links.length) return null;
    var list = [{ u: '/', t: ne() ? 'गृहपृष्ठ' : 'Home' }], seen = { '/': 1 };
    links.forEach(function (a) {
      var u = path(a.getAttribute('href')); if (!u || seen[u]) return; seen[u] = 1;
      list.push({ u: u, t: (a.textContent || a.getAttribute('aria-label') || '').trim() || u });
    });
    for (var i = 0; i < list.length; i++) if (list[i].u === p) return { prev: list[i - 1] || null, next: list[i + 1] || null };
    return null;
  }
  function postTargets() {
    if (!d.querySelector('.post-head')) return null;
    var cur = d.querySelector('.kser-bot ol > li.is-cur');
    if (cur) {                                   // in a series: follow the series order
      var pick = function (li) { var a = li && li.querySelector('a[href]'); return a ? { u: a.href, t: (a.textContent || '').trim() } : null; };
      return { prev: pick(cur.previousElementSibling), next: pick(cur.nextElementSibling), series: 1 };
    }
    var nav = d.querySelector('.postnav'); if (!nav) return null;
    var lk = function (sel, fb) { var a = nav.querySelector(sel); return a ? { u: a.href, t: a.getAttribute('data-title') || fb } : null; };
    return { prev: lk('a.older', ne() ? 'अघिल्लो लेख' : 'Previous post'), next: lk('a.newer', ne() ? 'अर्को लेख' : 'Next post') };
  }
  function targets() { return postTargets() || menuTargets(); }

  function blocked(el) {
    for (var n = el; n && n !== d.body && n !== root; n = n.parentElement) {
      if (n.nodeType !== 1) continue;
      if (n.matches && n.matches(SKIP)) return true;
      var cs = getComputedStyle(n);
      if ((cs.overflowX === 'auto' || cs.overflowX === 'scroll') && n.scrollWidth > n.clientWidth + 2) return true;
      var ta = cs.touchAction; if (ta && ta !== 'auto' && ta !== 'manipulation' && ta.indexOf('pan-x') < 0) return true;  // pan-y / none: element owns sideways moves
    }
    return false;
  }
  function busy() {
    if (root.style.overflow === 'hidden' || d.body.style.overflow === 'hidden') return true;          // a viewer or lightbox is open
    if (d.querySelector('dialog[open], .kn-menu.is-open, nav.tabs.open')) return true;
    if (window.visualViewport && visualViewport.scale > 1.02) return true;                             // pinch-zoomed in
    if ((d.scrollingElement || root).scrollWidth > root.clientWidth + 2) return true;                 // page itself scrolls sideways
    var s = window.getSelection && getSelection(); if (s && !s.isCollapsed && String(s).trim()) return true;
    return false;
  }

  /* ---- the hint: a small pill that slides in from the side the next page comes from ---- */
  var css = '.kswipe{position:fixed;top:50%;z-index:2147483000;display:flex;align-items:center;gap:6px;max-width:62vw;padding:9px 14px;border-radius:999px;' +
    'background:rgba(255,253,248,.94);color:#3a352f;box-shadow:0 2px 12px rgba(25,25,24,.16);font:600 13px/1.25 system-ui,-apple-system,"Segoe UI",sans-serif;' +
    'pointer-events:none;opacity:0;transform:translateY(-50%);white-space:nowrap}' +
    '.kswipe span{overflow:hidden;text-overflow:ellipsis}.kswipe b{color:#a8665b;font-size:17px;line-height:1}' +
    '.kswipe.l{left:10px}.kswipe.r{right:10px}.kswipe.go{background:#fffdf8;box-shadow:0 0 0 2px rgba(168,102,91,.55),0 2px 12px rgba(25,25,24,.18)}' +
    '.kswipe.end{color:#8a8178;font-weight:500}' +
    '@media (prefers-color-scheme:dark){.kswipe{background:rgba(40,37,34,.94);color:#efe9e1}.kswipe.go{background:#2c2925}}' +
    'html.kswipe-leave body{opacity:.55;transition:opacity .18s ease}@media (prefers-reduced-motion:reduce){html.kswipe-leave body{transition:none}}';
  var pill = null;
  function ensure() {
    if (pill) return pill;
    var s = d.createElement('style'); s.id = 'kswipe-css'; s.textContent = css; d.head.appendChild(s);
    pill = d.createElement('div'); pill.className = 'kswipe'; pill.setAttribute('aria-hidden', 'true'); d.body.appendChild(pill);
    return pill;
  }
  function show(dir, tgt, dx) {
    var p = ensure(), right = dir === 'next';             // next page comes in from the right
    var txt = tgt ? tgt.t : (ne() ? (right ? 'यो अन्तिम हो' : 'यो पहिलो हो') : (right ? 'This is the last one' : 'This is the first one'));
    var k = (right ? 'r' : 'l') + (tgt ? '' : ' end');
    if (p._k !== k + txt) { p._k = k + txt; p.innerHTML = right ? '<span></span><b>›</b>' : '<b>‹</b><span></span>'; p.querySelector('span').textContent = txt; }
    p.className = 'kswipe ' + k + (tgt && Math.abs(dx) >= MIN ? ' go' : '');
    var f = Math.min(1, Math.abs(dx) / MIN);
    p.style.opacity = String(tgt ? 0.35 + 0.65 * f : 0.25 + 0.5 * f);
    p.style.transform = reduce ? 'translateY(-50%)' : 'translate(' + ((right ? 1 : -1) * (1 - f) * 28) + 'px,-50%)';
  }
  function hide() { if (pill) { pill.style.opacity = '0'; pill.className = 'kswipe'; } }

  var prefetched = {};
  function prefetch(u) {
    if (!u || prefetched[u]) return; prefetched[u] = 1;
    var l = d.createElement('link'); l.rel = 'prefetch'; l.href = u; d.head.appendChild(l);
  }

  /* ---- gesture ---- */
  var g = null;
  d.addEventListener('touchstart', function (e) {
    g = null;
    if (e.touches.length !== 1) return;
    var t = e.touches[0], w = root.clientWidth || window.innerWidth;
    if (t.clientX < EDGE || t.clientX > w - EDGE) return;
    if (busy() || blocked(e.target)) return;
    g = { x: t.clientX, y: t.clientY, t0: Date.now(), lock: 0, tg: null };
  }, { passive: true, capture: true });

  d.addEventListener('touchmove', function (e) {
    if (!g) return;
    if (e.touches.length !== 1) { g = null; hide(); return; }
    var t = e.touches[0], dx = t.clientX - g.x, dy = t.clientY - g.y, ax = Math.abs(dx), ay = Math.abs(dy);
    if (!g.lock) {
      if (ay > 12 && ay > ax * 0.7) { g = null; return; }             // a scroll, not a swipe
      if (ax < 16) return;
      if (ax < ay * 2) { g = null; return; }                          // too diagonal
      g.lock = 1; g.tg = targets();
      if (!g.tg) { g = null; return; }
      prefetch(g.tg.next && g.tg.next.u); prefetch(g.tg.prev && g.tg.prev.u);
    }
    if (ay > ax * 0.6 && ay > 40) { g = null; hide(); return; }       // drifted into a scroll
    g.dx = dx;
    var dir = dx < 0 ? 'next' : 'prev';
    show(dir, g.tg[dir], dx);
  }, { passive: true, capture: true });

  function end(e) {
    var s = g; g = null;
    if (!s || !s.lock) { hide(); return; }
    /* use the last position seen while moving: some phones send touchcancel, or a touchend without coordinates,
       when the finger lifts after a sideways drag */
    var t = e.changedTouches && e.changedTouches[0], dx = s.dx || 0;
    if (t && e.type === 'touchend') { var ex = t.clientX - s.x, ey = t.clientY - s.y; if (Math.abs(ex) >= Math.abs(ey)) dx = ex; }
    var tgt = s.tg[dx < 0 ? 'next' : 'prev'];
    if (Math.abs(dx) >= MIN && tgt && tgt.u) {     // same rule as the ring on the pill: ring shown = page changes
      root.classList.add('kswipe-leave');
      show(dx < 0 ? 'next' : 'prev', tgt, dx);
      setTimeout(function () { location.assign(tgt.u); }, reduce ? 0 : 90);
      setTimeout(function () { root.classList.remove('kswipe-leave'); hide(); }, 4000);
    } else hide();
  }
  d.addEventListener('touchend', end, { passive: true, capture: true });
  d.addEventListener('touchcancel', end, { passive: true, capture: true });
  /* coming back with the browser's Back button restores a faded page from the cache; undo that */
  window.addEventListener('pageshow', function () { root.classList.remove('kswipe-leave'); hide(); });
})();
