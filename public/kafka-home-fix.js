/* Homepage fixes (Nov 2026). Pairs with kafka-home-fix.css.
   1. The older strip code (kafka-collections.js "fit") writes inline grid-row spans and grid-template-rows computed for the
      screen shape at that moment; after a rotation they leave one big tile and slim ones. Strip them as soon as they appear,
      so the CSS (equal tiles, fixed rows per screen shape) always wins.
   2. Recent / Most read / Archive tabs are built at any width up to 1100px (and kept after rotation) instead of only
      at load time on a narrow screen.
   3. Where to start never shows more than six tiles, whatever the language or orientation. */
(function () {
  var STRIP = '.three .col ol.klist.kxs, .three .col ol.klist.kxs > li, .kxs3, .kxs3 > .kx-tile, .kxs3 .kx-tx a.tt, .kstart5, .kstart5 > a.k5';
  var BAD = ['grid-row', 'grid-column', 'grid-template-rows'];

  function clean(el) {
    var st = el.style;
    if (!st || !st.length) return;
    for (var i = 0; i < BAD.length; i++) if (st.getPropertyValue(BAD[i])) st.removeProperty(BAD[i]);
    if (el.matches('a.tt') && st.getPropertyValue('font-size')) st.removeProperty('font-size'); /* sizes are set by kafka-home-fix.css */
  }
  function cleanAll() {
    [].forEach.call(document.querySelectorAll(STRIP), clean);
  }

  var obs = new MutationObserver(function (list) {
    for (var i = 0; i < list.length; i++) {
      var m = list[i];
      if (m.type === 'attributes') { if (m.target.matches && m.target.matches(STRIP)) clean(m.target); }
      else if (!queued) { queued = true; requestAnimationFrame(function () { queued = false; cleanAll(); }); }
    }
  });
  var queued = false;
  function watch() {
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['style'], subtree: true, childList: true });
    cleanAll();
  }

  /* tabs */
  function tabs() {
    if (!window.matchMedia('(max-width:700px)').matches) return;
    var t = document.querySelector('.three');
    if (!t || t.querySelector(':scope > .ktabs3')) return;
    var cols = [].filter.call(t.children, function (c) { return c.classList.contains('col'); });
    if (cols.length < 3) return;
    var order = [[cols[0], 'Recent posts'], [cols[2], 'Most read'], [cols[1], 'Archive & Series']];
    var bar = document.createElement('div');
    bar.className = 'ktabs3';
    bar.setAttribute('role', 'tablist');
    order.forEach(function (o, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('role', 'tab');
      b.textContent = o[1];
      b.setAttribute('aria-selected', i ? 'false' : 'true');
      if (!i) o[0].classList.add('kon');
      b.onclick = function () {
        order.forEach(function (p, j) {
          p[0].classList.toggle('kon', j === i);
          bar.children[j].setAttribute('aria-selected', j === i ? 'true' : 'false');
        });
        setTimeout(cleanAll, 0);
      };
      bar.appendChild(b);
    });
    t.insertBefore(bar, t.firstChild);
  }

  /* category next to the date on the small Most read / Most recent tiles */
  function cats() {
    [].forEach.call(document.querySelectorAll('.kxs3 > .kx-tile'), function (a) {
      var meta = a.querySelector('.kx-meta'), c = a.querySelector(':scope > .kx-cat');
      if (!meta || !c || meta.querySelector('.kx-catm')) return;
      var m = document.createElement('span');
      m.className = 'kx-catm';
      m.textContent = c.textContent;
      meta.insertBefore(m, meta.firstChild);
    });
  }

  /* Most recent first, then Most read */
  function flip() {
    var heads = [].filter.call(document.querySelectorAll('.home-main .sec-h'), function (h) { return h.offsetParent !== null; });
    var read = null, recent = null, next = null;
    heads.forEach(function (h, i) {
      var t = (h.textContent || '').trim();
      if (!read && /^Most read/i.test(t)) read = h;
      else if (!recent && /^Most recent/i.test(t)) { recent = h; next = heads[i + 1] || null; }
    });
    if (!read || !recent || read.parentNode !== recent.parentNode) return false;
    if (read.compareDocumentPosition(recent) & Node.DOCUMENT_POSITION_PRECEDING) return true; /* already flipped */
    var parent = read.parentNode, group = [], n = recent;
    while (n && n !== next) { group.push(n); n = n.nextElementSibling; }
    group.forEach(function (g) { parent.insertBefore(g, read); });
    return true;
  }

  function init() {
    cats();
    new MutationObserver(function () { clearTimeout(cats._t); cats._t = setTimeout(cats, 120); }).observe(document.body, { childList: true, subtree: true });
    var f = 0;
    (function again() { if (!flip() && ++f < 30) setTimeout(again, 400); })();
    watch();
    var n = 0;
    (function again() { tabs(); if (++n < 20 && !document.querySelector('.three > .ktabs3')) setTimeout(again, 300); })();
    window.addEventListener('resize', function () { tabs(); });
    window.addEventListener('orientationchange', function () { setTimeout(function () { tabs(); cleanAll(); }, 250); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
