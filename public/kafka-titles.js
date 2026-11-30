/* One title style on every tile, sitewide: the title on its own line, the subtitle on a second, much smaller line.
   A title written "Title: Subtitle" is split at the colon. A post with a standfirst (the italic line under its
   headline) shows that as the subtitle. The words inside the link stay the same, so nothing else that reads them changes. */
(function () {
  var SEL = 'a.tt, article.kcard h3 > a, article.mini h4 > a, article.sq h3 > a, article.plane h3 > a, .k5-t, .kd-ptt, .PopularPosts a:not(:has(img))';
  var SUBS = null, src = document.currentScript && document.currentScript.src;
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  function path(h) { try { return new URL(h, location.origin).pathname; } catch (e) { return ''; } }
  function split(t) {
    var m = t.match(/^(.{5,}?)(\s*[:：]\s+)(\S.*)$/);
    return m ? [m[1], m[2], m[3]] : null;
  }
  function run() {
    var list;
    try { list = document.querySelectorAll(SEL); } catch (e) { list = document.querySelectorAll('a.tt, .k5-t, .kd-ptt'); }
    [].forEach.call(list, function (a) {
      if (a.firstElementChild) { if (!a.querySelector('.kt-m')) return; if (!SUBS || a.hasAttribute('data-sub') || a.querySelector('.kt-s')) return; }
      var t = (a.textContent || '').replace(/\s+/g, ' ').trim();
      if (!t) return;
      var s = split(t), sub = !s && SUBS ? SUBS[path(((a.closest && a.closest('a[href]')) || a).getAttribute('href') || '')] : '';
      if (s) {
        a.innerHTML = '<span class="kt-m">' + esc(s[0]) + '<i class="kt-c">' + esc(s[1]) + '</i></span><span class="kt-s">' + esc(s[2]) + '</span>';
        a.removeAttribute('data-sub');
      } else if (!a.firstElementChild) {
        a.innerHTML = '<span class="kt-m">' + esc(t) + '</span>';
      }
      if (!s && sub) a.setAttribute('data-sub', sub); 
      if (a.tagName === 'A' && !a.title) a.title = t;
      a.classList.toggle('kt-2', !!(s || sub));
    });
  }
  var q = 0;
  function soon() { clearTimeout(q); q = setTimeout(run, 60); }
  run();
  document.addEventListener('DOMContentLoaded', run);
  window.addEventListener('load', run);
  window.addEventListener('kafka:items', soon);
  document.addEventListener('click', function () { setTimeout(run, 400); }, true);
  [600, 1500, 3000, 6000, 10000].forEach(function (t) { setTimeout(run, t); });
  if (src) fetch(new URL('post-subs.json', src)).then(function (r) { return r.json(); }).then(function (j) { SUBS = j || {}; run(); }).catch(function () { SUBS = {}; });
})();
