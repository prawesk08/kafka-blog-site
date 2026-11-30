/* The new admin (/admin/next/): Home, Posts and pages, Media. The editor itself is editor.js.
   These screens read one list made at build time (/_admin/index.json, see scripts/admin-index.mjs).
   This file changes no post. It does two things for the editor: it starts a rebuild after a save and watches for it
   to go live (publish), and it uploads pictures to public/media (upload). */
(function () {
  'use strict';
  var app = document.getElementById('app');
  var LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname); // local preview: no sign-in
  var PER = 60;
  var D = null;        // the list
  var S = { tab: 'all', filter: 'all', order: 'new', q: '', shown: PER, mtab: 'pics', mfilter: 'all', mq: '', mshown: PER, sel: null, readers: null };

  // ---------- small helpers ----------
  var esc = function (v) { return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
  var token = function () {
    try { return JSON.parse(localStorage.getItem('decap-cms-user') || localStorage.getItem('netlify-cms-user') || '{}').token || ''; } catch (e) { return ''; }
  };
  var authH = function () { var t = token(); return t ? { Authorization: 'token ' + t } : {}; };
  var GH = 'https://api.github.com/repos/prawesk08/kafka-blog-site/', BRANCH = 'astro-migration';
  var NE = ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'];
  var neNum = function (n) { return String(n).replace(/\d/g, function (d) { return NE[+d]; }); };
  var day = function (iso) { var d = new Date(iso); return isNaN(d) ? '' : d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }); };
  var ago = function (iso) {
    var m = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
    if (m < 1) return 'just now';
    if (m < 60) return m + ' min ago';
    if (m < 1440) return Math.round(m / 60) + ' h ago';
    return Math.round(m / 1440) + ' days ago';
  };
  // a soft wash per row, steady for each post (warm, sage, slate, rose, sand)
  var TINTS = ['rgba(201,164,114,.30)', 'rgba(143,156,134,.30)', 'rgba(154,168,181,.30)', 'rgba(184,154,160,.28)', 'rgba(185,178,164,.32)', 'rgba(196,143,126,.24)'];
  var tint = function (s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return TINTS[h % TINTS.length]; };
  var SERIES = { 'series-britannia': 'Roman Britannia', 'series-biology': 'Biology and Cancer' };
  var seriesName = function (k) { return SERIES[k] || k.replace(/^series-/, '').replace(/-/g, ' ').replace(/\b\w/g, function (c) { return c.toUpperCase(); }); };
  var isArticle = function (p) { return p.labels.some(function (l) { return /^(Articles|History|Science)$/.test(l); }); };
  // where a post opens today: the current editor
  // the old editor's address for a post, kept as a way back
  var oldUrl = function (p) {
    if (p.type === 'page') return '/admin/#/collections/pages/entries/' + p.file.replace(/^content\/pages\//, '').replace(/\.(html|md)$/, '');
    return '/admin/#/collections/' + (p.ext === 'md' ? 'posts' : 'posts_html') + '/entries/' + p.file.replace(/^content\/posts\//, '').replace(/\.(html|md)$/, '');
  };
  // posts and pages open in the new editor; the few written in Markdown still open in the old one
  var editUrl = function (p) { return p.ext === 'md' ? oldUrl(p) : '#/edit/' + p.file; };
  var NEW_URL = '#/new';
  var icon = function (d) { return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; };
  var I = {
    home: icon('<path d="M3 11l9-7 9 7v9a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1z"/>'),
    posts: icon('<path d="M5 4h14v16H5z"/><path d="M9 9h6M9 13h6M9 17h3"/>'),
    media: icon('<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2"/><path d="M21 17l-5-5-9 7"/>'),
    stats: icon('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'),
    edit: icon('<path d="M4 20h4l10-10-4-4L4 16z"/>'),
    out: icon('<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 01-1 1H5a1 1 0 01-1-1V7a1 1 0 011-1h5"/>'),
    search: icon('<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>'),
    up: icon('<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>'),
  };
  var img = function (src, cls, alt) { return src ? '<img class="' + cls + '" src="' + esc(src) + '" alt="' + esc(alt || '') + '" loading="lazy" decoding="async" referrerpolicy="no-referrer">' : '<span class="' + cls + '"></span>'; };
  var seg = function (name, cur, opts) {
    return '<div class="seg" role="group" aria-label="' + esc(name) + '">' + opts.map(function (o) {
      return '<button type="button" data-set="' + name + '" data-val="' + o[0] + '" class="' + (cur === o[0] ? 'on' : '') + (o[3] ? ' ne' : '') + '" aria-pressed="' + (cur === o[0]) + '">' + esc(o[1]) + (o[2] != null ? '<span class="n">' + o[2] + '</span>' : '') + '</button>';
    }).join('') + '</div>';
  };

  // ---------- shell ----------
  function shell(route, body) {
    var link = function (r, label, ic, extra) { return '<a href="#/' + r + '" class="' + (route === r ? 'on' : '') + '"' + (route === r ? ' aria-current="page"' : '') + '>' + ic + '<span>' + label + '</span>' + (extra || '') + '</a>'; };
    return '<div class="shell"><nav class="nav" aria-label="Admin"><div class="brand">Kafkaintherun</div>' +
      link('', 'Home', I.home) + link('posts', 'Posts', I.posts) + link('media', 'Media', I.media) +
      '<a href="/admin/">' + I.stats + '<span>Stats</span><small>current editor</small></a>' +
      '<div class="grow"></div><a class="new" href="' + NEW_URL + '">' + I.edit + '<span>New post</span></a></nav>' +
      '<main class="main"><div class="wrap">' + body + '</div></main></div>';
  }

  // ---------- Home ----------
  function home() {
    var live = D.posts.filter(function (p) { return !p.draft; }), drafts = D.posts.filter(function (p) { return p.draft; });
    var arts = live.filter(isArticle);
    var noTwin = arts.filter(function (p) { return !p.twin; }).length;
    var noBox = arts.filter(function (p) { return !p.short || !p.refs; }).length;
    var noAlt = D.pics.filter(function (p) { return !p.alt; }).length;
    var pairs = Math.floor(live.filter(function (p) { return p.twin; }).length / 2);
    var series = {};
    live.forEach(function (p) { if (p.series) { var s = (series[p.series] = series[p.series] || { en: 0, ne: 0 }); s[p.lang]++; } });
    var mini = function (p, right) {
      return '<a class="row" style="--tint:' + tint(p.path) + '" href="' + esc(editUrl(p)) + '">' + img(p.cover, 'thumb') + '<span class="g"><span class="t1' + (p.lang === 'ne' ? ' ne' : '') + '">' + esc(p.title || 'Untitled') + '</span><span class="t2">' + esc(right) + '</span></span></a>';
    };
    var need = function (n, title, sub, href) {
      return '<a class="row" href="' + href + '"><span class="g"><span class="t1">' + title + '</span><span class="t2">' + sub + '</span></span><span class="chip' + (n ? '' : ' sage') + '">' + (n ? n + ' to look at' : 'All done') + '</span></a>';
    };
    return '<section class="hero"><div><div class="hi">नमस्ते, बासभ</div><p>' +
      (drafts.length ? drafts.length + ' draft' + (drafts.length > 1 ? 's' : '') + ' waiting. ' : '') + '<span id="built">' + builtLine() + '</span></p></div>' +
      '<div class="bar"><a class="btn dark" href="' + NEW_URL + '">Write a new post</a></div></section>' +

      '<div class="grid4">' +
      '<div class="card"><div class="cap">Pages read today</div><div class="num" id="readers">' + (S.readers == null ? '…' : S.readers) + '</div><div class="t2">from your visitor counts</div></div>' +
      '<div class="card"><div class="cap">Posts</div><div class="num">' + live.length + '</div><div class="t2">' + pairs + ' Nepali ↔ English pairs</div></div>' +
      '<div class="card"><div class="cap">Pages</div><div class="num">' + D.pages.length + '</div><div class="t2">About, shelves, albums</div></div>' +
      '<div class="card"><div class="cap">Pictures</div><div class="num">' + D.pics.length + '</div><div class="t2">used across the site</div></div></div>' +

      '<div class="grid2"><section class="card"><h2>Keep writing</h2><div class="stack">' +
      (drafts.length ? drafts.map(function (p) { return mini(p, 'Draft · ' + (p.lang === 'ne' ? 'नेपाली' : 'English') + ' · ' + day(p.updated || p.date)); }).join('') : '<div class="empty">No drafts. Everything is published.</div>') +
      '</div></section>' +
      '<section class="card"><h2>Needs attention</h2><div class="stack">' +
      need(noTwin, 'Articles without a twin', 'No Nepali or English version linked yet', '#/posts?filter=notwin') +
      need(noBox, 'Articles missing In short or References', 'Checked against your post standard', '#/posts?filter=nobox') +
      need(noAlt, 'Pictures without a description', 'Alt text helps Google and screen readers', '#/media?filter=noalt') +
      '</div></section></div>' +

      '<div class="grid2"><section class="card"><h2>Series</h2>' +
      (Object.keys(series).sort().map(function (k) { var s = series[k]; return '<div class="kv"><span>' + esc(seriesName(k)) + '</span><span><b>' + s.en + '</b> English · <b class="ne">' + neNum(s.ne) + '</b> <span class="ne">नेपाली</span></span></div>'; }).join('') || '<div class="empty">No series yet.</div>') +
      '</section><section class="card"><h2>Recently published</h2><div class="stack">' +
      live.slice(0, 4).map(function (p) { return mini(p, (p.series ? seriesName(p.series) + ' · ' : '') + day(p.date)); }).join('') +
      '</div></section></div>';
  }

  // ---------- Posts and pages ----------
  var POST_FILTERS = {
    all: function () { return true; },
    notwin: function (p) { return p.type === 'post' && isArticle(p) && !p.twin; },
    nobox: function (p) { return p.type === 'post' && isArticle(p) && (!p.short || !p.refs); },
    noaudio: function (p) { return p.type === 'post' && !p.audio; },
    nofilm: function (p) { return p.type === 'post' && !p.film; },
  };
  function postRows() {
    var q = S.q.trim().toLowerCase();
    var list = S.tab === 'pages' ? D.pages : S.tab === 'all' ? D.posts.concat(D.pages) : D.posts;
    list = list.filter(function (p) {
      if (S.tab === 'en' || S.tab === 'ne') { if (p.lang !== S.tab) return false; }
      if (S.tab === 'drafts' && !p.draft) return false;
      if (!POST_FILTERS[S.filter](p)) return false;
      return !q || (p.title + ' ' + p.sub + ' ' + p.path + ' ' + p.labels.join(' ')).toLowerCase().indexOf(q) >= 0;
    });
    if (S.tab !== 'pages') list = list.slice().sort(function (a, b) { return (a.type === b.type ? 0 : a.type === 'post' ? -1 : 1) || (S.order === 'new' ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date)); });
    else if (S.order === 'old') list = list.slice().reverse();
    return list;
  }
  function postRow(p) {
    var ne = p.lang === 'ne';
    var sub = p.type === 'page' ? 'Page · ' + p.path
      : (p.series ? seriesName(p.series) + (p.part ? ' · Part ' + p.part : '') + ' · ' : '') + (p.sub || p.labels.slice(0, 2).join(', ')) + ' · ' + day(p.date);
    var mark = function (ok, label, title) { return '<span class="chip ' + (ok ? 'sage' : 'off') + '" title="' + title + (ok ? '' : ': missing') + '">' + label + '</span>'; };
    return '<div class="prow" style="--tint:' + tint(p.path) + '">' +
      '<span class="no' + (ne ? ' ne' : '') + '">' + (p.part ? (ne ? neNum(p.part) : p.part) : '') + '</span>' + img(p.cover, 'thumb') +
      '<a class="txt" href="' + esc(editUrl(p)) + '"><span class="t1' + (ne ? ' ne' : '') + '">' + esc(p.title || 'Untitled') + '</span><span class="t2' + (ne ? ' ne' : '') + '">' + esc(sub) + '</span></a>' +
      (p.type === 'post' ? '<span class="marks">' + mark(p.twin, 'EN↔ने', 'Twin post') + mark(p.audio, 'Listen', 'Narration') + mark(p.film, 'Film', 'Film') + '</span>' : '<span class="marks"></span>') +
      '<span class="st"><span class="chip ' + (p.draft ? 'gold' : 'sage') + '">' + (p.draft ? 'Draft' : 'Live') + '</span></span>' +
      '<a class="view" href="' + esc(p.path) + '" target="_blank" rel="noopener" aria-label="See it on the site" title="See it on the site">' + I.out + '</a></div>';
  }
  function posts() {
    var list = postRows(), P = D.posts;
    var n = function (f) { return P.filter(f).length; };
    return '<div class="head"><div><h1>Posts and pages</h1><p class="lead">Every post in one list, old and new. Choosing one opens it in the new editor.</p></div>' +
      '<label class="search">' + I.search + '<input id="q" type="search" aria-label="Search posts" placeholder="Search title or text" value="' + esc(S.q) + '"></label></div>' +
      '<div class="bar">' + seg('tab', S.tab, [['all', 'All', P.length + D.pages.length], ['en', 'English', n(function (p) { return p.lang === 'en'; })], ['ne', 'नेपाली', n(function (p) { return p.lang === 'ne'; }), 1], ['pages', 'Pages', D.pages.length], ['drafts', 'Drafts', n(function (p) { return p.draft; })]]) +
      seg('order', S.order, [['new', 'Newest'], ['old', 'Oldest']]) + '</div>' +
      '<div class="bar scroll">' + seg('filter', S.filter, [['all', 'Everything'], ['notwin', 'No twin'], ['nobox', 'No In short/Refs'], ['noaudio', 'No narration'], ['nofilm', 'No film']]) + '</div>' +
      '<div class="stack" id="rows">' + (list.slice(0, S.shown).map(postRow).join('') || '<div class="empty">Nothing matches.</div>') + '</div>' +
      (list.length > S.shown ? '<button type="button" class="btn more" data-more="shown">Show more</button>' : '') +
      '<p class="foot">Showing ' + Math.min(S.shown, list.length) + ' of ' + list.length + '. The three marks sit in the same place on every row: twin linked, narration found, film found. A dashed mark means missing.' +
      (D.audioKnown && D.films ? '' : ' The narration and film lists could not be read at the last rebuild, so those marks are empty for now.') + '</p>';
  }

  // ---------- Media ----------
  var byPath = null;
  var titleOf = function (path) { if (!byPath) { byPath = {}; D.posts.concat(D.pages).forEach(function (p) { byPath[p.path] = p; }); } return byPath[path]; };
  var full = function (src) { return src.charAt(0) === '/' ? location.origin + src : src; };
  function picList() {
    var q = S.mq.trim().toLowerCase();
    return D.pics.filter(function (p) {
      if (S.mfilter === 'noalt' && p.alt) return false;
      if (S.mfilter === 'here' && p.src.charAt(0) !== '/') return false;
      if (S.mfilter === 'unused' && p.used.length) return false;
      return !q || (p.alt + ' ' + p.name + ' ' + p.used.map(function (u) { var t = titleOf(u); return t ? t.title : u; }).join(' ')).toLowerCase().indexOf(q) >= 0;
    });
  }
  function detail(p) {
    if (!p) return '<aside class="card detail" aria-label="Picture details"><div class="empty">Choose a picture to see where it is used.</div></aside>';
    return '<aside class="card detail" aria-label="Picture details">' + img(p.thumb.replace(/=w320$/, '=w800'), '', p.alt) +
      '<div><span class="lbl">Description (alt text)</span><div class="val">' + (p.alt ? esc(p.alt) : '<span class="err">None yet</span>') + '</div></div>' +
      '<div><span class="lbl">Used in</span><div class="val">' + (p.used.map(function (u) { var t = titleOf(u); return '<a href="' + esc(t ? editUrl(t) : u) + '"' + (t && t.lang === 'ne' ? ' class="ne"' : '') + '>' + esc(t ? t.title : u) + '</a>'; }).join('') || 'Not used in any post yet') + '</div></div>' +
      '<div><span class="lbl">Address</span><div class="val">' + esc(full(p.src)) + '</div></div>' +
      '<div class="bar"><button type="button" class="btn sm dark" data-copy="' + esc(full(p.src)) + '">Copy address</button><a class="btn sm" href="' + esc(full(p.src)) + '" target="_blank" rel="noopener">Open full size</a></div></aside>';
  }
  function media() {
    var body;
    if (S.mtab === 'pics') {
      var list = picList();
      var sel = S.sel && list.filter(function (p) { return p.src === S.sel; })[0];
      body = '<div class="bar">' + seg('mfilter', S.mfilter, [['all', 'All', D.pics.length], ['noalt', 'No description', D.pics.filter(function (p) { return !p.alt; }).length], ['here', 'Uploaded here', D.pics.filter(function (p) { return p.src.charAt(0) === '/'; }).length], ['unused', 'Unused', D.pics.filter(function (p) { return !p.used.length; }).length]]) + '</div>' +
        '<div class="media"><div class="tiles">' + (list.slice(0, S.mshown).map(function (p) {
          return '<button type="button" class="tile' + (p.src === S.sel ? ' sel' : '') + '" data-pic="' + esc(p.src) + '">' + img(p.thumb, '', '') + '<b>' + esc(p.alt || p.name) + '</b><small>' + (p.fresh ? 'Just uploaded' : p.used.length ? 'Used in ' + p.used.length + (p.used.length > 1 ? ' places' : ' place') : 'Not used yet') + '</small></button>';
        }).join('') || '<div class="empty">Nothing matches.</div>') + '</div>' + detail(sel) + '</div>' +
        (list.length > S.mshown ? '<button type="button" class="btn more" data-more="mshown">Show more</button>' : '') +
        '<p class="foot">Showing ' + Math.min(S.mshown, list.length) + ' of ' + list.length + ' pictures. This is every picture the posts and pages use, wherever it is stored.</p>';
    } else if (S.mtab === 'audio') {
      var withA = D.posts.filter(function (p) { return p.audio; });
      body = !D.audioKnown ? '<div class="empty">The narration list could not be read at the last rebuild. It will appear after the next one.</div>'
        : '<div class="stack">' + withA.map(function (p) {
          return '<div class="frow" style="--tint:' + tint(p.path) + '">' + img(p.cover, 'thumb') + '<a class="txt" href="' + esc(editUrl(p)) + '"><span class="t1' + (p.lang === 'ne' ? ' ne' : '') + '">' + esc(p.title) + '</span><span class="t2">Narration · ' + (p.lang === 'ne' ? 'नेपाली' : 'English') + '</span></a>' +
            '<span class="chip ' + (p.audio.f ? 'sage' : 'off') + '">Female voice</span><span class="chip ' + (p.audio.m ? 'sage' : 'off') + '">Male voice</span></div>';
        }).join('') + '</div><p class="foot">' + withA.length + ' posts have narration. Read from the list on audio.kafka.blog at the last rebuild.</p>';
    } else {
      body = !D.films ? '<div class="empty">The film list could not be read at the last rebuild. It will appear after the next one.</div>'
        : '<div class="stack">' + D.films.map(function (f) {
          var p = titleOf(f.path), ne = f.lang === 'ne', m = Math.floor(f.seconds / 60), s = ('0' + (f.seconds % 60)).slice(-2);
          return '<div class="frow" style="--tint:' + tint(f.path) + '">' + img(p && p.cover, 'thumb') + '<a class="txt" href="' + esc(p ? editUrl(p) : f.path) + '"><span class="t1' + (ne ? ' ne' : '') + '">' + esc(f.title || (p && p.title) || f.path) + '</span><span class="t2">Film · ' + m + ':' + s + (p ? '' : ' · no post on the site') + '</span></a>' +
            '<span class="chip ' + (f.wide ? 'sage' : 'off') + '">Wide 16:9</span><span class="chip ' + (f.tall ? 'sage' : 'off') + '">Tall 9:16</span></div>';
        }).join('') + '</div><p class="foot">' + D.films.length + ' films. Read from the list on audio.kafka.blog at the last rebuild.</p>';
    }
    return '<div class="head"><div><h1>Media</h1><p class="lead">Every picture already used on the site, plus narration and films.</p></div>' +
      (S.mtab === 'pics' ? '<label class="btn dark upbtn">' + I.up + '<span>Upload pictures</span><input id="upfile" type="file" accept="image/*" multiple hidden></label>' : '') +
      (S.mtab === 'pics' ? '<label class="search">' + I.search + '<input id="mq" type="search" aria-label="Search pictures" placeholder="Search description or post" value="' + esc(S.mq) + '"></label>' : '') + '</div>' +
      '<div class="bar">' + seg('mtab', S.mtab, [['pics', 'Pictures'], ['audio', 'Narration'], ['films', 'Films']]) + '<span id="upstate" class="t2" role="status">' + esc(S.upnote || '') + '</span></div>' + body;
  }

  // ---------- routing and events ----------
  function route() {
    var h = location.hash.replace(/^#\/?/, ''), parts = h.split('?'), r = parts[0];
    var f = /(?:^|&)filter=(\w+)/.exec(parts[1] || '');
    if (f) { if (r === 'posts' && POST_FILTERS[f[1]]) { S.filter = f[1]; S.tab = 'all'; S.q = ''; } if (r === 'media') { S.mfilter = f[1]; S.mtab = 'pics'; S.mq = ''; } history.replaceState(null, '', '#/' + r); }
    if (/^edit\/content\/(posts|pages)\/[\w./-]+\.html$/.test(r) && r.indexOf('..') < 0) return r;
    if (r === 'new' || r === 'new/en' || r === 'new/ne') return 'new';
    return r === 'posts' || r === 'media' ? r : '';
  }
  // choose a picture already on the site (or type an address); used by the editor
  function pickPicture() {
    return new Promise(function (resolve) {
      var d = document.createElement('dialog'); d.className = 'kx-dlg wide';
      d.innerHTML = '<h2>Choose a picture</h2><label class="search">' + I.search + '<input type="search" aria-label="Search pictures" placeholder="Search description or post"></label>' +
        '<div class="tiles pick"></div><p class="err" hidden></p><div class="bar end"><label class="btn sm dark upbtn">' + I.up + '<span>Upload from this device</span><input type="file" accept="image/*" hidden></label><button type="button" class="btn sm" data-x="url">Use a web address instead</button><button type="button" class="btn sm" data-x="cancel">Cancel</button></div>';
      document.body.appendChild(d);
      var grid = d.querySelector('.pick'), input = d.querySelector('input');
      var done = function (v) { d.close(); d.remove(); resolve(v); };
      var fillGrid = function () {
        var q = input.value.trim().toLowerCase();
        var list = D.pics.filter(function (p) { return !q || (p.alt + ' ' + p.name + ' ' + p.used.map(function (u) { var t = titleOf(u); return t ? t.title : u; }).join(' ')).toLowerCase().indexOf(q) >= 0; }).slice(0, 48);
        grid.innerHTML = list.map(function (p) { return '<button type="button" class="tile" data-pic="' + esc(p.src) + '">' + img(p.thumb, '', '') + '<b>' + esc(p.alt || p.name) + '</b></button>'; }).join('') || '<div class="empty">Nothing matches.</div>';
      };
      input.addEventListener('input', fillGrid); fillGrid();
      var file = d.querySelector('input[type=file]'), errEl = d.querySelector('.err');
      file.addEventListener('change', function () {
        if (!file.files.length) return;
        errEl.hidden = true; grid.innerHTML = '<div class="empty">Uploading the picture…</div>';
        upload(file.files).then(function (pics) { done(pics[0]); }, function (e) { errEl.textContent = 'Not uploaded: ' + e.message; errEl.hidden = false; file.value = ''; fillGrid(); });
      });
      d.addEventListener('cancel', function (e) { e.preventDefault(); done(null); });
      d.addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b) return;
        if (b.dataset.x === 'cancel') return done(null);
        if (b.dataset.x === 'url') return done({ src: 'https://', alt: '' });
        if (b.dataset.pic) { var p = D.pics.filter(function (x) { return x.src === b.dataset.pic; })[0]; done({ src: p.src.charAt(0) === '/' ? 'https://www.kafka.blog' + p.src : p.src, alt: p.alt }); }
      });
      d.showModal();
    });
  }
  var editorOpts = null;
  function render(keep) {
    var r = route(), y = keep ? window.scrollY : 0, focus = keep && document.activeElement && document.activeElement.id;
    if (r.indexOf('edit/') === 0 || r === 'new') {
      var file = r.indexOf('edit/') === 0 ? r.slice(5) : '', p = file && D.posts.concat(D.pages).filter(function (x) { return x.file === file; })[0];
      editorOpts = { data: D, token: token(), file: file, lang: 'en', oldUrl: p ? oldUrl(p) : '', seriesName: seriesName, pickPicture: pickPicture, publish: publish, upload: upload, previewFor: previewFor };
      document.title = (p ? p.title : 'New post') + ' · Kafkaintherun admin';
      window.scrollTo(0, 0);
      return window.KEditor.mount(app, editorOpts);
    }
    editorOpts = null;
    app.innerHTML = shell(r, r === 'posts' ? posts() : r === 'media' ? media() : home());
    document.title = (r === 'posts' ? 'Posts' : r === 'media' ? 'Media' : 'Home') + ' · Kafkaintherun admin';
    window.scrollTo(0, y);
    if (focus) { var el = document.getElementById(focus); if (el) { el.focus(); var v = el.value; el.value = ''; el.value = v; } }
  }
  app.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b || editorOpts) return;
    if (b.dataset.set) {
      S[b.dataset.set] = b.dataset.val; S.shown = PER; S.mshown = PER; render(true);
    } else if (b.dataset.more) {
      S[b.dataset.more] += PER; render(true);
    } else if (b.dataset.pic) {
      S.sel = b.dataset.pic; render(true);
    } else if (b.dataset.copy) {
      var done = function () { b.textContent = 'Copied'; setTimeout(function () { b.textContent = 'Copy address'; }, 1500); };
      if (navigator.clipboard) navigator.clipboard.writeText(b.dataset.copy).then(done, function () {});
    } else if (b.id === 'signin') signIn();
  });
  var timer;
  app.addEventListener('input', function (e) {
    var id = e.target.id; if (editorOpts || (id !== 'q' && id !== 'mq')) return;
    S[id] = e.target.value; S.shown = PER; S.mshown = PER;
    clearTimeout(timer); timer = setTimeout(function () { render(true); }, 180);
  });
  app.addEventListener('change', function (e) {
    if (editorOpts || e.target.id !== 'upfile' || !e.target.files.length) return;
    var n = e.target.files.length;
    S.upnote = 'Uploading ' + (n > 1 ? n + ' pictures…' : 'the picture…'); render(true);
    upload(e.target.files).then(function (pics) {
      S.upnote = (pics.length > 1 ? pics.length + ' pictures' : 'Picture') + ' uploaded. Ready to use in a post now; on the site in about two minutes.';
      S.mfilter = 'here'; S.mq = ''; S.sel = pics[0].path; if (!editorOpts) render(true);
    }, function (err) { S.upnote = 'Not uploaded: ' + err.message; if (!editorOpts) render(true); });
  });
  window.addEventListener('hashchange', function () { if (D) render(false); });

  // ---------- publishing: start a rebuild, then watch until that build is the one being served ----------
  var PUB = { commit: '', state: '', seen: '', hook: false, start: 0, timer: null };
  function builtLine() { return PUB.state === 'building' ? 'The site is rebuilding now, about two minutes.' : 'The site was last rebuilt ' + ago(D.built) + '.'; }
  function pubTell() {
    if (editorOpts && editorOpts.onPublish) { try { editorOpts.onPublish(PUB.state); } catch (e) {} }
    var el = document.getElementById('built'); if (el) el.textContent = builtLine();
  }
  // commit = the save that has to reach the site. A later call simply replaces it: a newer build carries the older saves too.
  function publish(commit) {
    clearTimeout(PUB.timer);
    PUB.commit = commit; PUB.state = 'building'; PUB.seen = ''; PUB.start = Date.now(); PUB.hook = false;
    pubTell();
    fetch('/api/rebuild', { method: 'POST', headers: authH() }).then(function (r) { PUB.hook = r.ok; }, function () {}).then(function () {
      clearTimeout(PUB.timer); PUB.timer = setTimeout(pubPoll, 20000);
    });
  }
  function pubPoll() {
    var mine = PUB.commit;
    fetch('/_admin/build.json', { headers: authH(), cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (b) {
      if (!b) return false;
      // a build that does not name its commit: count it once it finished well after the save (a build takes over a minute)
      if (!/^[0-9a-f]{40}$/.test(b.commit || '')) return Date.parse(b.built) > PUB.start + 50000;
      if (b.commit === mine) return true;
      if (b.commit === PUB.seen) return false;
      PUB.seen = b.commit; // a different build is being served: does it already carry this save?
      return fetch(GH + 'compare/' + mine + '...' + b.commit, { headers: Object.assign({ Accept: 'application/vnd.github+json' }, authH()) })
        .then(function (r) { return r.ok ? r.json() : null; }).then(function (j) { return !!j && (j.status === 'ahead' || j.status === 'identical'); });
    }).catch(function () { return false; }).then(function (live) {
      if (mine !== PUB.commit) return; // a newer save took over
      if (live) { PUB.state = 'live'; pubTell(); return reloadIndex(); }
      // with no rebuild started from here, wait a while in case the site rebuilds by itself, then say so
      if (Date.now() - PUB.start > (PUB.hook ? 9 : 4) * 60000) { PUB.state = PUB.hook ? 'slow' : 'manual'; return pubTell(); }
      PUB.timer = setTimeout(pubPoll, 10000);
    });
  }
  // after a rebuild the list is new: read it again, in place, so open screens keep working
  function reloadIndex() {
    return fetch('/_admin/index.json', { headers: authH(), cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
      if (!d) return;
      Object.keys(D).forEach(function (k) { delete D[k]; }); Object.assign(D, d); byPath = null; mergeUploads();
      if (!editorOpts) render(true);
    }).catch(function () {});
  }

  // ---------- picture upload: into public/media, served as /media/<name> after the rebuild ----------
  var UP_KEY = 'kx-uploads', PREVIEW = {}; // PREVIEW: full-size copies kept for this visit, by site address
  var SITE = 'https://www.kafka.blog';
  function savedUploads() { try { return JSON.parse(localStorage.getItem(UP_KEY) || '[]'); } catch (e) { return []; } }
  // uploads the last rebuild does not know yet are shown from the small copies kept on this device
  function mergeUploads() {
    var have = {}; D.pics.forEach(function (p) { have[p.src] = 1; });
    var keep = savedUploads().filter(function (u) { return !have[u.src] && Date.now() - u.t < 3 * 864e5; }).slice(0, 24);
    try { localStorage.setItem(UP_KEY, JSON.stringify(keep)); } catch (e) {}
    keep.slice().reverse().forEach(function (u) { D.pics.unshift({ src: u.src, alt: '', used: [], thumb: u.thumb, name: u.name, fresh: true }); });
  }
  function previewFor(url) {
    var key = String(url || '').replace(SITE, '');
    if (PREVIEW[key]) return PREVIEW[key];
    var u = D.pics.filter(function (p) { return p.fresh && p.src === key; })[0];
    return u ? u.thumb : '';
  }
  function loadImage(url) {
    return new Promise(function (res, rej) { var i = new Image(); i.onload = function () { res(i); }; i.onerror = function () { rej(new Error('this picture could not be read. Try a JPG or PNG')); }; i.src = url; });
  }
  function toCanvas(im, max, white) {
    var k = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(im.naturalWidth * k)); c.height = Math.max(1, Math.round(im.naturalHeight * k));
    var x = c.getContext('2d'); if (white) { x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); }
    x.drawImage(im, 0, 0, c.width, c.height); return c;
  }
  var toBlob = function (c, type, q) { return new Promise(function (res) { c.toBlob(res, type, q); }); };
  var toBase64 = function (blob) { return new Promise(function (res, rej) { var r = new FileReader(); r.onload = function () { res(String(r.result).split(',')[1]); }; r.onerror = function () { rej(new Error('the file could not be read')); }; r.readAsDataURL(blob); }); };
  // Big photos are made lighter before they go up: at most 2000 pixels on the long side. Small ones go up untouched.
  function prepare(file) {
    if (!/^image\//.test(file.type)) return Promise.reject(new Error('"' + file.name + '" is not a picture'));
    var url = URL.createObjectURL(file), keepType = /^image\/(gif|svg\+xml)$/.test(file.type), png = file.type === 'image/png';
    return loadImage(url).then(function (im) {
      var thumb = toCanvas(im, 320, true).toDataURL('image/jpeg', 0.72);
      var small = Math.max(im.naturalWidth, im.naturalHeight) <= 2000 && file.size <= 900000 && /^image\/(jpeg|png|webp)$/.test(file.type);
      if (keepType || small) return { blob: file, ext: { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif', 'image/svg+xml': 'svg' }[file.type], thumb: thumb, url: url };
      return (png ? toBlob(toCanvas(im, 2000, false), 'image/png') : Promise.resolve(null)).then(function (b) {
        if (b && b.size <= 1500000) return { blob: b, ext: 'png', thumb: thumb, url: url };
        return toBlob(toCanvas(im, 2000, true), 'image/jpeg', 0.86).then(function (j) { return { blob: j, ext: 'jpg', thumb: thumb, url: url }; });
      });
    }).then(function (p) {
      if (!p.blob) throw new Error('this picture could not be prepared');
      if (p.blob.size > 8000000) throw new Error('"' + file.name + '" is too large (over 8 MB)');
      return p;
    });
  }
  var slug = function (s) { return s.toLowerCase().normalize('NFKD').replace(/[^\x00-\x7f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 50); };
  // one at a time (GitHub takes one change to a branch at a time), then one rebuild for all of them
  function upload(files) {
    var list = Array.prototype.slice.call(files), out = [], last = '';
    return list.reduce(function (chain, file, n) {
      return chain.then(function () { return prepare(file); }).then(function (p) {
        var name = (slug(file.name.replace(/\.[^.]+$/, '')) || 'picture') + '-' + (Date.now() + n).toString(36).slice(-5) + '.' + p.ext;
        return toBase64(p.blob).then(function (b64) {
          return fetch(GH + 'contents/public/media/' + name, { method: 'PUT', headers: Object.assign({ Accept: 'application/vnd.github+json', 'Content-Type': 'application/json' }, authH()), body: JSON.stringify({ message: 'Add picture ' + name + ' (admin)', content: b64, branch: BRANCH }) });
        }).then(function (r) {
          return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) throw new Error(r.status === 401 ? 'your sign-in has expired. Sign in again' : (j.message || 'GitHub said ' + r.status)); return j; });
        }).then(function (j) {
          var path = '/media/' + name; last = (j.commit && j.commit.sha) || last; PREVIEW[path] = p.url;
          var saved = savedUploads(); saved.unshift({ src: path, name: name, thumb: p.thumb, t: Date.now() });
          try { localStorage.setItem(UP_KEY, JSON.stringify(saved.slice(0, 24))); } catch (e) {}
          D.pics.unshift({ src: path, alt: '', used: [], thumb: p.thumb, name: name, fresh: true });
          out.push({ src: SITE + path, path: path, alt: '' });
        });
      });
    }, Promise.resolve()).then(function () { if (last) publish(last); return out; }, function (e) { if (last) publish(last); throw e; });
  }

  // ---------- sign-in (the same GitHub sign-in as the current editor) and loading ----------
  function gate(msg) {
    app.innerHTML = '<div class="signin"><h1>Kafkaintherun admin</h1><p class="lead">Sign in with GitHub, the same way as the current editor.</p>' +
      (msg ? '<p class="err">' + esc(msg) + '</p>' : '') + '<button type="button" class="btn dark" id="signin">Sign in with GitHub</button><a href="/admin/">Go to the current editor</a></div>';
  }
  function signIn() {
    var w = window.open('/api/auth?provider=github&scope=repo', 'kafka-signin', 'width=600,height=720');
    function onMsg(e) {
      if (e.origin !== location.origin || typeof e.data !== 'string') return;
      if (e.data === 'authorizing:github') { if (w) w.postMessage(e.data, e.origin); return; }
      var m = /^authorization:github:(success|error):(.*)$/.exec(e.data); if (!m) return;
      window.removeEventListener('message', onMsg);
      try {
        var j = JSON.parse(m[2]);
        if (m[1] !== 'success' || !j.token) return gate(j.message || 'Sign-in did not work. Please try again.');
        localStorage.setItem('decap-cms-user', JSON.stringify({ token: j.token, backendName: 'github' }));
        load();
      } catch (err) { gate('Sign-in did not work. Please try again.'); }
    }
    window.addEventListener('message', onMsg);
  }
  function load() {
    var t = token();
    if (!t && !LOCAL) return gate();
    app.innerHTML = '<p class="boot">Loading…</p>';
    var headers = t ? { Authorization: 'token ' + t } : {};
    fetch('/_admin/index.json', { headers: headers, cache: 'no-store' }).then(function (r) {
      if (r.status === 401) { gate('Your sign-in has expired. Please sign in again.'); return null; }
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    }).then(function (d) {
      if (!d) return;
      D = d; mergeUploads(); render(false);
      // today's readers, from the same counts the Stats tab uses
      fetch('/api/stats?range=day', { headers: headers }).then(function (r) { return r.ok ? r.json() : null; }).then(function (s) {
        if (!s || !s.buckets) { S.readers = '–'; } else S.readers = s.buckets.reduce(function (a, b) { return a + (b.n || 0); }, 0).toLocaleString();
        var el = document.getElementById('readers'); if (el) el.textContent = S.readers;
      }).catch(function () { S.readers = '–'; var el = document.getElementById('readers'); if (el) el.textContent = '–'; });
    }).catch(function (e) {
      app.innerHTML = '<div class="signin"><h1>Could not load</h1><p class="err">' + esc(e.message) + '</p><p class="lead">The list is made when the site rebuilds. If this is the first time, rebuild the site once.</p><a class="btn" href="/admin/">Go to the current editor</a></div>';
    });
  }
  load();
})();
