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
  // what a picture is called in lists: its description (title part only), else the heading it sits with, else the file name
  var picName = function (p) {
    var a = String(p.alt || '').replace(/^Title:\s*/i, '').replace(/\s+-\s+Description:[\s\S]*$/i, '').trim();
    return a || p.label || p.name;
  };
  var noDesc = function (p) { return !p.alt && !p.label; };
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
    talk: icon('<path d="M21 12a8 8 0 01-11.6 7.1L4 20l1-4.6A8 8 0 1121 12z"/>'),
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
      link('stats', 'Stats', I.stats) +
      link('comments', 'Comments', I.talk, kcBadge()) +
      '<div class="grow"></div><a class="new" href="' + NEW_URL + '">' + I.edit + '<span>New post</span></a></nav>' +
      '<main class="main"><div class="wrap">' + body + '<p class="oldlink"><a href="/admin/?old=1">Open the old editor</a></p></div></main></div>';
  }

  // the Comments tab itself is comments.js; this is its badge (how many wait for review)
  function kcBadge() { var n = window.KComments && window.KComments.pending(); return '<b id="kc-badge" class="kc-badge"' + (n ? '' : ' hidden') + '>' + (n || '') + '</b>'; }
  var kcCtx = function () { return { auth: authH, titleOf: titleOf, tint: tint }; };

  // ---------- Home ----------
  function home() {
    var live = D.posts.filter(function (p) { return !p.draft; }), drafts = D.posts.filter(function (p) { return p.draft; });
    var arts = live.filter(isArticle);
    var noTwin = arts.filter(function (p) { return !p.twin; }).length;
    var noBox = arts.filter(function (p) { return !p.short || !p.refs; }).length;
    var noAlt = D.pics.filter(noDesc).length;
    var pairs = Math.floor(live.filter(function (p) { return p.twin; }).length / 2);
    var series = {};
    live.forEach(function (p) { if (p.series) { var s = (series[p.series] = series[p.series] || { en: 0, ne: 0 }); s[p.lang]++; } });
    var mini = function (p, right) {
      return '<a class="row" style="--tint:' + tint(p.path) + '" href="' + esc(editUrl(p)) + '">' + img(p.cover, 'thumb') + '<span class="g"><span class="t1' + (p.lang === 'ne' ? ' ne' : '') + '">' + esc(p.title || 'Untitled') + '</span><span class="t2">' + esc(right) + '</span></span></a>';
    };
    var need = function (n, title, sub, href) {
      return '<a class="row" href="' + href + '"><span class="g"><span class="t1">' + title + '</span><span class="t2">' + sub + '</span></span><span class="chip' + (n ? '' : ' sage') + '">' + (n ? n + ' to look at' : 'All done') + '</span></a>';
    };
    return '<section class="hero"><div class="hero-l"><div class="hi">नमस्ते, बासभ</div><p>' +
      (drafts.length ? drafts.length + ' draft' + (drafts.length > 1 ? 's' : '') + ' waiting. ' : '') + '<span id="built">' + builtLine() + '</span></p>' + livePill() +
      '<div class="bar"><a class="btn dark" href="' + NEW_URL + '">' + I.edit + ' Write a new post</a><a class="btn" href="#/stats">' + I.stats + ' Open stats</a></div></div>' + todayBox() + '</section>' +

      '<div class="strip">' +
      '<a href="#/posts"><span class="cap">Posts</span><b>' + live.length + '</b><span class="t2">' + pairs + ' Nepali ↔ English pairs</span></a>' +
      '<a href="#/posts"><span class="cap">Drafts</span><b>' + drafts.length + '</b><span class="t2">' + (drafts.length ? 'waiting to be finished' : 'nothing waiting') + '</span></a>' +
      '<a href="#/posts"><span class="cap">Pages</span><b>' + D.pages.length + '</b><span class="t2">About, shelves, albums</span></a>' +
      '<a href="#/media"><span class="cap">Pictures</span><b>' + D.pics.length + '</b><span class="t2">used across the site</span></a></div>' +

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
      '</div></section></div>' + topToday();
  }

  // ---------- Home, live: who is reading now and today's count, refreshed while the page is open ----------
  var HL = { on: false, timer: 0, now: null, tick: 0, day: null };
  function livePill() {
    var n = HL.now;
    return '<div class="live' + (n ? ' on' : '') + '" id="home-live" role="status"><i aria-hidden="true"></i>' +
      (n == null ? 'Checking who is reading…' : n ? num(n) + (n === 1 ? ' page' : ' pages') + ' opened in the last 5 minutes' : 'Nobody reading right now') + '</div>';
  }
  // today at a glance, in the Home header: the count, the shape of the last 24 hours, and the hour that led
  function todayBox() {
    var s = HL.day, bs = (s && s.buckets) || [], all = bs.reduce(function (a, b) { return a + (b.n || 0); }, 0);
    var best = bs.reduce(function (a, x) { return x.n > a.n ? x : a; }, bs[0] || { n: 0 }), trend = s && s.prev ? Math.round((all - s.prev) / s.prev * 100) : null;
    return '<a class="today" id="home-today" href="#/stats"><span class="cap">Pages read · last 24 hours</span><b class="num" id="readers">' + (s ? num(all) : '…') + '</b>' +
      '<span class="t2">' + (!s ? 'Reading the counts…' : (trend == null ? '' : '<span class="sx-chip ' + (trend >= 0 ? 'up' : 'down') + '">' + (trend >= 0 ? '↑ ' : '↓ ') + Math.abs(trend) + '%</span> ') + (best && best.n ? 'busiest around ' + esc(bucketLabel(best, 'day')) : 'nothing counted yet')) + '</span>' +
      (bs.length > 1 ? '<svg class="spark" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="hsg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4f46e5" stop-opacity=".28"/><stop offset="1" stop-color="#4f46e5" stop-opacity="0"/></linearGradient></defs><path d="' + linePath(bs.map(function (b) { return b.n; }), Math.max.apply(null, bs.map(function (b) { return b.n; }).concat([1]))) + ' L100,100 L0,100 Z" fill="url(#hsg)"/><path d="' + linePath(bs.map(function (b) { return b.n; }), Math.max.apply(null, bs.map(function (b) { return b.n; }).concat([1]))) + '" fill="none" stroke="#4f46e5" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>' : '<span class="spark"></span>') + '</a>';
  }
  function topToday() {
    var s = HL.day, rows = ((s && s.top) || []).filter(function (t) { return isPost(t.path); }).slice(0, 4), max = rows.length ? rows[0].n : 1;
    return '<section class="card" id="home-top"><div class="sx-ch"><h2>Most read in the last 24 hours</h2><a class="sx-link" href="#/stats">All stats</a></div><div class="sx-tops">' +
      (rows.map(function (t, i) { var l = pathLabel(t.path); return '<a class="sx-top" href="' + esc(t.path) + '" target="_blank" rel="noopener"><i class="bar" style="width:' + Math.max(2, Math.round(t.n / max * 100)) + '%"></i><span class="no">' + (i + 1) + '</span>' + img(l.cover, 'thumb') + '<span class="t' + (l.ne ? ' ne' : '') + '">' + esc(l.title) + '</span><b>' + num(t.n) + '</b></a>'; }).join('') ||
        '<div class="empty">' + (s ? 'No post has been opened in the last 24 hours.' : 'Reading the counts…') + '</div>') + '</div></section>';
  }
  function homeTick() {
    if (document.hidden) return;
    statsFetch('realtime').then(function (j) {
      HL.now = j.liveNow || 0; ST.live = j; if (j.total != null) ST.total = j.total;
      var el = document.getElementById('home-live'); if (el) el.outerHTML = livePill();
    }).catch(function () {});
    statsFetch('day').then(function (s) {
      var v = (s.buckets || []).reduce(function (a, b) { return a + (b.n || 0); }, 0).toLocaleString(), changed = S.readers !== v;
      HL.day = s; S.readers = v;
      var box = document.getElementById('home-today'); if (box) box.outerHTML = todayBox();
      var tp = document.getElementById('home-top'); if (tp) tp.outerHTML = topToday();
      var el = document.getElementById('readers'); if (el && changed) el.classList.add('flash');
    }).catch(function () {});
    // a new build (a post went live, from here or anywhere): refresh the lists without a reload
    if (++HL.tick % 2 === 0) fetch('/_admin/build.json', { headers: authH(), cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (b) {
      if (b && D && b.built && b.built !== D.built && PUB.state !== 'building') reloadIndex();
    }).catch(function () {});
  }
  function homeWatch(on) {
    if (on === HL.on) return;
    HL.on = on; clearInterval(HL.timer);
    if (!on) return;
    homeTick(); HL.timer = setInterval(homeTick, 60000);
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
      if (S.mfilter === 'noalt' && !noDesc(p)) return false;
      if (S.mfilter === 'here' && p.src.charAt(0) !== '/') return false;
      if (S.mfilter === 'unused' && p.used.length) return false;
      return !q || (p.alt + ' ' + (p.label || '') + ' ' + p.name + ' ' + p.used.map(function (u) { var t = titleOf(u); return t ? t.title : u; }).join(' ')).toLowerCase().indexOf(q) >= 0;
    });
  }
  function detail(p) {
    if (!p) return '<aside class="card detail" aria-label="Picture details"><div class="empty">Choose a picture to see where it is used.</div></aside>';
    return '<aside class="card detail" aria-label="Picture details">' + img(p.thumb.replace(/=w320$/, '=w800'), '', p.alt) +
      '<div><span class="lbl">Description (alt text)</span><div class="val">' + (p.alt ? esc(p.alt) : p.label ? 'Decorative. It sits beside the heading “' + esc(p.label) + '”, which names it.' : '<span class="err">None yet</span>') + '</div></div>' +
      '<div><span class="lbl">Used in</span><div class="val">' + (p.used.map(function (u) { var t = titleOf(u); return '<a href="' + esc(t ? editUrl(t) : u) + '"' + (t && t.lang === 'ne' ? ' class="ne"' : '') + '>' + esc(t ? t.title : u) + '</a>'; }).join('') || 'Not used in any post yet') + '</div></div>' +
      '<div><span class="lbl">Address</span><div class="val">' + esc(full(p.src)) + '</div></div>' +
      '<div class="bar"><button type="button" class="btn sm dark" data-copy="' + esc(full(p.src)) + '">Copy address</button><a class="btn sm" href="' + esc(full(p.src)) + '" target="_blank" rel="noopener">Open full size</a></div></aside>';
  }
  function media() {
    var body;
    if (S.mtab === 'pics') {
      var list = picList();
      var sel = S.sel && list.filter(function (p) { return p.src === S.sel; })[0];
      body = '<div class="bar">' + seg('mfilter', S.mfilter, [['all', 'All', D.pics.length], ['noalt', 'No description', D.pics.filter(noDesc).length], ['here', 'Uploaded here', D.pics.filter(function (p) { return p.src.charAt(0) === '/'; }).length], ['unused', 'Unused', D.pics.filter(function (p) { return !p.used.length; }).length]]) + '</div>' +
        '<div class="media"><div class="tiles">' + (list.slice(0, S.mshown).map(function (p) {
          return '<button type="button" class="tile' + (p.src === S.sel ? ' sel' : '') + '" data-pic="' + esc(p.src) + '">' + img(p.thumb, '', '') + '<b>' + esc(picName(p)) + '</b><small>' + (p.fresh ? 'Just uploaded' : p.used.length ? 'Used in ' + p.used.length + (p.used.length > 1 ? ' places' : ' place') : 'Not used yet') + '</small></button>';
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

  // ---------- Stats ----------
  // Numbers come from the site's own visitor counts (/api/stats). They count pages read, not people.
  var ST = { range: 'day', data: null, err: '', total: null, shown: 0, live: null, table: false, timer: null, on: false, top: 'posts', aud: 'refs', pick: null };
  var num = function (n) { return Number(n || 0).toLocaleString('en-US'); };
  var C_NE = '#4f46e5', C_EN = '#0ea5e9', C_OT = '#f59e0b'; // checked for colour-blind separation on the card background
  var regionName = (function () { var dn = null; try { dn = new Intl.DisplayNames(['en'], { type: 'region' }); } catch (e) {} return function (c) { if (!c || c === 'XX') return 'Unknown'; try { return (dn && dn.of(c)) || c; } catch (e) { return c; } }; })();
  var pathLabel = function (path) {
    var t = titleOf(path); if (t) return { title: t.title || path, ne: t.lang === 'ne', cover: t.cover };
    if (path === '/' || path === '/index.html') return { title: 'Home page' };
    var m = /^\/search\/label\/(.+?)(?:\.html)?$/.exec(path); if (m) { var l = m[1]; try { l = decodeURIComponent(l); } catch (e) {} return { title: 'List: ' + l }; }
    if (/^\/search/.test(path)) return { title: 'Search results' };
    if ((m = /^\/(\d{4})\/(\d{2})\/?$/.exec(path))) return { title: 'Archive ' + m[1] + '-' + m[2] };
    return { title: path };
  };
  function statsFetch(range) {
    return fetch('/api/stats?range=' + range, { headers: authH(), cache: 'no-store' }).then(function (r) { if (!r.ok) throw new Error(r.status === 401 ? 'Your sign-in has expired. Reload and sign in again.' : r.status === 503 ? 'The counting database has used up today\'s free reads. The numbers come back at midnight UTC.' : 'The counts could not be read (' + r.status + ').'); return r.json(); });
  }
  function statsLoad() {
    var want = ST.range; ST.err = '';
    statsFetch(want).then(function (j) {
      if (want !== ST.range) return;
      ST.data = j; ST.live = j; if (j.total != null) ST.total = j.total;
      if (ST.on) render(true);
    }).catch(function (e) { ST.err = e.message; if (ST.on) render(true); });
  }
  // while the page is open: the counter and "reading right now" refresh every minute from the light, last-half-hour call
  function statsWatch(on) {
    if (on === ST.on) { if (on) roll(); return; }
    ST.on = on; clearInterval(ST.timer);
    if (!on) return;
    if (!ST.data) statsLoad();
    roll();
    ST.timer = setInterval(function () {
      if (document.hidden) return;
      statsFetch('realtime').then(function (j) {
        ST.live = j; if (j.total != null) ST.total = j.total;
        if (ST.range === 'realtime') { ST.data = j; return render(true); }
        roll(); var el = document.getElementById('st-live'); if (el) el.outerHTML = liveStrip();
        var tl = document.querySelector('.sx-tiles'); if (tl) tl.outerHTML = spanTiles(ST.data);
      }).catch(function () {});
    }, 60000);
  }
  // the rolling counter: one column of 0 to 9 per digit, slid to the right number
  function odo(n) {
    var txt = num(n); while (txt.replace(/,/g, '').length < 5) txt = '0' + txt;
    txt = Number(txt.replace(/,/g, '')) === n && txt.indexOf(',') < 0 && txt.length > 3 ? txt.slice(0, -3) + ',' + txt.slice(-3) : txt;
    return txt.split('').map(function (c) {
      return c === ',' ? '<span class="od-c" aria-hidden="true">,</span>' : '<span class="od" aria-hidden="true"><span class="od-s" data-d="' + c + '" style="transform:translateY(-' + (+c * 10) + '%)">' + '0123456789'.split('').map(function (d) { return '<span>' + d + '</span>'; }).join('') + '</span></span>';
    }).join('');
  }
  function roll() {
    var box = document.getElementById('odo'); if (!box || ST.total == null) return;
    var from = ST.shown;
    if (odo(ST.total).length !== box.innerHTML.length || !box.firstChild) box.innerHTML = odo(from);
    box.setAttribute('aria-label', num(ST.total) + ' pages read, all time');
    var a = odo(ST.total).match(/data-d="\d"/g) || [], cols = box.querySelectorAll('.od-s');
    if (a.length !== cols.length) { box.innerHTML = odo(from); cols = box.querySelectorAll('.od-s'); }
    // set the old digits first, then slide to the new ones on the next frame
    var want = odo(ST.total).match(/data-d="(\d)"/g).map(function (x) { return +x.slice(8, 9); });
    requestAnimationFrame(function () { requestAnimationFrame(function () {
      Array.prototype.forEach.call(cols, function (c, i) { c.style.transform = 'translateY(-' + (want[i] * 10) + '%)'; });
      ST.shown = ST.total;
    }); });
  }
  var flag = function (c) { return /^[A-Z]{2}$/.test(c || '') && c !== 'XX' ? String.fromCodePoint(127397 + c.charCodeAt(0), 127397 + c.charCodeAt(1)) : '🌐'; };
  var postPaths = null;
  var isPost = function (path) { if (!postPaths) { postPaths = {}; D.posts.forEach(function (p) { postPaths[p.path] = 1; }); } return !!postPaths[path]; };
  // what is being read right now: the count, then the pages behind it
  function liveStrip() {
    var j = ST.live || {}, feed = j.liveFeed || [], seen = {}, rows = [], n = j.liveNow || 0;
    feed.forEach(function (f) { var r = seen[f.path]; if (!r) { r = seen[f.path] = { path: f.path, n: 0, cs: [] }; rows.push(r); } r.n++; if (r.cs.indexOf(f.country) < 0) r.cs.push(f.country); });
    return '<section class="card sx-live" id="st-live" aria-live="polite"><div class="sx-lh"><span class="sx-dot' + (n ? ' on' : '') + '" aria-hidden="true"></span><b>' + num(n) + '</b><span>' + (n === 1 ? 'page opened' : 'pages opened') + ' in the last 5 minutes</span><span class="sx-auto">Updates by itself</span></div>' +
      (rows.length ? '<div class="sx-lrows">' + rows.slice(0, 3).map(function (r) {
        var l = pathLabel(r.path);
        return '<div class="sx-lrow"><span class="sx-fl" aria-hidden="true">' + r.cs.slice(0, 3).map(flag).join('') + '</span><span class="t' + (l.ne ? ' ne' : '') + '">' + esc(l.title) + '</span><span class="c">' + esc(r.cs.slice(0, 2).map(regionName).join(', ')) + '</span></div>';
      }).join('') + '</div>' : '<p class="sx-quiet">Nobody has opened a page in the last half hour.</p>') + '</section>';
  }
  function bucketLabel(b, range) {
    if (range === 'day' && b.key) { var d = new Date(b.key + ':00:00Z'); return isNaN(d) ? b.label : d.toLocaleTimeString([], { hour: 'numeric' }); }
    if (b.key && b.key.length === 10) { var x = new Date(b.key + 'T12:00:00Z'); return isNaN(x) ? b.label : x.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }); }
    return b.label === 'Now' ? 'Now' : String(b.label).replace(/^-(\d+)m$/, '$1 min ago');
  }
  var WORD = { realtime: 'last half hour', day: 'last 24 hours', week: 'last 7 days', month: 'last 30 days', '90d': 'last 90 days' };
  var BEFORE = { day: 'the 24 hours before', week: 'the 7 days before', month: 'the 30 days before', '90d': 'the 90 days before' };
  // the numbers the top card shows: the whole period, or one day or hour when it is picked on the chart
  function heroVals(i) {
    var j = ST.data, bs = j.buckets, b = i == null ? null : bs[i];
    var sum = function (k) { return bs.reduce(function (a, x) { return a + (x[k] || 0); }, 0); };
    var all = b ? b.n : sum('n'), ne = b ? b.ne : sum('ne'), en = b ? b.en : sum('en'), ot = Math.max(0, all - ne - en), sub = '';
    if (b) sub = '<span class="sx-hint">Showing this ' + (ST.range === 'day' ? 'hour' : ST.range === 'realtime' ? 'moment' : 'day') + ' only. Tap it again for the whole period.</span>';
    else {
      var trend = j.prev ? Math.round((all - j.prev) / j.prev * 100) : null;
      sub = (trend == null ? '' : '<span class="sx-chip ' + (trend >= 0 ? 'up' : 'down') + '">' + (trend >= 0 ? '↑ ' : '↓ ') + Math.abs(trend) + '%</span><span>than ' + BEFORE[ST.range] + '</span>');
    }
    return { cap: b ? bucketLabel(b, ST.range) : 'Pages read · ' + WORD[ST.range], all: all, sub: sub, parts: [['<span class="ne">नेपाली</span> posts', ne, C_NE], ['English posts', en, C_EN], ['Home, lists and shelves', ot, C_OT]] };
  }
  function splitHtml(v) {
    var pct = function (x) { return v.all ? Math.round(x / v.all * 100) : 0; };
    return '<div class="sx-split" role="img" aria-label="Share of pages read by kind">' + v.parts.map(function (p) { return p[1] ? '<i style="flex:' + p[1] + ';background:' + p[2] + '"></i>' : ''; }).join('') + '</div>' +
      '<div class="sx-keys">' + v.parts.map(function (p) { return '<div class="sx-key"><i style="background:' + p[2] + '"></i><span class="k">' + p[0] + '</span><b>' + num(p[1]) + '</b><span class="p">' + pct(p[1]) + '%</span></div>'; }).join('') + '</div>';
  }
  function paintHero(i) {
    if (!ST.data || !document.getElementById('sx-big')) return;
    ST.pick = i; var v = heroVals(i), set = function (id, h) { var el = document.getElementById(id); if (el) el.innerHTML = h; };
    set('sx-cap', esc(v.cap)); set('sx-big', num(v.all)); set('sx-sub', v.sub); set('sx-mix', splitHtml(v));
    Array.prototype.forEach.call(document.querySelectorAll('.sx-col'), function (c, k) { c.classList.toggle('on', k === i); c.setAttribute('aria-pressed', k === i); });
  }
  // a round number just above the tallest point, so the scale on the left reads cleanly
  function niceTop(max) {
    if (max <= 4) return 4;
    var p = Math.pow(10, Math.floor(Math.log10(max))), n = max / p;
    return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 4 ? 4 : n <= 5 ? 5 : n <= 8 ? 8 : 10) * p;
  }
  // a smooth line through the values, drawn in a 100 by 100 box
  function linePath(vals, top) {
    var n = vals.length, pts = vals.map(function (v, i) { return [(i + 0.5) / n * 100, 96 - v / top * 88]; }), d = 'M0,' + pts[0][1].toFixed(2) + ' L' + pts[0][0].toFixed(2) + ',' + pts[0][1].toFixed(2);
    for (var i = 1; i < n; i++) { var a = pts[i - 1], p = pts[i], mx = ((a[0] + p[0]) / 2).toFixed(2); d += ' C' + mx + ',' + a[1].toFixed(2) + ' ' + mx + ',' + p[1].toFixed(2) + ' ' + p[0].toFixed(2) + ',' + p[1].toFixed(2); }
    return d + ' L100,' + pts[n - 1][1].toFixed(2);
  }
  function chart(buckets, range) {
    var nB = buckets.length, max = Math.max.apply(null, buckets.map(function (b) { return b.n; }).concat([1]));
    if (ST.table) {
      return '<div class="st-tablewrap"><table class="st-table"><thead><tr><th scope="col">When</th><th scope="col"><span class="ne">नेपाली</span> posts</th><th scope="col">English posts</th><th scope="col">Other pages</th><th scope="col">All</th></tr></thead><tbody>' +
        buckets.slice().reverse().map(function (b) { return '<tr><th scope="row">' + esc(bucketLabel(b, range)) + '</th><td>' + num(b.ne) + '</td><td>' + num(b.en) + '</td><td>' + num(b.n - b.ne - b.en) + '</td><td>' + num(b.n) + '</td></tr>'; }).join('') + '</tbody></table></div>';
    }
    var top = niceTop(max), d = linePath(buckets.map(function (b) { return b.n; }), top);
    var Y = function (v) { return 96 - v / top * 88; };
    return '<div class="sx-chart"><div class="sx-grid" aria-hidden="true">' + [top, top / 2, 0].map(function (v) { return '<span style="top:' + Y(v) + '%"><b>' + num(v) + '</b></span>'; }).join('') + '</div>' +
      '<div class="sx-plot"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="sxg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4f46e5" stop-opacity=".30"/><stop offset="1" stop-color="#4f46e5" stop-opacity="0"/></linearGradient></defs>' +
      '<path d="' + d + ' L100,100 L0,100 Z" fill="url(#sxg)"/><path d="' + d + '" fill="none" stroke="#4f46e5" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>' +
      '<div class="sx-cols" role="group" aria-label="Pick a point to see only that time">' + buckets.map(function (b, i) {
        return '<button type="button" class="sx-col' + (ST.pick === i ? ' on' : '') + '" data-b="' + i + '" data-tip="' + esc(bucketLabel(b, range) + ' · ' + num(b.n)) + '" aria-pressed="' + (ST.pick === i) + '" aria-label="' + esc(bucketLabel(b, range) + ': ' + num(b.n) + ' pages read') + '"><i style="top:' + Y(b.n).toFixed(2) + '%"></i></button>';
      }).join('') + '</div></div></div><div class="sx-x' + (nB > 10 ? ' few' : '') + '" aria-hidden="true">' + (nB > 10 ? [0, Math.round((nB - 1) / 3), Math.round((nB - 1) * 2 / 3), nB - 1].map(function (i) { return '<span>' + esc(bucketLabel(buckets[i], range)) + '</span>'; }).join('') : buckets.map(function (b) { return '<span>' + esc(bucketLabel(b, range)) + '</span>'; }).join('')) + '</div>';
  }
  // the short facts under the big number
  var DEV = { mobile: 'Phone', desktop: 'Computer', tablet: 'Tablet', bot: 'Robots' };
  var devName = function (k) { return DEV[k] || (k ? k.charAt(0).toUpperCase() + k.slice(1) : 'Unknown'); };
  var refName = function (h) { return h === '(direct)' || !h ? 'Direct' : h; };
  function facts(j) {
    var bs = j.buckets || [], all = bs.reduce(function (a, b) { return a + b.n; }, 0), unit = ST.range === 'day' ? 'hour' : ST.range === 'realtime' ? '5 minutes' : 'day';
    var best = bs.reduce(function (a, x) { return x.n > a.n ? x : a; }, bs[0] || { n: 0 });
    var tp = (j.top || []).filter(function (t) { return isPost(t.path); })[0], tl = tp ? pathLabel(tp.path) : null, c = (j.countries || [])[0], r = (j.refs || [])[0];
    var share = function (rows, row) { var t = rows.reduce(function (a, x) { return a + x.n; }, 0); return t && row ? Math.round(row.n / t * 100) + '% of visits' : 'nothing counted'; };
    var dv = (j.devices || []).filter(function (d) { return d.kind !== 'bot'; }), d0 = dv[0], nc = (j.countries || []).filter(function (x) { return x.code && x.code !== 'XX'; }).length;
    var postReads = (j.top || []).filter(function (t) { return isPost(t.path); }).reduce(function (a, t) { return a + t.n; }, 0);
    var f = function (cap, val, sub, ne) { return '<div class="sx-fact"><span class="cap">' + cap + '</span><b' + (ne ? ' class="ne"' : '') + '>' + val + '</b><span class="s">' + sub + '</span></div>'; };
    return '<div class="sx-facts">' +
      f('Average', num(bs.length ? Math.round(all / bs.length) : 0), 'pages each ' + unit) +
      f('Busiest ' + (unit === 'day' ? 'day' : 'time'), best && best.n ? esc(bucketLabel(best, ST.range)) : 'None yet', best && best.n ? num(best.n) + ' pages' : 'nothing counted') +
      f('Posts read', j.postsN == null ? 'None yet' : num(j.postsN) + ' of ' + num(D.posts.length), j.pagesN == null ? 'different posts' : num(j.pagesN) + ' different pages in all') +
      f('Top post', tl ? esc(tl.title) : 'None yet', tp ? num(tp.n) + ' reads' : 'no post opened', tl && tl.ne) +
      f('Top country', c ? flag(c.code) + ' ' + esc(regionName(c.code)) : 'None yet', c ? share(j.countries, c) + (nc > 1 ? ' · ' + nc + ' countries' : '') : 'no visits counted') +
      f('Top source', r ? esc(refName(r.host)) : 'None yet', share(j.refs || [], r)) +
      f('Most used', d0 ? esc(devName(d0.kind)) : 'None yet', share(dv, d0)) +
      f('Searches', num((j.terms || []).reduce(function (a, t) { return a + t.n; }, 0)), (j.terms || [])[0] ? 'most for “' + esc(j.terms[0].term) + '”' : 'none on the site') + '</div>';
  }
  // one tile for each period: the count, how it moved, and a tap to make it the period of the whole page
  function spanTiles(j) {
    var sp = (j || ST.live || {}).spans; if (!sp) return '';
    var live = (ST.live || {}).liveNow || 0;
    var tile = function (key, cap, n, prev) {
      var t = prev ? Math.round((n - prev) / prev * 100) : null;
      return '<button type="button" class="sx-tile' + (ST.range === key ? ' on' : '') + '" data-set="srange" data-val="' + key + '" aria-pressed="' + (ST.range === key) + '"><span class="cap">' + cap + '</span><b>' + num(n) + '</b>' +
        (key === 'realtime' ? '<span class="s"><i class="sx-dot' + (n ? ' on' : '') + '"></i>last 5 minutes</span>' : t == null ? '<span class="s">no earlier count</span>' : '<span class="s ' + (t >= 0 ? 'up' : 'down') + '">' + (t >= 0 ? '↑ ' : '↓ ') + Math.abs(t) + '%</span>') + '</button>';
    };
    return '<div class="sx-tiles" role="group" aria-label="Pages read in each period. Pick one to show it below.">' + tile('realtime', 'Right now', live) + tile('day', '24 hours', sp.day.n, sp.day.prev) + tile('week', '7 days', sp.week.n, sp.week.prev) + tile('month', '30 days', sp.month.n, sp.month.prev) + tile('90d', '90 days', sp['90d'].n, sp['90d'].prev) + '</div>';
  }
  function meters(rows, color, label, lead) {
    var max = Math.max.apply(null, rows.map(function (r) { return r.n; }).concat([1])), tot = rows.reduce(function (a, r) { return a + r.n; }, 0) || 1;
    return rows.length ? '<div class="sx-rows">' + rows.map(function (r) { var l = label(r); return '<div class="sx-row"><i class="bar" style="width:' + Math.max(2, Math.round(r.n / max * 100)) + '%;background:' + color + '"></i>' + (lead ? '<span class="sx-fl" aria-hidden="true">' + lead(r) + '</span>' : '') + '<span class="t' + (/[ऀ-ॿ]/.test(l) ? ' ne' : '') + '">' + esc(l) + '</span><span class="p">' + Math.round(r.n / tot * 100) + '%</span><b>' + num(r.n) + '</b></div>'; }).join('') + '</div>' : '<div class="empty">Nothing counted in this period.</div>';
  }
  var PAGE_IC = { home: '<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>', list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>', page: '<path d="M6 3h9l4 4v14H6zM14 3v5h5"/>', search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>' };
  function topList(j, posts) {
    var all = j.top || [], rows = all.filter(function (t) { return posts ? isPost(t.path) : !isPost(t.path); }).slice(0, 8), max = rows.length ? rows[0].n : 1;
    return rows.map(function (t, i) {
      var l = pathLabel(t.path), kind = t.path === '/' || t.path === '/index.html' ? 'home' : /^\/search\/label/.test(t.path) || /^\/\d{4}\//.test(t.path) && !isPost(t.path) ? 'list' : /^\/search/.test(t.path) ? 'search' : 'page';
      var pic = l.cover ? img(l.cover, 'thumb') : '<span class="thumb ic" aria-hidden="true">' + icon(PAGE_IC[kind]) + '</span>';
      return '<a class="sx-top" href="' + esc(t.path) + '" target="_blank" rel="noopener"><i class="bar" style="width:' + Math.max(2, Math.round(t.n / max * 100)) + '%"></i><span class="no">' + (i + 1) + '</span>' + pic + '<span class="t' + (l.ne ? ' ne' : '') + '">' + esc(l.title) + '</span><b>' + num(t.n) + '</b></a>';
    }).join('') || '<div class="empty">Nothing counted in this period.</div>';
  }
  // pages read at each hour of your own clock, as 24 small bars
  function hoursCard(j) {
    var hrs = [], i, any = false; for (i = 0; i < 24; i++) hrs.push(0);
    if (ST.range === 'day') (j.buckets || []).forEach(function (b) { var d = new Date(b.key + ':00:00Z'); if (!isNaN(d)) hrs[d.getHours()] += b.n; });
    else if (j.hours) { var off = Math.round(-new Date().getTimezoneOffset() / 60); j.hours.forEach(function (r) { hrs[((+r.h + off) % 24 + 24) % 24] += r.n; }); }
    else return '';
    var max = Math.max.apply(null, hrs.concat([1])), peak = hrs.indexOf(max), hl = function (h) { return new Date(2020, 0, 1, h).toLocaleTimeString([], { hour: 'numeric' }); };
    any = hrs.some(function (n) { return n > 0; });
    return panel('Busiest hours', any ? 'Most at ' + hl(peak) : '', any ? '<div class="sx-hrs" role="img" aria-label="Pages read at each hour of the day. Most at ' + esc(hl(peak)) + '.">' + hrs.map(function (n, h) { return '<i class="' + (h === peak ? 'pk' : '') + '" style="height:' + Math.max(3, Math.round(n / max * 100)) + '%" title="' + esc(hl(h) + ' · ' + num(n)) + '"></i>'; }).join('') + '</div><div class="sx-hx" aria-hidden="true"><span>' + [0, 6, 12, 18].map(hl).join('</span><span>') + '</span></div>' : '<div class="empty">Nothing counted in this period.</div>');
  }
  function weekdaysCard(j) {
    if (ST.range !== 'month' && ST.range !== '90d') return '';
    var names = [], rows = [], i; for (i = 0; i < 7; i++) { names.push(new Date(Date.UTC(2023, 0, 1 + i, 12)).toLocaleDateString(undefined, { weekday: 'long', timeZone: 'UTC' })); rows.push({ d: i, n: 0 }); }
    (j.buckets || []).forEach(function (b) { var d = new Date(b.key + 'T12:00:00Z'); if (!isNaN(d)) rows[d.getUTCDay()].n += b.n; });
    rows = rows.slice(1).concat(rows.slice(0, 1));
    var best = rows.reduce(function (a, x) { return x.n > a.n ? x : a; }, rows[0]);
    return panel('Days of the week', best.n ? 'Most on ' + names[best.d] + 's' : '', meters(rows, '#7c3aed', function (r) { return names[r.d]; }));
  }
  // everything since counting began; fills the last corner, or runs full width when the corner is taken
  function everCard(j, wide) {
    var e = j.ever; if (!e) return '';
    var since = j.since ? new Date(j.since + 'T12:00:00Z').toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : '';
    var tl = e.top ? pathLabel(e.top.path) : null, nEn = D.posts.filter(function (p) { return p.lang !== 'ne'; }).length;
    var c = function (cap, val, sub, cls) { return '<div class="sx-ev' + (cls ? ' ' + cls : '') + '"><span class="cap">' + cap + '</span><b>' + val + '</b><span class="s">' + sub + '</span></div>'; };
    var cm = e.comments;
    return '<section class="card sx-panel sx-ever' + (wide ? ' wide' : '') + '"><div class="sx-ch"><h2>All time</h2><span class="sx-when">' + esc(since ? 'since ' + since : 'since counting began') + '</span></div><div class="sx-evs">' +
      c('Pages read', num(j.total || 0), num(e.days ? Math.round((j.total || 0) / e.days) : 0) + ' a day over ' + num(e.days) + ' days') +
      c('Best day', e.best ? esc(new Date(e.best.day + 'T12:00:00Z').toLocaleDateString(undefined, { month: 'short', day: 'numeric' })) : 'None yet', e.best ? num(e.best.n) + ' pages' : 'nothing counted') +
      c('Posts read', num(e.postsN || 0) + ' of ' + num(D.posts.length), num(nEn) + ' English, ' + num(D.posts.length - nEn) + ' नेपाली') +
      c('Most read post', tl ? esc(tl.title) : 'None yet', e.top ? num(e.top.n) + ' reads' : 'no post opened', tl && tl.ne ? 'ne' : '') +
      c('Countries', num(e.countries || 0), 'reached so far') +
      c('Comments', cm ? num(cm.approved || 0) : '0', cm ? num(cm.pending || 0) + ' waiting for you' : 'none yet') +
      c('Shares', '—', 'not counted yet', 'off') +
      c('New signups', num(e.signups || 0), 'since ' + (e.signupsSince ? new Date(e.signupsSince + 'T12:00:00Z').toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : 'Dec 2') + ' · full list at follow.it') + '</div></section>';
  }
  function panel(title, note, body) { return '<section class="card sx-panel"><div class="sx-ch"><h2>' + title + '</h2><span class="sx-when">' + esc(note || WORD[ST.range]) + '</span></div>' + body + '</section>'; }
  function stats() {
    var RANGES = [['realtime', 'Now'], ['day', '24 h'], ['week', '7 days'], ['month', '30 days'], ['90d', '90 days']];
    var j = ST.data, since = (j || ST.live || {}).since;
    var head = '<div class="sx-head"><h1>Stats</h1>' + seg('srange', ST.range, RANGES) + '</div>';
    var allTime = '<div class="sx-all"><div class="cap">All time' + (since ? ' · since ' + esc(new Date(since + 'T12:00:00Z').toLocaleDateString(undefined, { month: 'short', day: 'numeric' })) : '') + '</div><div class="odo" id="odo" role="img" aria-label="' + (ST.total == null ? 'Loading' : num(ST.total) + ' pages read, all time') + '">' + odo(ST.shown) + '</div></div>';
    if (ST.err) return '<div class="sx">' + head + '<div class="card"><p class="err">' + esc(ST.err) + '</p></div></div>';
    if (!j) return '<div class="sx">' + head + spanTiles(null) + '<section class="card sx-hero"><div class="sx-toprow"><div><div class="cap">Pages read · ' + WORD[ST.range] + '</div><div class="sx-big sx-wait">&nbsp;</div></div>' + allTime + '</div><div class="sx-chart sx-wait"></div></section></div>';
    if (ST.pick != null && !j.buckets[ST.pick]) ST.pick = null;
    var v = heroVals(ST.pick);
    return '<div class="sx">' + head + spanTiles(j) +
      '<section class="card sx-hero"><div class="sx-toprow"><div><div class="cap" id="sx-cap">' + esc(v.cap) + '</div><div class="sx-big" id="sx-big">' + num(v.all) + '</div></div>' + allTime + '</div><div class="sx-sub" id="sx-sub">' + v.sub + '</div>' +
      chart(j.buckets, ST.range) + '<div id="sx-mix">' + splitHtml(v) + '</div>' + facts(j) +
      '<div class="sx-foot"><span>These count pages opened, not people.</span><button type="button" class="sx-link" id="st-table" aria-pressed="' + ST.table + '">' + (ST.table ? 'Show the chart' : 'Show as a table') + '</button></div></section>' +
      liveStrip() +
      '<div class="grid2 sx-panels">' +
      panel('Most read posts', '', '<div class="sx-tops">' + topList(j, true) + '</div>') +
      panel('Pages and lists', '', '<div class="sx-tops">' + topList(j, false) + '</div>') +
      panel('Where readers came from', '', meters((j.refs || []).slice(0, 8), '#4f46e5', function (r) { return r.host === '(direct)' || !r.host ? 'Direct (typed, apps, bookmarks)' : r.host; })) +
      panel('Countries', '', meters((j.countries || []).slice(0, 8), '#0d9488', function (r) { return regionName(r.code); }, function (r) { return flag(r.code); })) +
      panel('Devices', '', meters(j.devices || [], '#0ea5e9', function (r) { return devName(r.kind); })) +
      panel('Searched on the site', ST.range === 'realtime' ? 'today' : '', meters((j.terms || []).slice(0, 8), '#d97706', function (r) { return r.term; })) +
      hoursCard(j) + weekdaysCard(j) + everCard(j, ST.range !== 'day' && ST.range !== 'week') + '</div>' +
      '<p class="foot">Every tile follows the period picked at the top. Listening and film counts are not collected yet. Times are in your own time zone.</p></div>';
  }

  // ---------- routing and events ----------
  function route() {
    var h = location.hash.replace(/^#\/?/, ''), parts = h.split('?'), r = parts[0];
    var f = /(?:^|&)filter=(\w+)/.exec(parts[1] || '');
    if (f) { if (r === 'posts' && POST_FILTERS[f[1]]) { S.filter = f[1]; S.tab = 'all'; S.q = ''; } if (r === 'media') { S.mfilter = f[1]; S.mtab = 'pics'; S.mq = ''; } history.replaceState(null, '', '#/' + r); }
    if (/^edit\/content\/(posts|pages)\/[\w./-]+\.html$/.test(r) && r.indexOf('..') < 0) return r;
    if (r === 'new' || r === 'new/en' || r === 'new/ne') return 'new';
    return r === 'posts' || r === 'media' || r === 'stats' || r === 'comments' ? r : '';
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
        var list = D.pics.filter(function (p) { return !q || (p.alt + ' ' + (p.label || '') + ' ' + p.name + ' ' + p.used.map(function (u) { var t = titleOf(u); return t ? t.title : u; }).join(' ')).toLowerCase().indexOf(q) >= 0; }).slice(0, 48);
        grid.innerHTML = list.map(function (p) { return '<button type="button" class="tile" data-pic="' + esc(p.src) + '">' + img(p.thumb, '', '') + '<b>' + esc(picName(p)) + '</b></button>'; }).join('') || '<div class="empty">Nothing matches.</div>';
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
    app.innerHTML = shell(r, r === 'posts' ? posts() : r === 'media' ? media() : r === 'stats' ? stats() : r === 'comments' ? '<div id="kc-root"></div>' : home());
    document.title = (r === 'posts' ? 'Posts' : r === 'media' ? 'Media' : r === 'stats' ? 'Stats' : r === 'comments' ? 'Comments' : 'Home') + ' · Kafkaintherun admin';
    if (r === 'comments' && window.KComments) window.KComments.mount(document.getElementById('kc-root'), kcCtx());
    window.scrollTo(0, y);
    if (window.KMithila) window.KMithila({ posts: 'tree', media: 'peacock', stats: 'sun', comments: 'elephant' }[r] || 'kohbar');
    statsWatch(r === 'stats');
    homeWatch(r === '' || r === 'home');
    if (focus) { var el = document.getElementById(focus); if (el) { el.focus(); var v = el.value; el.value = ''; el.value = v; } }
  }
  app.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b || editorOpts) return;
    if (b.dataset.set === 'srange') {
      ST.range = b.dataset.val; ST.data = null; ST.pick = null; render(true); statsLoad();
    } else if (b.dataset.set === 'stop' || b.dataset.set === 'saud') {
      ST[b.dataset.set === 'stop' ? 'top' : 'aud'] = b.dataset.val; render(true);
    } else if (b.dataset.b != null) {
      var bi = +b.dataset.b; paintHero(ST.pick === bi ? null : bi);
    } else if (b.id === 'st-table') {
      ST.table = !ST.table; render(true);
    } else if (b.dataset.set) {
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
      (msg ? '<p class="err">' + esc(msg) + '</p>' : '') + '<button type="button" class="btn dark" id="signin">Sign in with GitHub</button><a href="/admin/?old=1">Open the old editor</a></div>';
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
      if (window.KComments) window.KComments.count(kcCtx());
      // today's readers, from the same counts the Stats tab uses
      fetch('/api/stats?range=day', { headers: headers }).then(function (r) { return r.ok ? r.json() : null; }).then(function (s) {
        if (!s || !s.buckets) { S.readers = '–'; } else { S.readers = s.buckets.reduce(function (a, b) { return a + (b.n || 0); }, 0).toLocaleString(); HL.day = s; }
        var box = document.getElementById('home-today'); if (box && HL.day) box.outerHTML = todayBox(); else { var el = document.getElementById('readers'); if (el) el.textContent = S.readers; }
        var tp = document.getElementById('home-top'); if (tp && HL.day) tp.outerHTML = topToday();
      }).catch(function () { S.readers = '–'; var el = document.getElementById('readers'); if (el) el.textContent = '–'; });
    }).catch(function (e) {
      app.innerHTML = '<div class="signin"><h1>Could not load</h1><p class="err">' + esc(e.message) + '</p><p class="lead">The list is made when the site rebuilds. If this is the first time, rebuild the site once.</p><a class="btn" href="/admin/?old=1">Open the old editor</a></div>';
    });
  }
  load();
})();
