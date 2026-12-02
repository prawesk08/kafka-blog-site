/* Comments under a post. Approved comments come from /api/comments (worker/comments.js) when the box is near;
   the "are you human" check (Cloudflare Turnstile) loads only when a reader starts writing.
   A sent comment waits for बासभ's review in /admin before anyone else sees it. */
(function () {
  'use strict';
  var box = document.getElementById('comments');
  if (!box || !box.dataset.path || box.dataset.kc) return;
  box.dataset.kc = '1';
  var ne = box.dataset.lang === 'ne';
  var T = ne ? {
    anon: 'एक पाठक', wait: 'समीक्षा पर्खँदै', sending: 'पठाउँदै…',
    thanks: 'धन्यवाद! तपाईंको प्रतिक्रिया पुग्यो। बासभले पढेपछि यहाँ देखिनेछ।',
    check: 'कृपया पहिले “म मानिस हुँ” जाँच पूरा गर्नुहोस्।', empty: 'कृपया पहिले केही लेख्नुहोस्।',
    fail: 'पठाउन सकिएन। केही बेरपछि फेरि प्रयास गर्नुहोस्।', closed: 'प्रतिक्रिया अहिले बन्द छ।',
    links: 'कृपया दुईभन्दा बढी लिंक नराख्नुहोस्।', slow: 'धन्यवाद! अहिलेलाई धेरै प्रतिक्रिया भइसक्यो। पछि फेरि प्रयास गर्नुहोस्।'
  } : {
    anon: 'A reader', wait: 'Waiting for review', sending: 'Sending…',
    thanks: 'Thank you! Your comment arrived. It shows here once बासभ has read it.',
    check: 'Please finish the “I am human” check first.', empty: 'Please write something first.',
    fail: 'It did not send. Please try again in a moment.', closed: 'Comments are closed for now.',
    links: 'Please keep it to two links or fewer.', slow: 'Thank you! That is a lot of comments for now. Please try again later.'
  };
  var form = box.querySelector('.kc-form'), msg = form.querySelector('.kc-msg'), btn = form.querySelector('button[type=submit]');
  var F = form.elements;
  var list = box.querySelector('#top-ra'), wrap = box.querySelector('.comments');
  if (ne) form.setAttribute('lang', 'ne');
  var SITEKEY = null, widget = null, loaded = null;

  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
  var when = function (sec) {
    try { return new Intl.DateTimeFormat(ne ? 'ne-NP' : 'en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(sec * 1000)); } catch (e) { return ''; }
  };
  // a round initial for each comment, in a soft tone picked from the name (no red)
  var TONES = [['#e9dfcf', '#5c4a33'], ['#dfe6da', '#3f5338'], ['#dde3ea', '#3b4b5e'], ['#efe3cf', '#7a5a1e'], ['#e7dfe6', '#5a4458'], ['#e2e5dc', '#4a5142']];
  var initial = function (name) {
    var n = String(name || '').trim();
    try { if (window.Intl && Intl.Segmenter) { var it = new Intl.Segmenter().segment(n)[Symbol.iterator]().next(); if (!it.done) return it.value.segment.toUpperCase(); } } catch (e) {}
    return (Array.from(n)[0] || '·').toUpperCase();
  };
  var avatar = function (li) {
    var block = li.querySelector('.comment-block'); if (!block || block.querySelector('.kc-av')) return;
    var cite = block.querySelector('cite.user'), name = cite ? cite.textContent : '';
    var h = 0; for (var i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0;
    var t = TONES[h % TONES.length], av = document.createElement('span');
    av.className = 'kc-av'; av.setAttribute('aria-hidden', 'true'); av.textContent = initial(name || T.anon);
    av.style.setProperty('--kc-avbg', t[0]); av.style.setProperty('--kc-avtx', t[1]);
    block.insertBefore(av, block.firstChild);
    // older comments carry "March 18, 2025 at 1:01 AM": keep the date only
    var d = block.querySelector('.datetime a'); if (d) d.textContent = d.textContent.replace(/\s+at\s+\d.*$/, '');
  };
  var h2 = box.querySelector('h2'), badge = document.createElement('span');
  badge.className = 'kc-count'; if (h2) h2.appendChild(badge);
  var item = function (c, waiting) {
    var li = document.createElement('li');
    li.className = 'comment' + (waiting ? ' kc-wait' : '');
    if (c.id) li.id = 'k' + c.id;
    li.innerHTML = '<div class="comment-block"><div class="comment-header"><cite class="user">' + esc(c.name || T.anon) + '</cite>' +
      (waiting ? '<span class="kc-tag">' + T.wait + '</span>' : '<span class="datetime secondary-text"><a rel="nofollow" href="#k' + c.id + '">' + esc(when(c.created)) + '</a></span>') +
      '</div><p class="comment-content kc-text"></p></div>';
    li.querySelector('.kc-text').textContent = c.body;
    return li;
  };
  var count = function () {
    var n = list.children.length;
    wrap.setAttribute('data-num-comments', String(n));
    badge.textContent = n ? (ne ? String(n).replace(/\d/g, function (x) { return '०१२३४५६७८९'[x]; }) : String(n)) : '';
    Array.prototype.forEach.call(list.children, avatar);
  };
  count();
  var say = function (t, err) { msg.textContent = t || ''; msg.className = 'kc-msg' + (err ? ' err' : ''); };

  // approved comments
  var got = false;
  function load() {
    if (got) return; got = true;
    fetch('/api/comments?p=' + encodeURIComponent(box.dataset.path), { credentials: 'omit' })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        SITEKEY = j.sitekey || '';
        (j.comments || []).forEach(function (c) { list.appendChild(item(c)); });
        count();
        if (location.hash && /^#k\d+$/.test(location.hash)) { var t = document.getElementById(location.hash.slice(1)); if (t) t.scrollIntoView(); }
      })
      .catch(function () { SITEKEY = ''; });
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); load(); } }, { rootMargin: '800px 0px' });
    io.observe(box);
  } else load();
  if (/^#(comments|k\d+)$/.test(location.hash)) load();

  // the human check, loaded on the first touch of the form
  function sitekey() {
    if (SITEKEY !== null) return Promise.resolve(SITEKEY);
    got = false; load();
    return new Promise(function (res) { var n = 0, t = setInterval(function () { if (SITEKEY !== null || ++n > 50) { clearInterval(t); res(SITEKEY || ''); } }, 100); });
  }
  function human() {
    if (loaded) return loaded;
    loaded = sitekey().then(function (key) {
      if (!key) { say(T.closed, true); btn.disabled = true; return; }
      return new Promise(function (res) {
        window.kcTurnstileReady = function () {
          widget = window.turnstile.render(form.querySelector('.kc-check'), {
            sitekey: key, theme: 'light', size: 'flexible', language: ne ? 'ne' : 'auto', action: 'comment',
            callback: function () { if (msg.textContent === T.check) say(''); }
          });
          res();
        };
        var s = document.createElement('script');
        s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=kcTurnstileReady';
        s.async = true; s.defer = true;
        document.head.appendChild(s);
      });
    });
    return loaded;
  }
  form.addEventListener('focusin', human);
  // the comment field starts one line high, like the name, and grows with the text
  var grow = function () { var t = F.body; t.style.height = '44px'; t.style.height = Math.min(Math.max(t.scrollHeight + 2, 44), 360) + 'px'; t.style.overflowY = t.scrollHeight > 358 ? 'auto' : 'hidden'; };
  F.body.addEventListener('input', grow);
  F.body.addEventListener('focus', function () { if (!F.body.value) F.body.style.height = '88px'; });
  F.body.addEventListener('blur', function () { if (!F.body.value) F.body.style.height = ''; });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var body = F.body.value.trim(), name = F.name.value.trim();
    if (body.length < 2) { say(T.empty, true); F.body.focus(); return; }
    human().then(function () {
      var token = widget != null && window.turnstile ? window.turnstile.getResponse(widget) : '';
      if (!token) { if (SITEKEY) say(T.check, true); return; }
      btn.disabled = true; say(T.sending);
      fetch('/api/comments', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'omit',
        body: JSON.stringify({ p: box.dataset.path, name: name, body: body, website: F.website.value, token: token })
      }).then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
        .then(function (r) {
          btn.disabled = false;
          if (!r.ok) { say(T[r.j.error] || T.fail, true); if (window.turnstile) window.turnstile.reset(widget); return; }
          var mine = item({ name: name, body: body }, true); mine.classList.add('kc-new'); list.appendChild(mine); count();
          F.body.value = ''; F.body.style.height = ''; say(T.thanks);
          if (window.turnstile) window.turnstile.reset(widget);
        }, function () { btn.disabled = false; say(T.fail, true); });
    });
  });
})();
