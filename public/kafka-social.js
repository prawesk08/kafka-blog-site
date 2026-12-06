/* kafka-social v1: the sidebar "Latest on social media" box. Three tabs (X, Instagram, TikTok) in one slim box.
   X posts come from /p/x-feed.html, TikTok video ids from /p/tiktok-feed.html; the Instagram grid is filled by kafka-core (.igrid). */
(function () {
  var box = document.getElementById('ksoc');
  if (!box) return;
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var day = function (t) { var d = new Date(t); return isNaN(d) ? '' : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); };
  var pane = function (k) { return box.querySelector('.ksoc-p[data-k="' + k + '"]'); };
  var more = box.querySelector('.ksoc-more');
  var label = { x: 'More on X', ig: 'More on Instagram', tt: 'More on TikTok' };
  function data(url, id) {
    return fetch(url, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw 0; return r.text(); }).then(function (h) {
      var m = h.match(new RegExp('<pre[^>]*' + id + '[^>]*>([\\s\\S]*?)<\\/pre>'));
      if (!m) throw 0;
      var ta = document.createElement('textarea'); ta.innerHTML = m[1];
      return JSON.parse(ta.value);
    });
  }
  function fail(p, what) { p.innerHTML = '<p class="ksoc-wait">' + what + ' could not load just now.</p>'; }
  var done = {};
  function fillX() {
    var p = pane('x');
    data('/p/x-feed.html', 'kxfeed').then(function (d) {
      var ps = (d.posts || []).filter(function (x) { return x && /^\d+$/.test(x.id); }).slice(0, 3);
      if (!ps.length) throw 0;
      p.innerHTML = '<ul class="ksoc-x">' + ps.map(function (x) {
        var img = x.img && /^[\w\/.-]+$/.test(x.img) ? '<img alt="" loading="lazy" onerror="this.remove()" src="https://pbs.twimg.com/' + x.img + '?format=jpg&amp;name=thumb">' : '';
        return '<li><a href="https://x.com/naharchowck/status/' + x.id + '" rel="noopener" target="_blank">' + img +
          '<span class="ksx-t">' + esc(x.text || '').replace(/\n+/g, ' ') + '</span><span class="ksx-d">' + esc(day(x.time)) + '</span></a></li>';
      }).join('') + '</ul>';
    }).catch(function () { fail(p, 'X posts'); });
  }
  var tt = [], ti = 0;
  function showTT() {
    var p = pane('tt'), v = tt[ti];
    p.innerHTML = '<div class="ksoc-tt"><iframe allow="encrypted-media; fullscreen; picture-in-picture" allowfullscreen loading="lazy" title="TikTok video by @naharchowck" src="https://www.tiktok.com/player/v1/' + v.id +
      '?music_info=0&description=0&rel=0&autoplay=0&controls=1&progress_bar=1&play_button=1&fullscreen_button=1&volume_control=1&timestamp=0"></iframe></div>' +
      '<div class="ksoc-nav"><button type="button" data-d="-1" aria-label="Newer video"' + (ti ? '' : ' disabled') + '>‹</button><span>' + (ti + 1) + ' / ' + tt.length + (v.time ? ' · ' + esc(day(v.time)) : '') +
      '</span><button type="button" data-d="1" aria-label="Older video"' + (ti < tt.length - 1 ? '' : ' disabled') + '>›</button></div>';
  }
  function fillTT() {
    var p = pane('tt');
    data('/p/tiktok-feed.html', 'kttfeed').then(function (d) {
      tt = (d.videos || []).filter(function (v) { return v && /^\d+$/.test(v.id); }).slice(0, 10);
      if (!tt.length) throw 0;
      showTT();
    }).catch(function () { fail(p, 'TikTok videos'); });
    p.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-d]'); if (!b || b.disabled) return;
      ti = Math.max(0, Math.min(tt.length - 1, ti + +b.getAttribute('data-d'))); showTT();
    });
  }
  function open(k) {
    [].forEach.call(box.querySelectorAll('.ksoc-tabs button'), function (b) { b.setAttribute('aria-selected', b.getAttribute('data-k') === k ? 'true' : 'false'); });
    [].forEach.call(box.querySelectorAll('.ksoc-p'), function (p) { p.hidden = p.getAttribute('data-k') !== k; });
    if (more) { more.href = more.getAttribute('data-' + k); more.firstChild.nodeValue = label[k] + ' '; }
    if (!done[k]) { done[k] = 1; if (k === 'x') fillX(); else if (k === 'tt') fillTT(); }
  }
  box.querySelector('.ksoc-tabs').addEventListener('click', function (e) { var b = e.target.closest('button[data-k]'); if (b) open(b.getAttribute('data-k')); });
  /* load only when the box is near the screen */
  var go = function () { open('x'); };
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); go(); } }, { rootMargin: '600px 0px' });
    io.observe(box);
  } else go();
})();
