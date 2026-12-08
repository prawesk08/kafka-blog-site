/* kafka-social v5: the sidebar "Latest on social media" box. Three tabs (X, Instagram, TikTok) in one slim box.
   X posts come from /p/x-feed.html, TikTok video ids from /p/tiktok-feed.html; the Instagram grid is filled by kafka-core (.igrid). */
(function () {
  var box = document.getElementById('ksoc');
  if (!box) return;
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var day = function (t) { var d = new Date(t); return isNaN(d) ? '' : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); };
  var pane = function (k) { return box.querySelector('.ksoc-p[data-k="' + k + '"]'); };
  var more = box.querySelector('.ksoc-more');
  var label = { x: 'More on X', ig: 'More on Instagram', tt: 'More on TikTok' };
  /* small JSON copy first (written at build), the old data page as a fallback; give up after 12 s so the box never sits on "Loading" */
  function get(url, ms) {
    var c = 'AbortController' in window ? new AbortController() : null, t = c && setTimeout(function () { c.abort(); }, ms);
    return fetch(url, c ? { signal: c.signal } : {}).then(function (r) { if (t) clearTimeout(t); if (!r.ok) throw 0; return r.text(); });
  }
  function data(url, id) {
    var json = url === '/p/x-feed.html' ? '/social/x.json' : '/social/tiktok.json';
    return get(json, 8000).then(function (t) { return JSON.parse(t); }).catch(function () {
      return get(url, 12000).then(function (h) {
        var m = h.match(new RegExp('<pre[^>]*' + id + '[^>]*>([\\s\\S]*?)<\\/pre>'));
        if (!m) throw 0;
        var ta = document.createElement('textarea'); ta.innerHTML = m[1];
        return JSON.parse(ta.value);
      });
    });
  }
  function fail(p, what) { p.innerHTML = '<p class="ksoc-wait">' + what + ' could not load just now. <a href="' + esc(more ? more.href : '#') + '" rel="noopener" target="_blank">Open the profile ↗</a></p>'; }
  var done = {};
  var PBS = 'https://pbs.twimg.com/';
  function pic(path, size) { /* pbs paths: media/ID, card_img/N/ID, amplify_video_thumb/.../x.jpg */
    if (!path || !/^[\w\/.-]+$/.test(path)) return '';
    return PBS + path + (/\.(jpe?g|png)$/.test(path) ? '' : '?format=jpg&name=' + (size || 'small'));
  }
  function fillX() {
    var p = pane('x');
    data('/p/x-feed.html', 'kxfeed').then(function (d) {
      var ps = (d.posts || []).filter(function (x) { return x && /^\d+$/.test(x.id); }).slice(0, 5);
      if (!ps.length) throw 0;
      /* every post gets a thumbnail: its own photo or link card, else the profile picture */
      var av = d.avatar && /^[\w\/.-]+$/.test(d.avatar) ? PBS + d.avatar + '_bigger.jpg' : 'https://assets.kafka.blog/basava-priest-king-800.jpg';
      p.innerHTML = '<ul class="ksoc-x">' + ps.map(function (x) {
        var src = pic(x.img) || av;
        return '<li><a href="https://x.com/naharchowck/status/' + x.id + '" rel="noopener" target="_blank" title="Open this post on X">' +
          '<img alt="" loading="lazy" decoding="async" width="56" height="56" src="' + esc(src) + '" data-av="' + esc(av) + '" class="' + (src === av ? 'ksx-av' : '') + '">' +
          '<span class="ksx-t">' + esc(x.text || '').replace(/\n+/g, ' ') + '</span><span class="ksx-d">' + esc(day(x.time)) + ' · on X ↗</span></a></li>';
      }).join('') + '</ul>';
      [].forEach.call(p.querySelectorAll('img[data-av]'), function (im) {
        im.addEventListener('error', function () { var a = im.getAttribute('data-av'); if (im.src !== a) { im.src = a; im.className = 'ksx-av'; } else im.style.visibility = 'hidden'; });
      });
    }).catch(function () { fail(p, 'X posts'); });
  }
  /* TikTok: a row of players that fills the box (3 across in a wide box, 2 on phones, 1 in a narrow sidebar), paged with ‹ › */
  var tt = [], ti = 0;
  function per() { var w = pane('tt').clientWidth; return w < 280 ? 1 : w < 380 ? 2 : 3; }
  function player(v) {
    return '<div class="ksoc-tt-c"><div class="ksoc-tt-f"><iframe allow="encrypted-media; fullscreen; picture-in-picture" allowfullscreen loading="lazy" title="TikTok video by @naharchowck" src="https://www.tiktok.com/player/v1/' + v.id +
      '?music_info=0&description=0&rel=0&autoplay=0&controls=1&progress_bar=0&play_button=1&fullscreen_button=1&volume_control=0&timestamp=0"></iframe></div>' +
      '<a class="ksoc-tt-l" href="https://www.tiktok.com/@naharchowck/video/' + v.id + '" rel="noopener" target="_blank">' + esc(day(v.time)) + ' ↗</a></div>';
  }
  function showTT() {
    var p = pane('tt'), n = per(), pages = Math.ceil(tt.length / n), pg = Math.floor(ti / n);
    p.innerHTML = '<div class="ksoc-tt" style="grid-template-columns:repeat(' + n + ',minmax(0,1fr));--kz:' + (n > 1 ? '.55' : '.7') + '">' + tt.slice(pg * n, pg * n + n).map(player).join('') + '</div>' +
      '<div class="ksoc-nav"><button type="button" data-d="-1" aria-label="Newer videos"' + (pg ? '' : ' disabled') + '>‹</button><span>' + (pg + 1) + ' / ' + pages +
      '</span><button type="button" data-d="1" aria-label="Older videos"' + (pg < pages - 1 ? '' : ' disabled') + '>›</button></div>';
  }
  function fillTT() {
    var p = pane('tt');
    data('/p/tiktok-feed.html', 'kttfeed').then(function (d) {
      tt = (d.videos || []).filter(function (v) { return v && /^\d+$/.test(v.id); }).slice(0, 12);
      if (!tt.length) throw 0;
      showTT();
    }).catch(function () { fail(p, 'TikTok videos'); });
    p.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-d]'); if (!b || b.disabled) return;
      var n = per(); ti = Math.max(0, Math.min(tt.length - 1, (Math.floor(ti / n) + +b.getAttribute('data-d')) * n)); showTT();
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
    var io = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); go(); } }, { rootMargin: '1500px 0px' });
    io.observe(box);
  } else go();
})();
