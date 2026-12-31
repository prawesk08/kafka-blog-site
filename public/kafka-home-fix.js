/* Homepage fixes (Nov 2026). Pairs with kafka-home-fix.css.
   1. The older strip code (kafka-collections.js "fit") writes inline grid-row spans and grid-template-rows computed for the
      screen shape at that moment; after a rotation they leave one big tile and slim ones. Strip them as soon as they appear,
      so the CSS (equal tiles, fixed rows per screen shape) always wins. Shelf strips too: the CSS gives the top pick
      both rows on odd counts, so the old "stretch the last tile" span would leave a hole.
   2. Recent / Most read / Archive tabs are built at any width up to 1100px (and kept after rotation) instead of only
      at load time on a narrow screen.
   3. Where to start never shows more than six tiles, whatever the language or orientation. */
(function () {
  var STRIP = '.kafka-list .kshelf-strip, .kafka-list .kshelf-strip > .kafka-item, .three .col ol.klist.kxs, .three .col ol.klist.kxs > li, .kxs3, .kxs3 > .kx-tile, .kxs3 .kx-tx a.tt, .kstart5, .kstart5 > a.k5';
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
    var t = document.querySelector('.three');
    if (!window.matchMedia('(max-width:700px)').matches) {
      /* wide screen: drop the tabs, show all columns */
      if (t) { var old = t.querySelector(':scope > .ktabs3'); if (old) old.remove(); [].forEach.call(t.querySelectorAll(':scope > .col.kon'), function (c) { c.classList.remove('kon'); }); }
      return;
    }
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

  /* Where to start: category beside the date */
  function startCats() {
    [].forEach.call(document.querySelectorAll('.kstart5 > a.k5'), function (a) {
      var d = a.querySelector('.k5-d'), c = a.querySelector(':scope > .kx-cat');
      if (!d || !c || d.querySelector('.kx-catm')) return;
      var m = document.createElement('span');
      m.className = 'kx-catm';
      m.textContent = c.textContent;
      d.insertBefore(m, d.firstChild);
    });
  }

  /* series pages: parts in order (Part 1 first unless "Latest part first" is chosen), via CSS order */

  /* series rows: each row can show its Nepali or its English version (the counterpart is linked inside the row) */
  function showLang(li, L) {
    var pl = li.__o ? li.__o.pl : (li.lang === 'ne' ? 'ne' : 'en');
    if (!li.__o) {
      var cl0 = li.querySelector('.kser-ne'), a0 = cl0 && cl0.querySelector('a'), h0 = li.querySelector('h2 a');
      li.__cp = a0 && h0 ? { href: a0.getAttribute('href'), title: a0.textContent.trim() } : null;
      li.__pl = pl;
    }
    var want = L === 'all' ? pl : L;
    var cp = li.__cp;
    if (want === pl) { restoreRow(li); li.classList.remove('kf-hide'); return; }
    if (!cp) { restoreRow(li); li.classList.add('kf-hide'); return; }
    li.classList.remove('kf-hide');
    if (li.__o && li.__o.cur === want) return;
    restoreRow(li);
    var h2 = li.querySelector('h2'), ha = h2 && h2.querySelector('a'), pic = li.querySelector('a.kser-pic'), cl = li.querySelector('.kser-ne'), ca = cl && cl.querySelector('a');
    var sub = li.querySelector('p.kt-sub'), desc = li.querySelector(':scope > p:not(.kt-sub):not(.kser-ne)');
    var go = li.querySelector('.kx-pn .kx-go'), pnp = li.querySelector('.kx-pn p'), tr = li.querySelector('.kser-acts .ka-tr'), ls = li.querySelector('.kser-acts .ka-listen'), fb = li.querySelector('.kser-acts .kfilm-btn');
    var o = li.__o = { pl: pl, cur: want, lang: li.lang, kt: li.classList.contains('kt-ne'), hh: ha && ha.getAttribute('href'), ht: ha && ha.textContent, ph: pic && pic.getAttribute('href'), ca: ca && [ca.getAttribute('href'), ca.textContent, cl.lang], pre: cl && cl.firstChild && cl.firstChild.nodeType === 3 ? cl.firstChild.nodeValue : null, sub: sub && sub.style.display, dn: (function () { var t = desc && [].filter.call(desc.childNodes, function (n) { return n.nodeType === 3; })[0]; return t ? t.nodeValue : ''; })(), tr: tr && [tr.getAttribute('href'), tr.getAttribute('hreflang'), tr.getAttribute('aria-label'), tr.title], ls: ls && ls.getAttribute('href'), fb: fb && fb.style.display, pnp: pnp && pnp.textContent, go: go && go.getAttribute('href') };
    li.lang = want; if (h2) h2.lang = want; li.classList.toggle('kt-ne', want === 'ne');
    if (ha) { ha.setAttribute('href', cp.href); ha.textContent = cp.title; }
    if (pic) pic.setAttribute('href', cp.href);
    if (sub) sub.style.setProperty('display', 'none', 'important');
    if (ca) { ca.setAttribute('href', o.hh); ca.textContent = o.ht; cl.lang = pl; if (cl.firstChild && cl.firstChild.nodeType === 3) cl.firstChild.nodeValue = want === 'ne' ? 'In English: ' : 'नेपालीमा: '; }
    if (tr) { tr.setAttribute('href', o.hh); tr.setAttribute('hreflang', pl); tr.setAttribute('aria-label', pl === 'ne' ? 'नेपालीमा पढ्नुहोस्' : 'Read in English'); tr.title = tr.getAttribute('aria-label'); }
    if (ls && o.ls) ls.setAttribute('href', cp.href + '#klisten');
    if (fb) fb.style.setProperty('display', 'none', 'important');
    if (go) go.setAttribute('href', cp.href);
    var setTxt = function (t) {
      if (desc) { var tn = [].filter.call(desc.childNodes, function (n) { return n.nodeType === 3; })[0]; if (tn) tn.nodeValue = t; else desc.insertBefore(document.createTextNode(t), desc.firstChild); }
      if (pnp) pnp.textContent = t;
    };
    setTxt('');
    sums().then(function (m) { if (li.__o && li.__o.cur === want) { var t = snip(m[pth(cp.href)]); if (t) setTxt(t); } });
  }
  function restoreRow(li) {
    var o = li.__o; if (!o) return;
    li.__o = null;
    var h2 = li.querySelector('h2'), ha = h2 && h2.querySelector('a'), pic = li.querySelector('a.kser-pic'), cl = li.querySelector('.kser-ne'), ca = cl && cl.querySelector('a');
    var sub = li.querySelector('p.kt-sub'), desc = li.querySelector(':scope > p:not(.kt-sub):not(.kser-ne)');
    var go = li.querySelector('.kx-pn .kx-go'), pnp = li.querySelector('.kx-pn p'), tr = li.querySelector('.kser-acts .ka-tr'), ls = li.querySelector('.kser-acts .ka-listen'), fb = li.querySelector('.kser-acts .kfilm-btn');
    li.lang = o.lang; if (h2) h2.lang = o.lang; li.classList.toggle('kt-ne', o.kt);
    if (ha) { ha.setAttribute('href', o.hh); ha.textContent = o.ht; }
    if (pic) pic.setAttribute('href', o.ph);
    if (sub) sub.style.removeProperty('display');
    if (ca && o.ca) { ca.setAttribute('href', o.ca[0]); ca.textContent = o.ca[1]; cl.lang = o.ca[2]; if (cl.firstChild && cl.firstChild.nodeType === 3 && o.pre !== null) cl.firstChild.nodeValue = o.pre; }
    if (tr && o.tr) { tr.setAttribute('href', o.tr[0]); if (o.tr[1]) tr.setAttribute('hreflang', o.tr[1]); tr.setAttribute('aria-label', o.tr[2]); tr.title = o.tr[3]; }
    if (ls && o.ls) ls.setAttribute('href', o.ls);
    if (fb) fb.style.removeProperty('display');
    if (go && o.go) go.setAttribute('href', o.go);
    if (desc) { var tn = [].filter.call(desc.childNodes, function (n) { return n.nodeType === 3; })[0]; if (tn) tn.nodeValue = o.dn; }
    if (pnp && o.pnp !== null) pnp.textContent = o.pnp;
  }

  function seriesOrder() {
    [].forEach.call(document.querySelectorAll('.static-page ol.kser-items'), function (ol) {
      var ctl = ol.previousElementSibling, k = 0;
      while (ctl && !ctl.classList.contains('kctl') && k++ < 3) ctl = ctl.previousElementSibling;
      var apply = function () {
        var desc = false, lang = ol.__klang || 'all';
        var ck = ctl && ctl.querySelector('.klsw');
        if (ck && document.querySelector('.kf-lang') && ck.style.display !== 'none') ck.style.setProperty('display', 'none', 'important');
        if (ctl) [].forEach.call(ctl.querySelectorAll('button'), function (b) {
          var on = b.getAttribute('aria-pressed') === 'true' || b.classList.contains('on') || b.getAttribute('aria-selected') === 'true';
          if (!on) return;
          if (/latest/i.test(b.textContent)) desc = true;
        });
        [].forEach.call(ol.children, function (li) {
          if (!li.dataset.kn) { var n = li.querySelector('.kser-n'); li.dataset.kn = n ? parseInt(n.textContent, 10) || 0 : 0; }
          var n2 = +li.dataset.kn;
          li.style.order = desc ? -n2 : n2;
          showLang(li, lang);
        });
      };
      if (!ol.__kso) {
        var kids = [].slice.call(ol.children), hasNe = kids.some(function (l) { return l.lang === 'ne'; }), hasEn = kids.some(function (l) { return l.lang !== 'ne'; });
        if ((hasNe && hasEn || kids.some(function (l) { return l.querySelector('.kser-ne a'); })) && !ol.previousElementSibling.classList.contains('kf-lang') && !(ctl && ctl.nextElementSibling && ctl.nextElementSibling.classList.contains('kf-lang'))) {
          var sw = document.createElement('div');
          sw.className = 'kf-lang';
          sw.setAttribute('role', 'group');
          [['all', 'All'], ['ne', 'नेपाली'], ['en', 'English']].forEach(function (o, i) {
            var b = document.createElement('button');
            b.type = 'button'; b.textContent = o[1]; b.setAttribute('data-l', o[0]); b.setAttribute('aria-pressed', i ? 'false' : 'true');
            b.onclick = function () {
              ol.__klang = o[0];
              [].forEach.call(sw.children, function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
              apply();
            };
            sw.appendChild(b);
          });
          ol.parentNode.insertBefore(sw, ol);
        }
      }
      apply();
      if (ol.__kso) return;
      ol.__kso = 1;
      if (ctl) ctl.addEventListener('click', function () { setTimeout(apply, 30); setTimeout(apply, 300); });
      new MutationObserver(function () { clearTimeout(ol.__kst); ol.__kst = setTimeout(apply, 60); }).observe(ol, { childList: true });
    });
  }

  /* panels on series rows and Where to start tiles: fill 'What you'll find' from the post summary */
  function fillPanels() {
    var hosts = document.querySelectorAll('.kstart5 > a.k5, .k3list > a.k5');
    var ps = document.querySelectorAll('.static-page ol.kser-items > li > .kx-pn, .kstart5 > a.k5 > .kx-pn, .k3list > a.k5 > .kx-pn');
    if (!ps.length && !hosts.length) return;
    sums().then(function (m) {
      [].forEach.call(hosts, function (a) {
        if (a.querySelector(':scope > .kx-pn')) return;
        var s = snip(m[pth(a.href)]);
        if (!s) return;
        var pn = document.createElement('div'); pn.className = 'kx-pn';
        var b = document.createElement('b'); b.textContent = 'What you\u2019ll find';
        var p = document.createElement('p'); p.textContent = s;
        var go = document.createElement('span'); go.className = 'kx-go'; go.textContent = document.documentElement.lang === 'ne' ? '\u092a\u0922\u094d\u0928\u0941\u0939\u094b\u0938\u094d \u203a' : 'Read \u203a';
        pn.appendChild(b); pn.appendChild(p); pn.appendChild(go);
        a.appendChild(pn); a.classList.add('kx-host');
      });
      ps = document.querySelectorAll('.static-page ol.kser-items > li > .kx-pn, .kstart5 > a.k5 > .kx-pn, .k3list > a.k5 > .kx-pn');
      [].forEach.call(ps, function (pn) {
        var host = pn.parentNode, a = host.matches('a') ? host : host.querySelector('h2 a, a[href]');
        if (!a) return;
        var s = snip(m[pth(a.href)]);
        var p = pn.querySelector('p');
        if (!s) return;
        if (!p) { p = document.createElement('p'); var b = pn.querySelector('b'); pn.insertBefore(p, b ? b.nextSibling : pn.firstChild); }
        if (p.textContent.length < s.length * 0.6 || !p.textContent.trim()) p.textContent = s;
        p.style.removeProperty('display');
      });
    });
  }

  /* footer lists: category beside the date, and a correct "1-10 of N" counter (ten per page on desktop, five on phones) */
  function listCats() {
    [].forEach.call(document.querySelectorAll('.three .col ol.klist.kxs > li'), function (li) {
      var d = li.querySelector('p.d'), c = li.querySelector(':scope > .kx-cat');
      if (!d || !c || d.querySelector('.kx-catm')) return;
      var m = document.createElement('span');
      m.className = 'kx-catm';
      m.textContent = c.textContent;
      d.insertBefore(m, d.firstChild);
    });
  }
  function pagers() {
    [].forEach.call(document.querySelectorAll('.three .col ol.klist.kxs, .kxs3'), function (s) {
      if (s.__kp) return;
      var bar = s.nextElementSibling, k = 0;
      while (bar && !bar.classList.contains('kx-bar') && k++ < 3) bar = bar.nextElementSibling;
      var N = bar && bar.querySelector('.kb-n');
      if (!N) return;
      s.__kp = 1;
      /* the core script rewrites its own .kb-n text on every scroll; writing over it made the label blink.
         Keep the core one hidden and show ours next to it, which only this code writes. */
      var P = document.createElement('span');
      P.className = 'kf-bn';
      N.classList.add('kf-h');
      N.parentNode.insertBefore(P, N.nextSibling);
      /* "a-b of n": the tiles that are fully in view */
      var fix = function () {
        var tiles = [].filter.call(s.children, function (c) { return c.matches('li, .kx-tile') && (c.offsetWidth > 0 || !s.classList.contains('kxl')); });
        var n = tiles.length, w = s.getBoundingClientRect();
        if (!n || !w.width) return;
        var a = 0, b = 0;
        tiles.forEach(function (c, i) {
          var r = c.getBoundingClientRect();
          if (r.left >= w.left - 3 && r.right <= w.right + 3) { if (!a) a = i + 1; b = i + 1; }
        });
        if (!a) return;
        var txt = a + '\u2013' + b + ' of ' + n;
        if (P.textContent !== txt) P.textContent = txt;
      };
      s.addEventListener('scroll', function () { setTimeout(fix, 60); }, { passive: true });
      window.addEventListener('resize', function () { setTimeout(fix, 200); });
      fix();
    });
  }

  /* hover panel ("What you'll find") on Featured & pinned cards, which the older code skips */
  var SUM = null;
  function pth(h) { try { return new URL(h, location.origin).pathname; } catch (e) { return ''; } }
  function snip(x) {
    x = (x || '').replace(/\s+/g, ' ').trim();
    if (x.length <= 200) return x;
    var c = x.slice(0, 200), i = Math.max(c.lastIndexOf('. '), c.lastIndexOf('\u0964 '), c.lastIndexOf('? '));
    if (i > 90) return c.slice(0, i + 1);
    i = c.lastIndexOf(' ');
    return c.slice(0, i > 0 ? i : 200) + '\u2026';
  }
  function sums() {
    if (SUM) return SUM;
    SUM = fetch('/feeds/posts/summary?alt=json&max-results=500').then(function (r) { return r.json(); }).then(function (j) {
      var m = {};
      ((j.feed || {}).entry || []).forEach(function (e) {
        var l = (e.link || []).filter(function (k) { return k.rel === 'alternate'; })[0];
        if (l) m[pth(l.href)] = ((e.summary || {}).$t || '');
      });
      return m;
    }).catch(function () { return {}; });
    return SUM;
  }
  function featPanels() {
    var hosts = document.querySelectorAll('.kx-fp .fp-hero, .kx-fp .fp-part, .pin-pair article.kps, .pin-pair .kps-body');
    if (!hosts.length) return;
    sums().then(function (m) {
      [].forEach.call(hosts, function (h) {
        if (h.querySelector(':scope > .kx-pn') || h.classList.contains('kx-hid')) return;
        var a = h.matches('a') ? h : h.querySelector('a[href]');
        if (!a) return;
        var s = snip(m[pth(a.href)]);
        if (!s) return;
        var pn = document.createElement('div');
        pn.className = 'kx-pn';
        var b = document.createElement('b'); b.textContent = 'What you\u2019ll find';
        var p = document.createElement('p'); p.textContent = s;
        var go = document.createElement('span'); go.className = 'kx-go'; go.textContent = document.documentElement.lang === 'ne' ? '\u092a\u0922\u094d\u0928\u0941\u0939\u094b\u0938\u094d \u203a' : 'Read \u203a';
        pn.appendChild(b); pn.appendChild(p); pn.appendChild(go);
        h.appendChild(pn);
        h.classList.add('kx-host');
      });
    });
  }

  /* v58: enrich Featured hero card on desktop with excerpt, author/date/tag pills, sharper cover, and Read CTA */
  var FP_META = null;
  function fpMeta() {
    if (FP_META) return FP_META;
    FP_META = fetch('/feeds/posts/summary?alt=json&max-results=500').then(function (r) { return r.json(); }).then(function (j) {
      var m = {};
      ((j.feed || {}).entry || []).forEach(function (e) {
        var l = (e.link || []).filter(function (k) { return k.rel === 'alternate'; })[0];
        if (!l) return;
        var cats = (e.category || []).map(function (c) { return c.term; }).filter(function (c) { return !/^(lang-|pair-|series-|top$|Published Articles$)/i.test(c); });
        m[pth(l.href)] = {
          summary: ((e.summary || {}).$t || '').replace(/\s+/g, ' ').trim(),
          cats: cats,
          author: ((e.author && e.author[0] && e.author[0].name && e.author[0].name.$t) || 'बासभ').trim()
        };
      });
      return m;
    }).catch(function () { return {}; });
    return FP_META;
  }
  function featHeroDetails() {
    var heroes = document.querySelectorAll('.kx-fp .fp-hero');
    if (!heroes.length) return;
    fpMeta().then(function (m) {
      [].forEach.call(heroes, function (h) {
        if (h.dataset.kfp) return;
        var hb = h.querySelector('.fp-hb');
        if (!hb) return;
        h.dataset.kfp = '1';
        var img = h.querySelector('.fp-hi img');
        if (img && img.src && /=w\d+(-rw)?$/.test(img.src)) img.src = img.src.replace(/=w\d+(-rw)?$/, '=w960-rw');
        var info = m[pth(h.href)] || {};
        var raw = info.summary || (h.querySelector('.kx-pn p') ? h.querySelector('.kx-pn p').textContent.trim() : '');
        var sub = (h.querySelector('.fp-s') ? h.querySelector('.fp-s').textContent.trim() : '');
        if (raw && sub && raw.toLowerCase().indexOf(sub.toLowerCase()) === 0) raw = raw.slice(sub.length).replace(/^[\s:.\u0964-]+/, '').trim();
        var descTxt = raw.length > 290 ? raw.slice(0, 290).replace(/\s+\S*$/, '') + '\u2026' : raw;
        if (descTxt && !hb.querySelector('.fp-desc')) {
          var d = document.createElement('span');
          d.className = 'fp-desc';
          d.textContent = descTxt;
          var ref = hb.querySelector('.fp-s') || hb.querySelector('.fp-t');
          if (ref) ref.insertAdjacentElement('afterend', d); else hb.appendChild(d);
        }
        if (!hb.querySelector('.fp-tags')) {
          var tags = document.createElement('span');
          tags.className = 'fp-tags';
          var dateTxt = (hb.querySelector('.fp-m') ? hb.querySelector('.fp-m').textContent.trim() : '');
          var pills = [];
          if (info.author) pills.push('By ' + info.author);
          if (dateTxt) pills.push(dateTxt);
          (info.cats || []).slice(0, 3).forEach(function (c) {
            if (pills.indexOf(c) < 0) pills.push(c);
          });
          pills.forEach(function (txt) {
            var sp = document.createElement('span');
            sp.textContent = txt;
            tags.appendChild(sp);
          });
          if (tags.children.length) hb.appendChild(tags);
        }
        if (!hb.querySelector('.fp-cta')) {
          var ne = /[ऀ-ॿ]/.test((hb.querySelector('.fp-t') || hb).textContent || '');
          var cta = document.createElement('span');
          cta.className = 'fp-cta';
          cta.textContent = ne ? '\u092a\u0922\u094d\u0928\u0941\u0939\u094b\u0938\u094d \u203a' : 'Read the story \u203a';
          hb.appendChild(cta);
        }
      });
    });
  }

  /* Shitala Maju banner: lines of the bhajan on hover / first tap (text is from the article itself) */
  function lyrics() {
    var m = [].filter.call(document.querySelectorAll('.kx-fp .fp-main'), function (e) { return /शीतला/.test(e.textContent) && !e.querySelector(':scope > .kx-lyr'); })[0];
    if (!m) return;
    var d = document.createElement('div');
    d.className = 'kx-lyr';
    var lines = [
      ['b', 'शीतला माजु भजन'],
      ['p', 'स्वामि जुजुया धर्म मदया कचिमचा वाके छोत, वनेमाल तामाखुसि पारि<br>नेपालया छत्रपति श्री रणबहादुर, परजान अति दु:ख सिल<br>मते मते सितला माजु सहश्र बिनति छिके, याहुने लोक उधार।'],
      ['p', 'स्वामी राजामा धर्म नभएर बच्चाहरू निकालिए, तामाकोसीपारि जानुपर्‍यो।<br>नेपालका छत्रपति श्री रणबहादुर, प्रजाले अति दुःख पाए।<br>नगर, नगर शीतला माजु, हजार बिन्ती छ, यो लोकको उद्धार गर।', 'nw'],
      ['span', 'दुई सय वर्ष पुरानो नेवारी लोकगीत \u203a']
    ];
    lines.forEach(function (l) { var e = document.createElement(l[0]); e.innerHTML = l[1]; if (l[2]) e.className = l[2]; d.appendChild(e); });
    m.appendChild(d);
    m.classList.add('kx-host');
  }

  /* touch screens: first tap on a Featured / pinned card opens its panel, second tap follows the link */
  document.addEventListener('click', function (e) {
    var h = e.target.closest && e.target.closest('.kx-fp .kx-host, .kstart5 > a.k5, .k3list > a.k5');
    if (!h || e.target.closest('.kx-go') || !window.matchMedia('(hover:none)').matches) return;
    if (!h.classList.contains('kx-open')) {
      e.preventDefault();
      [].forEach.call(document.querySelectorAll('.kx-open'), function (o) { o.classList.remove('kx-open'); });
      h.classList.add('kx-open');
    }
  }, true);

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

  /* order on the home page: Featured & pinned, Series, Most recent, Most read */
  function order() {
    var home = document.getElementById('kafka-home');
    if (!home) return false;
    var kids = [].slice.call(home.children);
    var txt = function (e) { return (e.textContent || '').trim(); };
    var sH = kids.filter(function (e) { return e.classList.contains('sec-h') && /^Series/i.test(txt(e)); })[0];
    var rH = kids.filter(function (e) { return e.classList.contains('sec-h') && /^Most recent/i.test(txt(e)); })[0];
    var most = document.getElementById('kh-most');
    if (!sH || !rH || !most || most.parentNode !== home) return false;
    if (home.__ord) return true;
    var iS = kids.indexOf(sH), iR = kids.indexOf(rH);
    if (iS < iR) { home.__ord = 1; return true; }
    var series = kids.slice(iS);
    var recent = kids.slice(iR, iS);
    series.forEach(function (e) { home.insertBefore(e, rH); });
    recent.forEach(function (e) { home.appendChild(e); });
    home.appendChild(most);
    home.__ord = 1;
    return true;
  }


  /* label pages: the strip only holds the newest 20 posts. Load the whole label so the
     Nepali/English switch and the order switch cover every post. */
  var FULL = {};
  var MON = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  function lang(e) {
    /* the label on a few posts is wrong (an English poem filed as Nepali): trust the writing itself */
    var txt = ((e.title && e.title.$t) || '') + ' ' + ((e.summary && e.summary.$t) || '').slice(0, 300);
    if (/[ऀ-ॿ]/.test(txt)) return 'ne';
    return 'en';
  }
  function applyFull(st, reset) {
    var mb = document.querySelector('.klsw button[aria-pressed=true]');
    var mode = mb ? mb.getAttribute('data-m') : 'all';
    var ob = document.querySelector('.kord button[aria-pressed=true]');
    var rev = ob && ob.getAttribute('data-dir') === 'rev';
    var n = st.tiles.length, rank = 0, ord = st.tiles.slice();
    if (rev) ord.reverse();
    ord.forEach(function (t, i) {
      var ok = mode === 'all' || t.__l === mode;
      if (t.classList.contains('klsw-off')) t.classList.remove('klsw-off');
      var cur = t.style.getPropertyValue('display');
      if (ok && cur) t.style.removeProperty('display');
      else if (!ok && cur !== 'none') t.style.setProperty('display', 'none', 'important');
      if (t.style.order !== String(i)) t.style.order = i;
      if (ok) { rank++; var kn = t.querySelector('.kf-n'); if (kn && kn.textContent !== String(rank)) kn.textContent = rank; }
    });
    if (reset) st.el.scrollLeft = 0;
  }
  function syncFull(lab, es, force, reset) {
    var el = document.querySelector('.kxs3.kxl');
    if (!el || !el.children.length) return;
    var have = {}, tpl = el.__tpl || el.children[0];
    el.__tpl = tpl;
    [].forEach.call(el.children, function (t) { var a = t.querySelector('a.tt'); if (a) have[pth(a.href)] = t; });
    var tiles = [], added = 0;
    es.forEach(function (e) {
      var l = (e.link || []).filter(function (x) { return x.rel === 'alternate'; })[0];
      if (!l) return;
      var path = pth(l.href), t = have[path];
      if (!t) {
        added++;
        t = tpl.cloneNode(true);
        var title = (e.title && e.title.$t) || '', d = new Date(e.published.$t);
        var img = e.media$thumbnail && e.media$thumbnail.url ? e.media$thumbnail.url.replace(/\/s\d+(-c)?\//, '/s160/') : '';
        var sn = ((e.summary && e.summary.$t) || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 160);
        [].forEach.call(t.querySelectorAll('a[href]'), function (a) { a.href = l.href; });
        var cv = t.querySelector('.kx-cv'); if (cv) cv.setAttribute('aria-label', title);
        var im = t.querySelector('.kx-cv img'); if (im && img) im.src = img;
        var tt = t.querySelector('a.tt'); if (tt) tt.textContent = title;
        var sp = t.querySelector('.kx-sn'); if (sp) sp.textContent = sn;
        var pn = t.querySelector('.kx-pn p'); if (pn) pn.textContent = sn;
        var dd = t.querySelector('.kx-meta .d');
        if (dd) { dd.textContent = d.getDate() + ' ' + MON[d.getMonth()] + ' ’' + String(d.getFullYear()).slice(2); dd.title = d.toDateString(); }
        var cats = (e.category || []).map(function (c) { return c.term; }).filter(function (c) { return !/^(lang-|pair-|top$)/.test(c); });
        var ct = cats[0] || lab;
        if (lang(e) === 'en') ct = ct.replace(/^Nepali\b/, 'English'); else ct = ct.replace(/^English\b/, 'Nepali');
        [].forEach.call(t.querySelectorAll('.kx-cat, .kx-catm'), function (x) { x.textContent = ct; });
        if (img) {
          var big = img.replace(/(\/s)160(\/)/, function (m, a, b) { return a + 800 + b; });
          t.style.setProperty('--pbg', 'url("' + big + '")');
          var pnn = t.querySelector('.kx-pn'); if (pnn) pnn.style.background = 'linear-gradient(rgba(26,18,14,.5),rgba(26,18,14,.64)),url("' + big + '") center/cover no-repeat,#3a2f28';
        }
        el.appendChild(t);
      }
      t.__l = lang(e);
      /* own the number badge: the core script rewrites .kx-n over and over, which flickers */
      var cvx = t.querySelector('.kx-cv');
      if (cvx) {
        var kn = cvx.querySelector('.kf-n');
        if (!kn) { kn = document.createElement('i'); kn.className = 'kf-n'; cvx.appendChild(kn); }
        var num = String(tiles.length + 1);
        if (kn.textContent !== num) kn.textContent = num;
      }
      [].forEach.call(t.querySelectorAll('.kx-cat, .kx-catm'), function (x) {
        var v = x.textContent, w = t.__l === 'en' ? v.replace(/^Nepali\b/, 'English') : v.replace(/^English\b/, 'Nepali');
        if (w !== v) x.textContent = w;
      });
      tiles.push(t);
    });
    applyFull({ el: el, tiles: tiles }, reset || added);
    el.__kt = tiles;
    /* the Nepali/English switch: core hides and re-shows it depending on which 20 posts it holds.
       Decide it from the whole label instead: shown when the label has both languages. */
    var hasNe = tiles.some(function (t) { return t.__l === 'ne'; }), hasEn = tiles.some(function (t) { return t.__l === 'en'; });
    var swc = document.querySelector('.kctl .klsw');
    if (swc) {
      var want = hasNe && hasEn && !document.querySelector('.kf-lang'); /* a series page has its own .kf-lang switch; showing both made the row jump 44px every few seconds */
      if (want && swc.style.display) swc.style.removeProperty('display');
      else if (!want && swc.style.display !== 'none') swc.style.setProperty('display', 'none', 'important');
      var kc = swc.parentNode;
      if (!kc.__ko2) {
        kc.__ko2 = 1;
        var t2;
        new MutationObserver(function () { clearTimeout(t2); t2 = setTimeout(function () { syncFull(lab, es, true); }, 0); })
          .observe(kc, { attributes: true, attributeFilter: ['style', 'class'], subtree: true, childList: true });
      }
    }
    if (!el.__ko) {
      el.__ko = 1;
      var tm;
      new MutationObserver(function (ms) {
        if (!ms.some(function (m) { var t = m.target; return !(t.nodeType === 1 && t.classList.contains('kx-n')) && !(t.nodeType === 3); })) return;
        clearTimeout(tm); tm = setTimeout(function () { syncFull(lab, es, true); }, 0); })
        .observe(el, { attributes: true, attributeFilter: ['class', 'style'], subtree: true, childList: true });
    }
  }
  function fullList() {
    var m = location.pathname.match(/^\/search\/label\/([^\/]+)\/?$/);
    var arch = !m && /^\/search\/?$/.test(location.pathname) && !/[?&]q=/.test(location.search); /* the Archive: every post */
    if ((!m && !arch) || !document.querySelector('.kxs3.kxl') || !document.querySelector('.kctl')) return;
    var lab = m ? m[1] : '__all', F = FULL[lab];
    if (!F) {
      F = FULL[lab] = { es: null };
      fetch((m ? '/feeds/posts/summary/-/' + lab : '/feeds/posts/summary') + '?alt=json&max-results=500').then(function (r) { return r.json(); }).then(function (j) {
        F.es = (j.feed && j.feed.entry) || [];
        syncFull(lab, F.es);
      }).catch(function () { delete FULL[lab]; });
      document.addEventListener('click', function (ev) {
        if (!(ev.target.closest && ev.target.closest('.kctl')) || !F.es) return;
        [30, 250, 700].forEach(function (ms) { setTimeout(function () { syncFull(lab, F.es, true, true); }, ms); });
      }, true);
      return;
    }
    if (F.es) syncFull(lab, F.es);
  }

  function twoCol() {
    if (!/\/search\/label\/(Poetry|Literature|Letters|Stories)\b/i.test(location.pathname)) return;
    var e = document.querySelectorAll('.kxs3.kxl');
    for (var i = 0; i < e.length; i++) e[i].classList.add('kx2col');
  }

  /* topic strips (History etc.): the same small corner number as on the label pages, written by us only */
  function chips() {
    var lab = /^\/search\/label\//.test(location.pathname) || (/^\/search\/?$/.test(location.pathname) && !/[?&]q=/.test(location.search)); /* label pages number their own tiles (filtered ranks) */
    [].forEach.call(document.querySelectorAll(lab ? '.kxs3.kxt' : '.kxs3.kxt, .kxs3.kxl'), function (s) {
      var i = 0;
      [].forEach.call(s.children, function (t) {
        if (!t.classList.contains('kx-tile')) return;
        i++;
        var cv = t.querySelector('.kx-cv'); if (!cv) return;
        var kn = cv.querySelector('.kf-n');
        if (!kn) { kn = document.createElement('i'); kn.className = 'kf-n'; cv.appendChild(kn); }
        if (kn.textContent !== String(i)) kn.textContent = i;
      });
    });
  }


  /* v32: Recent / Archive & Series / Most read are built in several passes after the block scrolls into view
     (all posts in one list, a tall archive, then the pager). Keep the column contents hidden until the last
     pass is done, so readers never see the half-built block. Labels stay. Falls back to showing after 3 s. */
  function hold3() {
    var t = document.querySelector('.three');
    if (!t || t.classList.contains('k3hold')) return;
    t.classList.add('k3hold');
    var done = false, seenAt = 0, start = Date.now();
    function show() { if (done) return; done = true; clearInterval(iv); requestAnimationFrame(function () { requestAnimationFrame(function () { t.classList.add('k3ready'); }); }); }
    function listOk(c) { var s = c.querySelector('.kxs3, ol.klist'); return !!(s && s.querySelector('li, .kx-tile') && c.querySelector('.kx-pg')); }
    function ready() {
      var cols = [].filter.call(t.children, function (c) { return c.classList.contains('col'); });
      if (cols.length < 3) return false;
      var mid = cols[1], ka = mid.querySelector('.karchive');
      return listOk(cols[0]) && listOk(cols[2]) && !!(ka && ka.querySelector('.ka-year')) && !mid.querySelector('.ka-wait');
    }
    var iv = setInterval(function () {
      var r = t.getBoundingClientRect();
      if (!seenAt && r.top < window.innerHeight * 1.5 && r.bottom > 0) seenAt = Date.now();
      if (ready()) { setTimeout(show, 120); clearInterval(iv); }
      else if ((seenAt && Date.now() - seenAt > 3000) || Date.now() - start > 15000) show();
    }, 100);
  }

  /* Archive & Series column: line its rows up with Recent posts / Most read (see kafka-home-fix.css v36). */
  function alignArch() {
    var t = document.querySelector('.three');
    if (!t) return;
    var mid = t.querySelector(':scope > .col.col-stack');
    var left = [].filter.call(t.children, function (c) { return c.classList.contains('col') && c !== mid && c.querySelector('ol.klist > li'); })[0];
    if (!mid || !left) return;
    var lr = left.getBoundingClientRect(), mr = mid.getBoundingClientRect();
    var lis = [].filter.call(left.querySelectorAll('ol.klist > li'), function (li) { var r = li.getBoundingClientRect(); return r.height > 20 && r.left >= lr.left - 1 && r.right <= lr.right + 1; }).slice(0, 10);
    var ka = mid.querySelector('.karchive'), ser = mid.querySelector('.kserlist');
    var side = mr.width > 0 && lr.width > 0 && Math.abs(mr.top - lr.top) < 4 && Math.abs(mr.left - lr.left) > 40;
    if (!side || lis.length < 4 || !ka || !ser) { if (mid.classList.contains('karow')) mid.classList.remove('karow'); return; }
    var a = lis[0].getBoundingClientRect(), b = lis[1].getBoundingClientRect();
    /* rects are in zoomed pixels when the page uses CSS zoom; the custom properties are read as CSS pixels */
    var z = lis[0].offsetHeight ? lis[0].getBoundingClientRect().height / lis[0].offsetHeight : 1;
    if (!(z > 0.2 && z < 5)) z = 1;
    var st = mid.style, px = function (v) { return Math.round(v / z * 10) / 10 + 'px'; };
    if (lis.length < 10) { if (mid.classList.contains('karow')) mid.classList.remove('karow'); return; }
    var e = lis[4].getBoundingClientRect(), f = lis[5].getBoundingClientRect();
    var h = px(e.bottom - a.top), g = px(Math.max(0, b.top - a.bottom));
    if (st.getPropertyValue('--kr-half') !== h) st.setProperty('--kr-half', h);
    if (st.getPropertyValue('--kr-g') !== g) st.setProperty('--kr-g', g);
    mid.classList.add('karow');
    var nudge = function (name, el, target) {
      if (!el || target == null) return;
      var d = target - el.getBoundingClientRect().top;
      if (Math.abs(d) < 0.6) return;
      st.setProperty(name, px((parseFloat(st.getPropertyValue(name)) || 0) * z + d));
    };
    nudge('--kr-o1', ka, a.top);
    nudge('--kr-o2', ser, f.top);
    var bar = left.querySelector('.kx-bar'), more = mid.querySelector('.kser-more');
    if (bar && more && bar.getBoundingClientRect().height) {
      var br = bar.getBoundingClientRect(), mo = more.getBoundingClientRect();
      nudge('--kr-o3', more, mo.top + (br.top + br.height / 2) - (mo.top + mo.height / 2));
    }
  }

  /* shelf tiles (Movies/Books/Songs/Series): the same dark hover panel as the home page tiles, filled from the tile's own note */
  function shelfPanels() {
    [].forEach.call(document.querySelectorAll('.kafka-list .kshelf-strip > .kafka-item'), function (it) {
      if (it.querySelector(':scope > .kx-pn')) return;
      var note = it.querySelector('.kafka-item-note'), q = it.querySelector('.kafka-item-quote');
      var kb = note && note.querySelector('.kn-body'), kl = note && note.querySelector('.kn-label');
      if (note && !kb && note.querySelector('.kn-text')) return;
      var txt = ((kb && kb.textContent) || (note && note.textContent) || (q && q.textContent) || '').replace(/\s+/g, ' ').trim();
      if (!txt) return;
      var more = it.querySelector('.kafka-item-more a[href]'), img = it.querySelector('.kt-art img');
      var pn = document.createElement('div'); pn.className = 'kx-pn';
      var b = document.createElement('b'); b.textContent = (kl && kl.textContent.trim()) || 'Why I keep it';
      var pp = document.createElement('p'); pp.textContent = txt;
      pn.appendChild(b); pn.appendChild(pp);
      if (more) { var go = document.createElement('a'); go.className = 'kx-go'; go.href = more.getAttribute('href'); go.textContent = 'Read more \u203a'; pn.appendChild(go); }
      if (img && img.src) pn.style.setProperty('--pbg', 'url("' + img.src.replace(/"/g, '%22') + '")');
      it.appendChild(pn);
    });
  }

  /* every sideways strip opens at its first tile (the top post), until the reader touches anything */
  var LEFT = '.kafka-list .kshelf-strip, .kstart5, .k3list, .three .col ol.klist.kxs, ol.klist.kxs, .kxs3';
  var leftOff = false;
  function stripsLeft() {
    if (leftOff) return;
    [].forEach.call(document.querySelectorAll(LEFT), function (s) { if (s.scrollLeft > 0) s.scrollLeft = 0; });
  }
  function startLeft() {
    var stop = function () { leftOff = true; };
    ['pointerdown', 'touchstart', 'keydown'].forEach(function (ev) { document.addEventListener(ev, stop, { capture: true, passive: true }); });
    document.addEventListener('wheel', function (e) { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) stop(); }, { capture: true, passive: true });
    [0, 200, 600, 1200, 2000, 3000, 4500, 6500, 9000].forEach(function (t) { setTimeout(stripsLeft, t); });
    window.addEventListener('load', stripsLeft);
    window.addEventListener('pageshow', function () { leftOff = false; stripsLeft(); setTimeout(stripsLeft, 400); });
  }

  /* shelf tiles on desktop: key facts, genre pills and a tidbit from each item page (/shelf-facts.json, written at build) */
  var FACTS = null;
  function shelfDetails() {
    if (!document.querySelector('.kafka-list .kshelf-strip')) return;
    if (!FACTS) FACTS = fetch('/shelf-facts.json').then(function (r) { return r.json(); }).catch(function () { return {}; });
    FACTS.then(function (F) {
      [].forEach.call(document.querySelectorAll('.kafka-list .kshelf-strip > .kafka-item'), function (it) {
        if (it.querySelector(':scope > .kz-x')) return;
        var a = it.querySelector('.kafka-item-more a[href]'); if (!a) return;
        var o = F[pth(a.href)]; if (!o) return;
        var top = it === it.parentNode.firstElementChild && it.parentNode.children.length >= 4;
        var x = document.createElement('div'); x.className = 'kz-x';
        var el = function (tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
        (o.f || []).slice(0, top ? 4 : 3).forEach(function (f) { var r = el('p', 'kz-f'); r.appendChild(el('i', '', f[0])); r.appendChild(document.createTextNode(' ' + f[1])); x.appendChild(r); });
        var y = top ? el('div', 'kz-y') : x;
        if (o.t && o.t.length) { var t = el('p', 'kz-t'); o.t.slice(0, top ? 4 : 3).forEach(function (g) { t.appendChild(el('span', '', g)); }); y.appendChild(t); }
        if (top) {
          var q = it.querySelector('.kafka-item-quote'); if (q && q.textContent.trim()) y.appendChild(el('p', 'kz-q', q.textContent.trim()));
          var kb = it.querySelector('.kafka-item-note .kn-body') || it.querySelector('.kafka-item-note'), kl = it.querySelector('.kafka-item-note .kn-label');
          if (kb && kb.textContent.trim()) { var n = el('p', 'kz-n'); n.appendChild(el('b', '', (kl && kl.textContent.trim()) || 'Why I keep it')); n.appendChild(el('span', '', kb.textContent.trim())); y.appendChild(n); }
        }
        if (top && o.b && o.b.length) { var rb = el('p', 'kz-b'); rb.appendChild(el('b', '', 'Did you know?')); o.b.slice(0, 2).forEach(function (b) { rb.appendChild(el('span', '', b)); }); y.appendChild(rb); }
        else (o.b || []).slice(0, 1).forEach(function (b) { var r = el('p', 'kz-b'); r.appendChild(el('b', '', 'Did you know?')); r.appendChild(document.createTextNode(' ' + b)); y.appendChild(r); });
        if (top) { var go = el('a', 'kz-go', 'Facts & tidbits \u203a'); go.href = a.getAttribute('href'); y.appendChild(go); it.appendChild(x); it.appendChild(y); it.classList.add('kz-on'); return; }
        it.appendChild(x); it.classList.add('kz-on');
      });
    });
  }

  function init() {
    hold3(); startLeft();
    twoCol(); setInterval(twoCol, 1000); fullList(); setInterval(fullList, 500);
    cats(); listCats(); pagers(); chips(); startCats(); seriesOrder(); fillPanels(); lyrics(); featHeroDetails();
    var lt = 0, li2 = setInterval(function () { cats(); listCats(); pagers(); chips(); startCats(); seriesOrder(); fillPanels(); lyrics(); featHeroDetails(); shelfPanels(); shelfDetails(); if (++lt > 40) clearInterval(li2); }, 800);
    featPanels(); featHeroDetails(); setTimeout(featPanels, 1500); setTimeout(featHeroDetails, 1500); setTimeout(featPanels, 4000); setTimeout(featHeroDetails, 4000);
    new MutationObserver(function () { clearTimeout(cats._t); cats._t = setTimeout(function () { cats(); listCats(); chips(); startCats(); seriesOrder(); fillPanels(); lyrics(); featHeroDetails(); shelfPanels(); shelfDetails(); }, 120); }).observe(document.body, { childList: true, subtree: true });
    var f = 0;
    (function again() { if (!order() && ++f < 40) setTimeout(again, 400); })();
    watch();
    var n = 0;
    (function again() { tabs(); if (++n < 20 && !document.querySelector('.three > .ktabs3')) setTimeout(again, 300); })();
    var ak = 0, aiv = setInterval(function () { alignArch(); if (++ak > 60) clearInterval(aiv); }, 400);
    window.addEventListener('resize', function () { tabs(); clearTimeout(alignArch._t); alignArch._t = setTimeout(alignArch, 150); });
    window.addEventListener('orientationchange', function () { setTimeout(function () { tabs(); cleanAll(); }, 250); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
