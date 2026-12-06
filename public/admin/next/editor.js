/* The new editor (/admin/next/#/edit/<file> and #/new). One editor for both languages: it reads the script of
   what is written and sets the Nepali or English font, labels and wording by itself.
   It edits the post's own HTML in place, so everything it does not touch stays exactly as it was written.
   Rules it keeps:
   - A post is only opened as text when its HTML survives being read and written back unchanged. If not (or if it
     carries scripts, styles or drawings, as many pages do), it opens as HTML source instead and nothing is rewritten.
   - If the text was not edited, the body is saved byte for byte as it was loaded.
   - Saving commits the file to the branch the site builds from, then asks the site to rebuild (o.publish, see app.js)
     and shows a tick once that build is the one being served. */
(function () {
  'use strict';
  var REPO = 'prawesk08/kafka-blog-site', BRANCH = 'astro-migration', API = 'https://api.github.com/repos/' + REPO + '/contents/';
  var yaml = window.jsyaml;
  var esc = function (v) { return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var icon = function (d) { return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; };
  var IC = {
    up: icon('<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>'),
    back: icon('<path d="M15 18l-6-6 6-6"/>'), eye: icon('<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'), gear: icon('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M15 4v16"/>'),
    link: icon('<path d="M10 14a5 5 0 007 0l3-3a5 5 0 00-7-7l-1 1M14 10a5 5 0 00-7 0l-3 3a5 5 0 007 7l1-1"/>'),
    pic: icon('<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2"/><path d="M21 17l-5-5-9 7"/>'),
    ul: icon('<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>'),
    ol: icon('<path d="M10 6h10M10 12h10M10 18h10M4 4v4M3 8h2M3 13h2l-2 3h2"/>'),
    undo: icon('<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 010 12h-3"/>'), redo: icon('<path d="M15 14l5-5-5-5"/><path d="M20 9H10a6 6 0 000 12h3"/>'),
    plus: icon('<path d="M12 5v14M5 12h14"/>'), code: icon('<path d="M8 8l-4 4 4 4M16 8l4 4-4 4"/>'),
  };

  // ---------- text <-> bytes, front matter ----------
  var b64dec = function (s) { var bin = atob(s.replace(/\s/g, '')), u = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return new TextDecoder('utf-8').decode(u); };
  var b64enc = function (s) { var u = new TextEncoder().encode(s), bin = ''; for (var i = 0; i < u.length; i += 0x8000) bin += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(bin); };
  function split(raw) {
    var m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(raw);
    if (!m) throw new Error('This file has no settings block at the top, so it cannot be edited here.');
    // CORE_SCHEMA keeps dates as the text they were written as
    return { fmText: m[1], fm: yaml.load(m[1], { schema: yaml.CORE_SCHEMA }) || {}, body: m[2] };
  }
  // written with the full schema, so text that looks like a date or a number keeps its quotes
  // lists keep the indent the file already uses, so a save does not rewrite lines that did not change
  var dump = function (fm, like) { return yaml.dump(fm, { lineWidth: -1, quotingType: "'", noRefs: true, noArrayIndent: !/^  - /m.test(like || '') }).replace(/\n$/, ''); };

  // ---------- the body as an editable page ----------
  var UNSAFE = 'script,style,svg,iframe,object,embed,form,template,noscript,link,meta';
  var SUB_SEL = 'p.kafka-subtitle, p[style^="color:#555;font-size:1.05em"]';
  var frag = function (html) { var t = document.createElement('template'); t.innerHTML = html; return t; };
  // Can this HTML be read and written back without changing what a browser builds from it?
  function roundTrips(html) {
    var a = frag(html);
    if (a.content.querySelector(UNSAFE)) return false;
    var b = frag(a.innerHTML);
    return a.content.isEqualNode(b.content);
  }
  var SYS = /^(lang-|pair-|series-)|^(Nepali|English)$/;

  // ---------- GitHub ----------
  function gh(token) {
    var call = function (path, opt) {
      opt = opt || {};
      opt.headers = Object.assign({ Authorization: 'token ' + token, Accept: 'application/vnd.github+json' }, opt.headers || {});
      return fetch(API + path.split('/').map(encodeURIComponent).join('/') + (opt.method ? '' : '?ref=' + BRANCH + '&t=' + Date.now()), opt).then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (j) {
          if (!r.ok) { var e = new Error(r.status === 404 ? 'not found' : r.status === 409 || r.status === 422 ? 'changed elsewhere' : (j.message || 'GitHub said ' + r.status)); e.status = r.status; throw e; }
          return j;
        });
      });
    };
    return {
      read: function (path) { return call(path).then(function (j) { return { sha: j.sha, text: b64dec(j.content || '') }; }); },
      write: function (path, text, sha, message) {
        var body = { message: message, content: b64enc(text), branch: BRANCH }; if (sha) body.sha = sha;
        return call(path, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(function (j) { return { sha: j.content.sha, commit: (j.commit && j.commit.sha) || '' }; });
      },
    };
  }

  // ---------- small dialogs (no browser prompts) ----------
  function ask(title, fields, okLabel) {
    return new Promise(function (resolve) {
      var d = document.createElement('dialog'); d.className = 'kx-dlg';
      d.innerHTML = '<form method="dialog"><h2>' + esc(title) + '</h2>' + fields.map(function (f, i) {
        if (f.note) return '<p class="t2">' + esc(f.note) + '</p>';
        var id = 'kxf' + i;
        return '<label class="lbl" for="' + id + '">' + esc(f.label) + '</label>' + (f.rows
          ? '<textarea class="inp" id="' + id + '" name="' + f.name + '" rows="' + f.rows + '"' + (f.ne ? ' lang="ne"' : '') + '>' + esc(f.value || '') + '</textarea>'
          : '<input class="inp" id="' + id + '" name="' + f.name + '" value="' + esc(f.value || '') + '" placeholder="' + esc(f.placeholder || '') + '"' + (f.list ? ' list="' + f.list + '"' : '') + '>');
      }).join('') + '<div class="bar end"><button type="button" class="btn sm" value="cancel">Cancel</button><button type="submit" class="btn sm dark" value="ok">' + esc(okLabel || 'OK') + '</button></div></form>';
      document.body.appendChild(d);
      var done = function (v) { d.close(); d.remove(); resolve(v); };
      $('button[value=cancel]', d).onclick = function () { done(null); };
      d.addEventListener('cancel', function (e) { e.preventDefault(); done(null); });
      $('form', d).addEventListener('submit', function (e) { e.preventDefault(); var o = {}; fields.forEach(function (f) { if (f.name) o[f.name] = $('[name="' + f.name + '"]', d).value.trim(); }); done(o); });
      d.showModal();
    });
  }
  var confirmBox = function (title, note, ok) { return ask(title, [{ note: note }], ok).then(function (v) { return !!v; }); };

  // =====================================================================================================
  function mount(app, o) {
    var D = o.data, api = gh(o.token), isNew = !o.file;
    var st = { file: o.file || '', sha: '', fm: {}, fmText: '', body: '', mode: 'text', view: 'write', drawer: window.innerWidth > 1100, open: 'pub', dirty: false, bodyDirty: false, saving: false, note: '', subTpl: null, menu: false, lang: o.lang || 'en', loaded: false };
    var meta = D.posts.concat(D.pages).filter(function (p) { return p.file === o.file; })[0] || null;
    var canvas, titleEl, subEl, srcEl, savedRange = null, lsKey = 'kx-draft:' + (o.file || 'new'), timer = null;

    app.innerHTML = '<p class="boot">Opening…</p>';
    // (a new post starts on the next tick, once everything below is set up)
    if (isNew) { var blank = { fm: { title: '', date: new Date().toISOString(), labels: ['Articles', st.lang === 'ne' ? 'Nepali' : 'English', 'lang-' + st.lang], draft: true }, fmText: '', body: '<p><br></p>\n' }; setTimeout(function () { start(blank, ''); }, 0); }
    else api.read(o.file).then(function (f) { start(split(f.text), f.sha); }).catch(function (e) { fail(e.message === 'not found' ? 'This post is not on GitHub yet. It may have been removed.' : e.message); });

    function fail(msg) {
      app.innerHTML = '<div class="signin"><h1>Could not open this post</h1><p class="err">' + esc(msg) + '</p><a class="btn" href="#/posts">Back to posts</a>' +
        (o.oldUrl ? '<a href="' + esc(o.oldUrl) + '">Open it in the old editor</a>' : '') + '</div>';
    }

    function start(doc, sha) {
      st.fm = doc.fm; st.fmText = doc.fmText; st.body = doc.body; st.sha = sha; st.loaded = true;
      var labels = [].concat(st.fm.labels || []).map(String);
      st.lang = labels.indexOf('lang-ne') >= 0 ? 'ne' : labels.indexOf('lang-en') >= 0 ? 'en' : (meta ? meta.lang : st.lang);
      // a new post, or one that carries no language label yet, takes its language from the text itself
      // (only a new post gets its language labels written from that; an old post's labels are left as they are)
      st.autoLang = isNew || (labels.indexOf('lang-ne') < 0 && labels.indexOf('lang-en') < 0);
      st.f = {
        title: String(st.fm.title == null ? '' : st.fm.title), draft: !!st.fm.draft, date: String(st.fm.date || ''),
        tags: labels.filter(function (l) { return !SYS.test(l); }),
        pair: labels.filter(function (l) { return /^pair-/.test(l); })[0] || '', series: labels.filter(function (l) { return /^series-/.test(l); })[0] || '',
        seo_title: st.fm.seo_title || '', description: st.fm.description || '', social: st.fm.social || '', keywords: [].concat(st.fm.keywords || []).join(', '),
        twin: meta && meta.twin ? meta.twin.path : '', slug: '',
      };
      st.f0 = JSON.parse(JSON.stringify(st.f));
      st.mode = roundTrips(st.body) ? 'text' : 'html';
      draw();
      // unsaved work left on this device
      try {
        var l = JSON.parse(localStorage.getItem(lsKey) || 'null');
        if (l && l.sha === st.sha && (l.body !== undefined) && (l.body !== currentBody() || l.title !== st.f.title)) {
          st.restore = l; drawNote();
        }
      } catch (e) {}
    }

    // ----- the body: load into the page, read back out -----
    function fill(body) {
      var t = frag(body), first = t.content.firstElementChild, sub = '';
      st.subTpl = null; st.subGap = '\n';
      if (first && first.matches(SUB_SEL)) {
        // the grey line under the title is kept as its own field; its exact wrapper is put back on save
        sub = first.textContent.trim(); st.subTpl = first.cloneNode(true);
        var n = first.nextSibling; first.remove();
        st.subGap = n && n.nodeType === 3 && !n.textContent.trim() ? n.textContent : ''; if (n && n.nodeType === 3 && !n.textContent.trim()) n.remove();
      }
      canvas.innerHTML = ''; canvas.appendChild(t.content);
      Array.prototype.forEach.call(canvas.querySelectorAll('audio,video'), function (e) { e.setAttribute('data-kx-lock', ''); e.setAttribute('contenteditable', 'false'); });
      Array.prototype.forEach.call(canvas.querySelectorAll('img'), preview);
      subEl.value = sub;
    }
    // a picture uploaded a moment ago is not on the site until the rebuild ends: show the copy kept on this device,
    // and remember the real address, which is what gets saved
    function preview(img) {
      var real = img.getAttribute('src'), pv = o.previewFor && o.previewFor(real);
      if (pv) { img.setAttribute('data-kx-src', real); img.setAttribute('src', pv); }
    }
    function currentBody() {
      if (st.mode === 'html') return srcEl ? srcEl.value : st.body;
      if (!st.bodyDirty) return st.body;
      var c = canvas.cloneNode(true);
      Array.prototype.forEach.call(c.querySelectorAll('[data-kx-lock]'), function (e) { e.removeAttribute('data-kx-lock'); e.removeAttribute('contenteditable'); });
      Array.prototype.forEach.call(c.querySelectorAll('.kx-sel'), function (e) { e.classList.remove('kx-sel'); if (!e.getAttribute('class')) e.removeAttribute('class'); });
      Array.prototype.forEach.call(c.querySelectorAll('img[data-kx-src]'), function (e) { e.setAttribute('src', e.getAttribute('data-kx-src')); e.removeAttribute('data-kx-src'); });
      var html = c.innerHTML, sub = subEl.value.trim();
      if (sub) {
        var p = st.subTpl ? st.subTpl.cloneNode(true) : frag(st.lang === 'ne' ? '<p style="color:#555;font-size:1.05em;"></p>' : '<p style="color:#555;font-size:1.05em;"><em></em></p>').content.firstElementChild;
        var leaf = p; while (leaf.firstElementChild) leaf = leaf.firstElementChild;
        leaf.textContent = sub;
        html = p.outerHTML + st.subGap + html.replace(/^\s+/, '');
      }
      return html.replace(/\s*$/, '\n');
    }

    // ----- drawing -----
    function draw() {
      var ne = st.lang === 'ne', twin = twinMeta();
      app.innerHTML = '<div class="kx' + (ne ? ' kx-ne' : '') + '">' +
        '<header class="kx-top"><a class="btn sm" href="#/posts" id="kx-back" aria-label="Back to posts">' + IC.back + '<span>Posts</span></a>' +
        '<div class="kx-status"><b id="kx-name"></b><span id="kx-state"></span></div><span class="grow"></span>' +
        '<div class="seg" id="kx-langs" role="group" aria-label="Language of this pair"' + (twin ? '' : ' hidden') + '><button type="button" data-lang="en" class="' + (ne ? '' : 'on') + '"' + (ne && !twin ? ' disabled title="No English twin linked yet"' : '') + '>English</button><button type="button" data-lang="ne" class="ne ' + (ne ? 'on' : '') + '"' + (!ne && !twin ? ' disabled title="No Nepali twin linked yet"' : '') + '>नेपाली</button></div>' +
        '<div class="seg kx-views" role="group" aria-label="Width"><button type="button" data-view="write">Write</button><button type="button" data-view="desk">Desktop</button><button type="button" data-view="phone">Phone</button></div>' +
        '<button type="button" class="btn sm keep" id="kx-prev" aria-pressed="false">' + IC.eye + '<span>Preview</span></button>' +
        '<button type="button" class="btn sm" id="kx-gear" aria-label="Post settings">' + IC.gear + '<span>Settings</span></button>' +
        '<button type="button" class="btn sm dark" id="kx-save">Save</button></header>' +
        '<div id="kx-note"></div>' +
        '<div class="kx-pvbar" id="kx-pvbar">Preview<div class="seg" role="group" aria-label="Preview as"><button type="button" data-pv="phone">Phone</button><button type="button" data-pv="desk">Desktop</button></div></div>' +
        '<div class="kx-body"><main class="kx-main"><div class="kx-paper" id="kx-paper">' +
        '<div class="kx-kick" id="kx-kick"></div>' +
        '<textarea id="kx-title" class="kx-title" rows="1" placeholder="' + (ne ? 'शीर्षक' : 'Title') + '" aria-label="Title"></textarea>' +
        '<textarea id="kx-sub" class="kx-sub" rows="1" placeholder="' + (ne ? 'उपशीर्षक' : 'Subtitle') + '" aria-label="Subtitle"></textarea>' +
        (st.mode === 'text'
          ? '<div class="kx-toolwrap kx-add"><div class="kx-menu" id="kx-menu" role="menu" hidden></div><div class="kx-tools" role="toolbar" aria-label="Formatting">' +
            '<button type="button" class="tb add" id="kx-plus" aria-label="Add a block" aria-expanded="false">' + IC.plus + '</button>' +
            tb('bold', '<b>B</b>', 'Bold') + tb('italic', '<i>I</i>', 'Italic') + tb('h2', 'H2', 'Section heading') + tb('h3', 'H3', 'Small heading') + tb('p', '¶', 'Normal text') +
            tb('quote', '❝', 'Quote') + tb('ul', IC.ul, 'Bullet list') + tb('ol', IC.ol, 'Numbered list') + tb('link', IC.link, 'Link') + tb('pic', IC.pic, 'Picture') +
            tb('undo', IC.undo, 'Undo') + tb('redo', IC.redo, 'Redo') + tb('html', IC.code, 'See the HTML') + '</div></div>' +
            '<button type="button" class="kx-word" id="kx-word" hidden>' + IC.up + '<span><b>Written in Word?</b> Drop the .docx here or tap to choose it. The title, headings, In short, pictures and References are put in place for you.</span></button>' +
            '<div id="kx-canvas" class="kx-canvas post-body" contenteditable="true" role="textbox" aria-multiline="true" aria-label="Post text" spellcheck="true"' + (ne ? ' lang="ne"' : '') + '></div>'
          : '<div class="kx-warn">This one opens as HTML because it has parts the text view could change by accident (scripts, drawings or unusual markup). Nothing is rewritten unless you edit it here.</div>' +
            '<textarea id="kx-src" class="kx-src" spellcheck="false" aria-label="HTML source"></textarea>') +
        '</div></main><aside class="kx-drawer" id="kx-drawer" aria-label="Post settings"></aside></div></div>';
      titleEl = $('#kx-title'); subEl = $('#kx-sub'); canvas = $('#kx-canvas'); srcEl = $('#kx-src');
      titleEl.value = st.f.title;
      if (canvas) { fill(st.body); try { document.execCommand('defaultParagraphSeparator', false, 'p'); } catch (e) {} wireCanvas(); buildMenu(); }
      else { srcEl.value = st.body; srcEl.addEventListener('input', function () { touch(true); }); }
      [titleEl, subEl].forEach(function (t) {
        t.addEventListener('input', function () { grow(t); if (t === titleEl) st.f.title = t.value; touch(t === subEl); });
        t.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); (t === titleEl ? subEl : (canvas || srcEl)).focus(); } });
        grow(t);
      });
      var wd = $('#kx-word'); if (wd) {
        wd.onclick = pickWord; wordHint();
        var main = $('.kx-main');
        main.addEventListener('dragover', function (e) { if (e.dataTransfer && Array.prototype.indexOf.call(e.dataTransfer.types || [], 'Files') >= 0) { e.preventDefault(); wd.classList.add('over'); } });
        main.addEventListener('dragleave', function () { wd.classList.remove('over'); });
        main.addEventListener('drop', function (e) { wd.classList.remove('over'); var w = wordFile(e.dataTransfer); if (w && !e.defaultPrevented) { e.preventDefault(); importWord(w); } });
      }
      wireTop(); setView(st.view); drawDrawer(); drawState(); drawNote(); drawKick();
      if (st.autoLang) readLang();
    }
    // Which language is this? Count Devanagari letters against Latin ones in the title, subtitle and text.
    function readLang() {
      var text = titleEl.value + ' ' + subEl.value + ' ' + (canvas ? canvas.textContent : srcEl.value.replace(/<[^>]+>/g, ' '));
      var ne = (text.match(/[\u0900-\u097F]/g) || []).length, en = (text.match(/[A-Za-z]/g) || []).length;
      if (ne + en < 3) return;
      var lang = ne > en ? 'ne' : 'en';
      if (lang === st.lang) return;
      st.lang = lang; var isNe = lang === 'ne';
      $('.kx', app).classList.toggle('kx-ne', isNe);
      titleEl.placeholder = isNe ? 'शीर्षक' : 'Title'; subEl.placeholder = isNe ? 'उपशीर्षक' : 'Subtitle';
      if (canvas) { if (isNe) canvas.setAttribute('lang', 'ne'); else canvas.removeAttribute('lang'); }
      Array.prototype.forEach.call(app.querySelectorAll('[data-lang]'), function (b) { b.classList.toggle('on', b.dataset.lang === lang); });
      grow(titleEl); grow(subEl); drawKick(); if (st.drawer) drawDrawer();
    }
    function tb(cmd, label, title) { return '<button type="button" class="tb" data-cmd="' + cmd + '" title="' + title + '" aria-label="' + title + '">' + label + '</button>'; }
    function grow(t) { t.style.height = 'auto'; t.style.height = t.scrollHeight + 'px'; }
    function sitePath() { return meta ? meta.path : st.file.replace(/^content\/posts\//, '/').replace(/^content\/pages\//, '/p/'); }
    // the rebuild started by a save reports back here (see publish() in app.js)
    o.onPublish = function (state) { if (!st.pub || !titleEl || !document.body.contains(titleEl)) return; st.pub = state; drawState(); drawKick(); };
    function twinMeta() { return st.f.twin ? D.posts.filter(function (p) { return p.path === st.f.twin; })[0] : null; }
    function seriesLabel(k) { return o.seriesName ? o.seriesName(k) : k; }
    function drawKick() {
      var bits = [];
      if (st.f.series) bits.push('<span class="chip gold">' + esc(seriesLabel(st.f.series)) + (meta && meta.part ? ' · ' + (st.lang === 'ne' ? 'भाग ' + String(meta.part).replace(/\d/g, function (d) { return '०१२३४५६७८९'.charAt(+d); }) : 'Part ' + meta.part) : '') + '</span>');
      if (st.autoLang) bits.push('<span class="chip off' + (st.lang === 'ne' ? ' ne' : '') + '" title="Picked from what you wrote">' + (st.lang === 'ne' ? 'नेपाली' : 'English') + '</span>');
      bits.push('<span class="chip ' + (twinMeta() ? 'sage' : 'off') + '">' + (twinMeta() ? 'EN ↔ ने paired' : 'No twin yet') + '</span>');
      var fresh = !st.f.draft && (st.f0.draft || !st.sha);
      bits.push(st.f.draft ? '<span class="chip gold">Draft</span>' : fresh ? '<span class="chip off">Not published yet</span>'
        : st.pub === 'building' ? '<span class="chip gold">Going live…</span>' : '<span class="chip sage">Live</span>');
      $('#kx-kick').innerHTML = bits.join('');
    }
    function drawState() {
      $('#kx-name').textContent = st.f.title || (isNew ? 'New post' : 'Untitled');
      var s = $('#kx-state');
      var live = !st.f0.draft, at = st.savedAt || '';
      var pub = st.pub === 'building' ? (live ? 'Saved. Going live, about two minutes…' : 'Draft saved ' + at)
        : st.pub === 'live' ? (live ? 'Live on the site ✓' : 'Draft saved ' + at)
        : st.pub === 'slow' ? 'Saved ' + at + '. The rebuild is taking longer than usual.'
        : st.pub === 'manual' ? 'Saved ' + at + '. Shows on the site after the next rebuild.' : '';
      s.textContent = st.saving ? 'Saving…' : st.dirty ? 'Unsaved changes, kept on this device' : pub || st.note || (isNew && !st.sha ? 'Not saved yet' : 'No changes');
      if (!st.saving && !st.dirty && st.pub === 'live' && live) s.insertAdjacentHTML('beforeend', ' <a href="' + esc(sitePath()) + '" target="_blank" rel="noopener">See it</a>');
      s.className = st.dirty || st.pub === 'slow' ? 'warn' : st.pub === 'building' && live ? 'busy' : 'ok';
      $('#kx-save').disabled = st.saving || (!st.dirty && !!st.sha);
      $('#kx-save').textContent = st.saving ? 'Saving…' : st.f.draft ? 'Save draft' : (st.f0.draft || !st.sha ? 'Publish' : 'Update');
    }
    function drawNote() {
      var n = $('#kx-note'); if (!n) return;
      n.innerHTML = st.restore ? '<div class="kx-bar">Unsaved changes from ' + new Date(st.restore.t).toLocaleString() + ' are on this device.<span class="grow"></span><button type="button" class="btn sm dark" id="kx-restore">Restore them</button><button type="button" class="btn sm" id="kx-drop">Discard</button></div>'
        : st.err ? '<div class="kx-bar err-bar">' + esc(st.err) + '</div>'
        : st.info ? '<div class="kx-bar ok-bar"><span>' + esc(st.info) + '</span><span class="grow"></span><button type="button" class="btn sm" id="kx-info-x">Got it</button></div>' : '';
      if ($('#kx-info-x')) $('#kx-info-x').onclick = function () { st.info = ''; drawNote(); };
      if (st.restore) {
        $('#kx-restore').onclick = function () {
          var l = st.restore; st.restore = null;
          st.f.title = l.title; titleEl.value = l.title; grow(titleEl);
          if (st.mode === 'html') srcEl.value = l.body; else { fill(l.body); st.bodyDirty = true; }
          st.dirty = true; drawState(); drawNote(); drawChecks();
        };
        $('#kx-drop').onclick = function () { st.restore = null; try { localStorage.removeItem(lsKey); } catch (e) {} drawNote(); };
      }
    }
    function setView(v) {
      st.view = v;
      $('#kx-paper').className = 'kx-paper v-' + v;
      Array.prototype.forEach.call(app.querySelectorAll('[data-view]'), function (b) { b.classList.toggle('on', b.dataset.view === v); });
      if (titleEl) { grow(titleEl); grow(subEl); }
    }
    // Preview: the post as a reader sees it, read-only, at phone or desktop width
    function setPreview(on, width) {
      st.preview = on;
      var root = app.querySelector('.kx'), c = $('#kx-canvas'), b = $('#kx-prev');
      root.classList.toggle('kx-preview', on);
      if (c) c.contentEditable = on ? 'false' : 'true';
      if (titleEl) { titleEl.readOnly = on; subEl.readOnly = on; }
      b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.classList.toggle('on', on);
      b.querySelector('span').textContent = on ? 'Edit' : 'Preview';
      var w = width || (window.innerWidth < 900 ? 'phone' : 'desk');
      setView(on ? w : 'write');
      Array.prototype.forEach.call(app.querySelectorAll('[data-pv]'), function (x) { x.classList.toggle('on', x.dataset.pv === w); });
      if (on) { st.drawer = false; drawDrawer(); window.scrollTo(0, 0); }
    }
    function touch(body) {
      st.dirty = true; if (body) st.bodyDirty = true; st.note = ''; st.err = ''; if (body) wordHint();
      drawState();
      clearTimeout(timer); timer = setTimeout(function () {
        try { localStorage.setItem(lsKey, JSON.stringify({ sha: st.sha, t: Date.now(), title: st.f.title, body: currentBody() })); } catch (e) {}
        if (st.autoLang) readLang();
        drawChecks();
      }, 800);
    }

    // ----- top bar -----
    function leave(go) {
      if (!st.dirty) return go();
      confirmBox('Leave without saving?', 'Your changes stay on this device and you can restore them when you open this post again.', 'Leave').then(function (y) { if (y) go(); });
    }
    function wireTop() {
      $('#kx-back').addEventListener('click', function (e) { e.preventDefault(); leave(function () { st.dirty = false; location.hash = '#/posts'; }); });
      $('#kx-gear').onclick = function () { st.drawer = !st.drawer; drawDrawer(); };
      $('#kx-save').onclick = save;
      $('#kx-prev').onclick = function () { setPreview(!st.preview); };
      Array.prototype.forEach.call(app.querySelectorAll('[data-pv]'), function (x) { x.onclick = function () { setPreview(true, x.dataset.pv); }; });
      Array.prototype.forEach.call(app.querySelectorAll('[data-view]'), function (b) { b.onclick = function () { setView(b.dataset.view); }; });
      Array.prototype.forEach.call(app.querySelectorAll('[data-lang]'), function (b) {
        b.onclick = function () { var t = twinMeta(); if (b.dataset.lang === st.lang || !t) return; leave(function () { st.dirty = false; location.hash = '#/edit/' + t.file; }); };
      });
    }
    o.guard = function () { return st.dirty; };

    // ----- writing -----
    function keepRange() { var s = window.getSelection(); if (s.rangeCount && canvas.contains(s.anchorNode)) savedRange = s.getRangeAt(0).cloneRange(); }
    function backToRange() { canvas.focus(); if (savedRange) { var s = window.getSelection(); s.removeAllRanges(); s.addRange(savedRange); } }
    function topBlock() {
      var s = window.getSelection(), n = s.rangeCount && canvas.contains(s.anchorNode) ? s.anchorNode : (savedRange ? savedRange.startContainer : null);
      while (n && n.parentNode !== canvas) n = n.parentNode;
      return n && n !== canvas ? n : null;
    }
    function insertBlock(html) {
      var at = topBlock(), t = frag(html + '\n'), first = t.content.firstElementChild;
      if (at) canvas.insertBefore(t.content, at.nextSibling); else canvas.appendChild(t.content);
      touch(true);
      if (first) { first.scrollIntoView({ block: 'center', behavior: 'smooth' }); var r = document.createRange(); r.selectNodeContents(first); r.collapse(false); var s = window.getSelection(); s.removeAllRanges(); s.addRange(r); keepRange(); }
      return first;
    }
    function exec(cmd, val) { backToRange(); document.execCommand(cmd, false, val); keepRange(); touch(true); }
    function wireCanvas() {
      canvas.addEventListener('input', function () { touch(true); });
      ['keyup', 'mouseup', 'focus'].forEach(function (ev) { canvas.addEventListener(ev, keepRange); });
      // pasted text comes in clean: paragraphs only, no styles from Word, Docs or other sites
      canvas.addEventListener('paste', function (e) {
        e.preventDefault();
        var files = picFiles(e.clipboardData); if (files.length) { keepRange(); return addUploaded(files); }
        var text = (e.clipboardData || window.clipboardData).getData('text/plain'), parts = text.replace(/\r/g, '').split(/\n\s*\n/).map(function (s) { return s.trim(); }).filter(Boolean);
        if (parts.length > 1) document.execCommand('insertHTML', false, parts.map(function (s) { return '<p>' + esc(s).replace(/\n/g, '<br>') + '</p>'; }).join('\n'));
        else document.execCommand('insertText', false, text);
      });
      canvas.addEventListener('dragover', function (e) { if (e.dataTransfer && Array.prototype.indexOf.call(e.dataTransfer.types || [], 'Files') >= 0) e.preventDefault(); });
      canvas.addEventListener('drop', function (e) { var w = wordFile(e.dataTransfer); if (w) { e.preventDefault(); return importWord(w); } var files = picFiles(e.dataTransfer); if (!files.length) return; e.preventDefault(); keepRange(); addUploaded(files); });
      canvas.addEventListener('click', function (e) {
        var a = e.target.closest('a'); if (a) e.preventDefault();
        if (e.target.tagName === 'IMG') editPicture(e.target);
      });
      canvas.addEventListener('keydown', function (e) {
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') { e.preventDefault(); save(); }
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); keepRange(); command('link'); }
      });
      $('.kx-tools').addEventListener('mousedown', function (e) { if (e.target.closest('button')) e.preventDefault(); }); // keep the selection
      $('.kx-tools').addEventListener('click', function (e) { var b = e.target.closest('[data-cmd]'); if (b) command(b.dataset.cmd); });
      $('#kx-plus').onclick = function () { st.menu = !st.menu; $('#kx-menu').hidden = !st.menu; $('#kx-plus').setAttribute('aria-expanded', st.menu); };
      if (o.offClick) document.removeEventListener('click', o.offClick);
      o.offClick = closeMenu; document.addEventListener('click', closeMenu);
    }
    function closeMenu(e) { var m = $('#kx-menu'); if (!m || !canvas || !document.body.contains(canvas)) return document.removeEventListener('click', closeMenu); if (st.menu && !e.target.closest('.kx-add')) { st.menu = false; m.hidden = true; $('#kx-plus').setAttribute('aria-expanded', 'false'); } }
    function command(c) {
      if (c === 'bold' || c === 'italic' || c === 'undo' || c === 'redo') return exec(c);
      if (c === 'h2' || c === 'h3' || c === 'p') return exec('formatBlock', c);
      if (c === 'quote') return exec('formatBlock', 'blockquote');
      if (c === 'ul') return exec('insertUnorderedList');
      if (c === 'ol') return exec('insertOrderedList');
      if (c === 'pic') return addPicture();
      if (c === 'html') return toHtml();
      if (c === 'link') {
        var s = window.getSelection(), cur = s.anchorNode && s.anchorNode.parentElement ? s.anchorNode.parentElement.closest('a') : null;
        if (!cur && (!savedRange || savedRange.collapsed)) { st.err = 'Select the words to turn into a link first.'; return drawNote(); }
        ask(cur ? 'Change link' : 'Add link', [{ name: 'url', label: 'Web address', value: cur ? cur.getAttribute('href') : 'https://', placeholder: 'https://…' }, { note: 'Leave the address empty to remove the link.' }], 'Save link').then(function (v) {
          if (!v) return;
          if (cur) { if (v.url) cur.setAttribute('href', v.url); else cur.replaceWith.apply(cur, Array.prototype.slice.call(cur.childNodes)); touch(true); }
          else if (v.url) exec('createLink', v.url);
        });
      }
    }
    function toHtml() {
      confirmBox('Switch to the HTML view?', 'You will see and edit the post as HTML source. To come back to the text view, save and reopen the post.', 'Show HTML').then(function (y) {
        if (!y) return; st.body = currentBody(); st.mode = 'html'; var t = st.f.title; draw(); titleEl.value = t; st.bodyDirty = true;
      });
    }

    // ----- blocks -----
    var BLOCKS = [
      ['word', 'Word file', 'Bring in a .docx, sorted into the post layout'],
      ['pic', 'Picture', 'With a description and a caption'],
      ['short', 'In short box', '3 to 5 key points near the top'],
      ['quote', 'Pull quote', 'A line that stands out'],
      ['readalso', 'Read also', 'Links to related posts'],
      ['refs', 'References', 'Numbered sources, at the very end'],
      ['more', 'Cut line', 'Where the list preview stops'],
    ];
    function buildMenu() {
      $('#kx-menu').innerHTML = BLOCKS.map(function (b) { return '<button type="button" class="mi" role="menuitem" data-block="' + b[0] + '"><span>' + b[1] + '<small>' + b[2] + '</small></span></button>'; }).join('');
      $('#kx-menu').addEventListener('mousedown', function (e) { e.preventDefault(); });
      $('#kx-menu').addEventListener('click', function (e) { var b = e.target.closest('[data-block]'); if (!b) return; st.menu = false; $('#kx-menu').hidden = true; addBlock(b.dataset.block); });
    }
    var has = function (sel) { return !!canvas.querySelector(sel); };
    var shortBox = function () { return Array.prototype.filter.call(canvas.querySelectorAll('strong'), function (s) { return /^(In short|छोटकरीमा)$/.test(s.textContent.trim()); })[0]; };
    var refsHead = function () { return Array.prototype.filter.call(canvas.querySelectorAll('h2,h3'), function (h) { return /^(References|सन्दर्भ|स्रोत)/.test(h.textContent.trim()); })[0]; };
    function addBlock(k) {
      var ne = st.lang === 'ne';
      if (k === 'word') return pickWord();
      if (k === 'pic') return addPicture();
      if (k === 'quote') return insertBlock('<blockquote>' + (ne ? 'उद्धरण' : 'Quote') + '</blockquote>');
      if (k === 'more') { if (/<!--more-->/.test(canvas.innerHTML)) { st.err = 'This post already has a cut line.'; return drawNote(); } var at = topBlock(); canvas.insertBefore(document.createComment('more'), at ? at.nextSibling : null); return touch(true); }
      if (k === 'short') {
        if (shortBox()) { shortBox().scrollIntoView({ block: 'center', behavior: 'smooth' }); st.err = 'This post already has an In short box.'; return drawNote(); }
        return insertBlock('<div style="background:#F3EFE6;padding:16px 22px;margin:1.6em 0;border-radius:4px;">\n<p style="margin-top:0;"><strong>' + (ne ? 'छोटकरीमा' : 'In short') + '</strong></p>\n<ul style="margin-bottom:0;">\n<li>' + (ne ? 'पहिलो बुँदा' : 'First point') + '</li>\n<li>' + (ne ? 'दोस्रो बुँदा' : 'Second point') + '</li>\n<li>' + (ne ? 'तेस्रो बुँदा' : 'Third point') + '</li>\n</ul>\n</div>');
      }
      if (k === 'refs') {
        if (refsHead()) { refsHead().scrollIntoView({ block: 'center', behavior: 'smooth' }); st.err = 'This post already has References.'; return drawNote(); }
        // always the last thing in the post: the site folds everything after this heading into the References pull-down
        savedRange = null; window.getSelection().removeAllRanges();
        var last = canvas.lastElementChild; if (last) { var r = document.createRange(); r.selectNodeContents(last); savedRange = r; }
        return insertBlock('<h2>' + (ne ? 'सन्दर्भ सामग्री' : 'References') + '</h2>\n<ol style="font-size:0.92em;line-height:1.55;">\n<li>' + (ne ? 'लेखक (वर्ष)। शीर्षक। प्रकाशक।' : 'Author (year). Title. Publisher.') + '</li>\n</ol>');
      }
      if (k === 'readalso') {
        ask('Read also', [{ name: 'post', label: 'Post to link to', list: 'kx-posts', placeholder: 'Start typing a title' }], 'Add link').then(function (v) {
          if (!v || !v.post) return;
          var p = D.posts.filter(function (x) { return x.title === v.post; })[0]; if (!p) { st.err = 'Pick a post from the list.'; return drawNote(); }
          var li = '<li><a href="https://www.kafka.blog' + esc(p.path) + '">' + esc(p.title) + '</a></li>', box = canvas.querySelector('.kafka-readalso ul');
          if (box) { box.insertAdjacentHTML('beforeend', li); return touch(true); }
          var html = '<div class="kafka-readalso"><h3>' + (ne ? 'यो पनि पढ्नुहोस्' : 'Read also') + '</h3><ul>' + li + '</ul></div>', ref = refsHead();
          if (ref) { ref.insertAdjacentHTML('beforebegin', html + '\n'); touch(true); } else insertBlock(html);
        });
      }
    }
    // ----- Word import: a .docx file is read on this device and sorted into the post layout -----
    var SHORT_RE = /^(in short|in brief|summary|key points|key takeaways|tl;?dr|छोटकरीमा|सारांश|संक्षेपमा)\s*:?$/i;
    var REFS_RE = /^(references|sources|bibliography|works cited|further reading|सन्दर्भ सामग्री|सन्दर्भ सूची|सन्दर्भ|स्रोतहरू|स्रोत)\s*:?$/i;
    var CAP_RE = /^(figure|fig\.|image|photo|picture|caption|source|credit|चित्र|तस्बिर|फोटो|स्रोत)\b/i;
    function loadMammoth() {
      return window.mammoth ? Promise.resolve(window.mammoth) : new Promise(function (res, rej) {
        var s = document.createElement('script'); s.src = '/admin/next/vendor/mammoth.browser.min.js';
        s.onload = function () { res(window.mammoth); }; s.onerror = function () { rej(new Error('the Word reader could not be loaded. Check the connection and try again')); };
        document.head.appendChild(s);
      });
    }
    // Takes the plain HTML a Word file turns into and returns the parts of a post: title, subtitle, and the text
    // with section headings, the In short box, pictures with captions and References where the site expects them.
    function organizeWord(html) {
      var root = frag(html).content, all = function (sel) { return Array.prototype.slice.call(root.querySelectorAll(sel)); };
      var text = function (e) { return (e.textContent || '').replace(/\s+/g, ' ').trim(); };
      var ne = (root.textContent.match(/[ऀ-ॿ]/g) || []).length > (root.textContent.match(/[A-Za-z]/g) || []).length;
      var info = { sections: 0, short: false, refs: 0, pics: 0 };
      // bookmarks and empty anchors Word leaves behind
      all('a').forEach(function (a) { var h = a.getAttribute('href') || ''; if (!h || /^#/.test(h) && !a.textContent.trim()) { while (a.firstChild) a.parentNode.insertBefore(a.firstChild, a); a.remove(); } });
      all('p').forEach(function (p) { if (!text(p) && !p.querySelector('img')) p.remove(); });
      var kids = function () { return Array.prototype.slice.call(root.children); };
      var boldOnly = function (p) { return p.tagName === 'P' && p.children.length === 1 && /^(STRONG|B)$/.test(p.firstElementChild.tagName) && text(p) === text(p.firstElementChild) && text(p).length <= 90; };
      var italicOnly = function (p) { var e = p.firstElementChild; return p.tagName === 'P' && p.children.length === 1 && /^(EM|I)$/.test(e.tagName) && text(p) === text(e); };
      // title: the Title style, else a heading at the very top, else a short first line
      var title = '', sub = '', first = kids()[0], tEl = root.querySelector('h1.kx-title') || (first && /^H[1-6]$/.test(first.tagName) ? first : null);
      if (!tEl && first && first.tagName === 'P' && text(first).length <= 120 && !/[.।:;,]$/.test(text(first)) && kids().length > 2) tEl = first;
      if (tEl) { title = text(tEl); tEl.remove(); }
      // subtitle: the Subtitle style, else a short all-italic first line
      first = kids()[0];
      var sEl = root.querySelector('p.kx-subtitle') || (first && italicOnly(first) && text(first).length <= 240 ? first : null);
      if (sEl) { sub = text(sEl); sEl.remove(); }
      // headings: the biggest level in the file becomes a section heading, anything smaller a small heading
      var heads = all('h1,h2,h3,h4,h5,h6');
      if (!heads.length) kids().filter(boldOnly).forEach(function (p) { var h = document.createElement('h2'); h.textContent = text(p); p.replaceWith(h); });
      else { var min = Math.min.apply(null, heads.map(function (h) { return +h.tagName[1]; })); heads.forEach(function (h) { var n = document.createElement(+h.tagName[1] === min ? 'h2' : 'h3'); n.textContent = text(h); h.replaceWith(n); }); }
      // nothing of Word's own styling is kept: only the tags the site's posts use
      all('*').forEach(function (e) {
        if (e.tagName === 'IMG') return;
        Array.prototype.slice.call(e.attributes).forEach(function (a) { if (!(e.tagName === 'A' && a.name === 'href') && !(/^(TD|TH)$/.test(e.tagName) && /^(colspan|rowspan)$/.test(a.name))) e.removeAttribute(a.name); });
      });
      // In short: a heading or bold line with that name, then its bullets (or the few lines under it)
      var sh = kids().filter(function (e) { return (/^H[23]$/.test(e.tagName) || boldOnly(e)) && SHORT_RE.test(text(e)); })[0];
      if (sh) {
        var items = [], n = sh.nextElementSibling;
        if (n && /^(UL|OL)$/.test(n.tagName)) { items = Array.prototype.map.call(n.children, function (li) { return li.innerHTML.trim(); }); n.remove(); }
        else while (n && n.tagName === 'P' && !boldOnly(n) && items.length < 6) { var nx = n.nextElementSibling; items.push(n.innerHTML.trim()); n.remove(); n = nx; }
        if (items.length) {
          sh.insertAdjacentHTML('afterend', '<div style="background:#F3EFE6;padding:16px 22px;margin:1.6em 0;border-radius:4px;">\n<p style="margin-top:0;"><strong>' + (ne ? 'छोटकरीमा' : 'In short') + '</strong></p>\n<ul style="margin-bottom:0;">\n' + items.map(function (i) { return '<li>' + i + '</li>'; }).join('\n') + '\n</ul>\n</div>');
          sh.remove(); info.short = true;
        }
      }
      // References: that heading and everything after it, as one numbered list at the very end
      var rh = kids().filter(function (e) { return (/^H[23]$/.test(e.tagName) || boldOnly(e)) && REFS_RE.test(text(e)); }).pop();
      if (rh) {
        var refs = [], r = rh.nextElementSibling;
        while (r) { var rn = r.nextElementSibling; if (/^(UL|OL)$/.test(r.tagName)) Array.prototype.forEach.call(r.children, function (li) { refs.push(li.innerHTML.trim()); }); else if (text(r)) refs.push(r.innerHTML.trim().replace(/^\s*(\[\d+\]|\d+[.)])\s*/, '')); r.remove(); r = rn; }
        rh.remove();
        if (refs.length) { info.refs = refs.length; root.appendChild(frag('<h2>' + (ne ? 'सन्दर्भ सामग्री' : 'References') + '</h2>\n<ol style="font-size:0.92em;line-height:1.55;">\n' + refs.map(function (x) { return '<li>' + x + '</li>'; }).join('\n') + '\n</ol>').content); }
      }
      // pictures: each on its own line, with the line under it as the caption when it reads like one
      var pics = [];
      all('img').forEach(function (img) {
        var host = img.closest('p') || img, top = host; while (top.parentNode !== root) top = top.parentNode;
        var hole = document.createElement('figure'); hole.setAttribute('data-kx-pic', pics.length);
        if (host.tagName === 'P' && !text(host)) { host.replaceWith(hole); top = hole; } else { img.remove(); top.insertAdjacentElement('afterend', hole); }
        var cap = '', c = hole.nextElementSibling;
        if (c && c.tagName === 'P' && !c.querySelector('img') && text(c).length <= 260 && (italicOnly(c) || CAP_RE.test(text(c)))) { cap = text(c); c.remove(); }
        pics.push({ src: img.getAttribute('src') || '', alt: img.getAttribute('alt') || '', cap: cap });
      });
      info.pics = pics.length;
      all('a[href]').forEach(function (a) { if (!/^(https?:|mailto:|#|\/)/i.test(a.getAttribute('href'))) a.removeAttribute('href'); });
      info.sections = root.querySelectorAll('h2').length - (info.refs ? 1 : 0);
      return { title: title, sub: sub, root: root, pics: pics, info: info, ne: ne };
    }
    function dataFile(src, n) {
      var m = /^data:(image\/[\w.+-]+);base64,(.*)$/.exec(src); if (!m) return null;
      var bin = atob(m[2]), u8 = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
      return new File([u8], (slugify(st.f.title) || 'word') + '-' + (n + 1) + '.' + (m[1].split('/')[1] || 'png').replace('jpeg', 'jpg').replace(/\W.*$/, ''), { type: m[1] });
    }
    function importWord(file) {
      if (!canvas) { st.err = 'This post is open as HTML, so a Word file cannot be placed into it.'; return drawNote(); }
      if (!/\.docx$/i.test(file.name)) { st.err = 'That file is not a .docx. In Word or Google Docs, save or download it as "Word document (.docx)" and try again.'; return drawNote(); }
      var hasText = !!(canvas.textContent.trim() || titleEl.value.trim());
      (hasText ? confirmBox('Replace this post with the Word file?', 'The title, subtitle and text here are replaced by what is in "' + file.name + '". Nothing is saved until you press Save.', 'Replace') : Promise.resolve(true)).then(function (y) {
        if (!y) return;
        st.err = ''; st.info = 'Reading ' + file.name + '…'; drawNote();
        var doc;
        return loadMammoth().then(function (mammoth) {
          return file.arrayBuffer().then(function (buf) {
            return mammoth.convertToHtml({ arrayBuffer: buf }, {
              styleMap: ["p[style-name='Title'] => h1.kx-title:fresh", "p[style-name='Subtitle'] => p.kx-subtitle:fresh", "p[style-name='Quote'] => blockquote:fresh", "p[style-name='Intense Quote'] => blockquote:fresh"],
              convertImage: mammoth.images.imgElement(function (image) { return image.read('base64').then(function (b64) { return { src: 'data:' + image.contentType + ';base64,' + b64, alt: image.altText || '' }; }); })
            });
          });
        }).then(function (res) {
          doc = organizeWord(res.value);
          if (!doc.title && !doc.root.textContent.trim()) throw new Error('no text was found in that file');
          if (doc.title) st.f.title = doc.title;
          var files = doc.pics.map(function (p, i) { return dataFile(p.src, i); }).filter(Boolean);
          if (!files.length || !o.upload) return [];
          st.info = 'Uploading ' + files.length + (files.length > 1 ? ' pictures' : ' picture') + ' from the file…'; drawNote();
          return o.upload(files).catch(function (e) { doc.picErr = e.message; return []; });
        }).then(function (up) {
          var k = 0;
          Array.prototype.forEach.call(doc.root.querySelectorAll('figure[data-kx-pic]'), function (hole) {
            var p = doc.pics[+hole.getAttribute('data-kx-pic')], u = /^data:image\//.test(p.src) ? up[k++] : { src: p.src };
            if (u && u.src) hole.outerHTML = pictureHtml({ src: u.src, alt: p.alt, cap: p.cap }); else hole.remove();
          });
          var box = document.createElement('div'); box.appendChild(doc.root);
          var body = box.innerHTML.replace(/>\s*</g, function (m) { return m; }).replace(/<\/(p|h2|h3|ul|ol|blockquote|table|div)>(?=<)/g, '</$1>\n');
          titleEl.value = doc.title || titleEl.value; st.f.title = titleEl.value; subEl.value = doc.sub || ''; st.subTpl = null;
          canvas.innerHTML = body; Array.prototype.forEach.call(canvas.querySelectorAll('img'), preview);
          grow(titleEl); grow(subEl); touch(true); if (st.autoLang) readLang(); drawChecks(); wordHint();
          var i = doc.info, got = [];
          if (doc.title) got.push('the title'); if (doc.sub) got.push('the subtitle');
          if (i.sections > 0) got.push(i.sections + (i.sections > 1 ? ' sections' : ' section'));
          if (i.short) got.push('the In short box'); if (i.refs) got.push(i.refs + (i.refs > 1 ? ' references' : ' reference'));
          if (up.length) got.push(up.length + (up.length > 1 ? ' pictures' : ' picture'));
          st.info = 'Placed from ' + file.name + ': ' + (got.join(', ') || 'the text') + '.' + (i.short ? '' : ' No In short list was found, so add one from the + menu.') + (i.refs ? '' : ' No References heading was found.') +
            (doc.picErr ? ' The pictures were not uploaded (' + doc.picErr + '), so add them again from the + menu.' : i.pics > up.length && !doc.picErr ? ' Some pictures could not be read and were left out.' : '') + ' Read it through, then save.';
          drawNote(); window.scrollTo(0, 0);
        }).catch(function (e) { st.info = ''; st.err = 'The Word file was not placed: ' + e.message + '.'; drawNote(); });
      });
    }
    function pickWord() {
      var inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document';
      inp.onchange = function () { if (inp.files[0]) importWord(inp.files[0]); }; inp.click();
    }
    function wordFile(dt) { return Array.prototype.filter.call((dt && dt.files) || [], function (f) { return /\.docx?$/i.test(f.name); })[0]; }
    function wordHint() { var h = $('#kx-word'); if (h) h.hidden = !(canvas && !canvas.textContent.trim() && !canvas.querySelector('img')); }
    // a picture the way the posts already write it: centred table, the picture, a caption row
    function pictureHtml(v) {
      var img = '<img src="' + esc(v.src) + '" alt="' + esc(v.alt) + '" style="max-width:100%;height:auto;" loading="lazy" />';
      return '<table align="center" cellpadding="0" cellspacing="0" class="tr-caption-container" style="margin:1.5em auto;"><tbody><tr><td style="text-align:center;"><a href="' + esc(v.src) + '">' + img + '</a></td></tr>' +
        (v.cap ? '<tr><td class="tr-caption" style="text-align:center;font-size:0.9em;color:#555;font-style:italic;">' + esc(v.cap) + '</td></tr>' : '') + '</tbody></table>';
    }
    function placePicture(pic) {
      return ask('Add picture', [{ name: 'src', label: 'Picture address', value: pic.src }, { name: 'alt', label: 'Description (for Google and screen readers)', value: pic.alt, ne: st.lang === 'ne' }, { name: 'cap', label: 'Caption and credit, shown under the picture', ne: st.lang === 'ne' }], 'Add picture').then(function (v) {
        if (!v || !v.src) return;
        var t = insertBlock(pictureHtml(v)), img = t && t.querySelector('img'); if (img) preview(img);
      });
    }
    function addPicture() {
      keepRange();
      o.pickPicture().then(function (pic) { if (pic) placePicture(pic); });
    }
    // pictures dropped or pasted into the text: upload them, then ask for the description and caption of each
    function picFiles(dt) { return Array.prototype.filter.call((dt && dt.files) || [], function (f) { return /^image\//.test(f.type); }); }
    function addUploaded(files) {
      if (!o.upload) return;
      st.note = 'Uploading ' + (files.length > 1 ? files.length + ' pictures…' : 'the picture…'); st.err = ''; drawState(); drawNote();
      o.upload(files).then(function (pics) {
        st.note = ''; drawState();
        return pics.reduce(function (p, pic) { return p.then(function () { return placePicture(pic); }); }, Promise.resolve());
      }).catch(function (e) { st.note = ''; st.err = 'Not uploaded: ' + e.message; drawState(); drawNote(); });
    }
    function editPicture(img) {
      var table = img.closest('table.tr-caption-container'), cap = table && table.querySelector('.tr-caption');
      ask('Picture', [{ name: 'alt', label: 'Description (for Google and screen readers)', value: img.getAttribute('alt') || '' }].concat(table ? [{ name: 'cap', label: 'Caption and credit', value: cap ? cap.textContent : '' }] : []), 'Save').then(function (v) {
        if (!v) return;
        img.setAttribute('alt', v.alt);
        if (table && v.cap !== undefined) {
          if (cap) { if (v.cap) cap.textContent = v.cap; else cap.parentNode.remove(); }
          else if (v.cap) table.querySelector('tbody').insertAdjacentHTML('beforeend', '<tr><td class="tr-caption" style="text-align:center;font-size:0.9em;color:#555;font-style:italic;">' + esc(v.cap) + '</td></tr>');
        }
        touch(true);
      });
    }

    // ----- settings drawer -----
    function checks() {
      if (st.mode !== 'text') return null;
      var gap = 0, worst = 0, noAlt = 0;
      Array.prototype.forEach.call(canvas.children, function (b) {
        if (b.querySelector && (b.tagName === 'IMG' || b.querySelector('img'))) gap = 0;
        else if (b.tagName === 'P' && b.textContent.trim().length > 200) { gap++; worst = Math.max(worst, gap); }
      });
      Array.prototype.forEach.call(canvas.querySelectorAll('img'), function (i) { if (!(i.getAttribute('alt') || '').trim()) noAlt++; });
      var words = canvas.textContent.trim().split(/\s+/).filter(Boolean).length;
      return [
        [!!shortBox(), 'In short box'], [!!refsHead(), 'References'], [!!twinMeta(), 'Twin post linked'],
        [worst <= 4, worst <= 4 ? 'A picture every 3 to 4 paragraphs' : 'A stretch of ' + worst + ' long paragraphs has no picture'],
        [!noAlt, noAlt ? noAlt + ' picture' + (noAlt > 1 ? 's have' : ' has') + ' no description' : 'Every picture has a description'],
        [!!(st.f.description || '').trim(), 'Search description'],
      ].concat([[null, words.toLocaleString() + ' words · about ' + Math.max(1, Math.round(words / 200)) + ' min read']]);
    }
    function drawChecks() {
      var c = checks(), el = $('#kx-checks'), n = $('#kx-ready');
      if (el) el.innerHTML = c ? c.map(function (x) { return '<span class="' + (x[0] === null ? 't2' : x[0] ? 'ok' : 'warn') + '">' + (x[0] === null ? '' : x[0] ? '✓ ' : '! ') + esc(x[1]) + '</span>'; }).join('') : '<span class="t2">The checklist needs the text view.</span>';
      if (n) { var real = (c || []).filter(function (x) { return x[0] !== null; }); n.hidden = !c; n.textContent = real.filter(function (x) { return x[0]; }).length + ' of ' + real.length + ' ready'; }
    }
    function drawDrawer() {
      var el = $('#kx-drawer'); el.hidden = !st.drawer; $('#kx-gear').classList.toggle('on', st.drawer);
      if (!st.drawer) return;
      var f = st.f, ne = st.lang === 'ne', seriesAll = {};
      D.posts.forEach(function (p) { if (p.series) seriesAll[p.series] = 1; }); if (f.series) seriesAll[f.series] = 1;
      var others = D.posts.filter(function (p) { return p.lang !== st.lang && p.type === 'post'; });
      var sec = function (k, title, body) { return '<section class="acc"><button type="button" class="acc-h" data-acc="' + k + '" aria-expanded="' + (st.open === k) + '"><span>' + title + '</span><span aria-hidden="true">' + (st.open === k ? '−' : '+') + '</span></button>' + (st.open === k ? '<div class="acc-b">' + body + '</div>' : '') + '</section>'; };
      var field = function (name, label, val, extra) { return '<div><label class="lbl" for="kxs-' + name + '">' + label + '</label><input class="inp" id="kxs-' + name + '" data-f="' + name + '" value="' + esc(val) + '" ' + (extra || '') + '></div>'; };
      var area = function (name, label, val, rows) { return '<div><label class="lbl" for="kxs-' + name + '">' + label + '</label><textarea class="inp" id="kxs-' + name + '" data-f="' + name + '" rows="' + rows + '">' + esc(val) + '</textarea></div>'; };
      var local = function (iso) { var d = new Date(iso); if (isNaN(d)) return ''; var p = function (n) { return ('0' + n).slice(-2); }; return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + 'T' + p(d.getHours()) + ':' + p(d.getMinutes()); };
      var tw = twinMeta(), a = meta && meta.audio, film = meta && meta.film;
      el.innerHTML = '<div class="kx-dh"><b>Post settings</b><span class="chip sage" id="kx-ready"></span><button type="button" class="btn sm" id="kx-done">Done</button></div>' +
        sec('pub', 'Publishing',
          '<div><span class="lbl">Status</span><div class="seg full" role="group" aria-label="Status"><button type="button" data-draft="1" class="' + (f.draft ? 'on' : '') + '">Draft</button><button type="button" data-draft="0" class="' + (f.draft ? '' : 'on') + '">Live</button></div></div>' +
          '<div><label class="lbl" for="kxs-date">Publish date</label><input class="inp" id="kxs-date" type="datetime-local" data-date value="' + local(f.date) + '"></div>' +
          (isNew ? field('slug', 'Web address name (letters, numbers, dashes)', f.slug, 'placeholder="made from the title if left empty"') : '<div><span class="lbl">Web address</span><div class="val">' + esc(meta ? meta.path : o.file) + '</div></div>') +
          '<p class="t2">Draft keeps the post hidden. Live puts it on the site: press Publish and it is there in about two minutes, with a tick here when it is. A date in the future keeps it hidden until then.</p>') +
        sec('pair', 'Twin, series and labels',
          '<div><label class="lbl" for="kxs-twin">' + (ne ? 'English twin' : 'Nepali twin') + '</label><input class="inp" id="kxs-twin" data-twin list="kx-others" value="' + esc(tw ? tw.title : '') + '" placeholder="Start typing a title"><datalist id="kx-others">' + others.map(function (p) { return '<option value="' + esc(p.title) + '">'; }).join('') + '</datalist>' +
          '<p class="t2">' + (tw ? 'Linked. The language switch at the top opens it.' : 'Not linked yet.') + '</p></div>' +
          '<div><label class="lbl" for="kxs-series">Series</label><select class="inp" id="kxs-series" data-f="series"><option value="">Not in a series</option>' + Object.keys(seriesAll).sort().map(function (k) { return '<option value="' + esc(k) + '"' + (k === f.series ? ' selected' : '') + '>' + esc(seriesLabel(k)) + '</option>'; }).join('') + '</select>' +
          '<p class="t2">Parts are numbered by publish date, part 1 first.</p></div>' +
          field('tags', 'Category and labels, separated by commas', f.tags.join(', '))) +
        sec('media', 'Listen and watch',
          '<div class="kv"><span>Narration, female voice</span><span class="' + (a && a.f ? 'ok">Found ✓' : 'warn">None yet') + '</span></div>' +
          '<div class="kv"><span>Narration, male voice</span><span class="' + (a && a.m ? 'ok">Found ✓' : 'warn">None yet') + '</span></div>' +
          '<div class="kv"><span>Film</span><span class="' + (film ? 'ok">Found ✓' : 'warn">None yet') + '</span></div>' +
          (a && a.engine ? '<div class="kv"><span>Recorded with</span><span>' + (a.engine === 'azure' ? 'Microsoft Azure' : 'Google Gemini') + (a.made ? ', ' + esc(new Date(a.made).toLocaleDateString()) : '') + '</span></div>' : '') +
          '<p class="t2">Read from audio.kafka.blog at the last rebuild. New posts are recorded by themselves after Publish (about 10 minutes, then the site rebuilds).</p>' +
          (meta && meta.path && !f.draft ? '<div><button type="button" class="btn sm" id="kx-narrate">' + (a && a.f ? 'Record narration again' : 'Record narration now') + '</button><p class="t2" id="kx-narrate-msg"></p></div>' : '')) +
        sec('seo', 'Search and sharing',
          field('seo_title', 'Title on Google <span id="kx-n1"></span>', f.seo_title, 'placeholder="' + esc((f.title || 'Title') + ' | Kafkaintherun') + '"') +
          area('description', 'Search description <span id="kx-n2"></span>', f.description, 3) +
          '<div class="kx-google"><span>www.kafka.blog</span><b id="kx-g1"></b><p id="kx-g2"></p></div>' +
          area('social', 'Message when shared', f.social, 2) + field('keywords', 'Keywords, separated by commas', f.keywords)) +
        sec('check', 'Post checklist', '<div class="stack" id="kx-checks"></div>') +
        (o.oldUrl ? '<p class="t2 pad"><a href="' + esc(o.oldUrl) + '">Open this post in the old editor</a></p>' : '') +
        '<datalist id="kx-posts">' + D.posts.filter(function (p) { return !p.draft && p.lang === st.lang; }).map(function (p) { return '<option value="' + esc(p.title) + '">'; }).join('') + '</datalist>';
      drawChecks(); google();
      $('#kx-done').onclick = function () { st.drawer = false; drawDrawer(); };
      var nb = $('#kx-narrate');
      if (nb) nb.onclick = function () {
        var msg = $('#kx-narrate-msg');
        if (st.dirty) { msg.textContent = 'Save and publish your changes first: the recording reads the published text.'; return; }
        nb.disabled = true; msg.textContent = 'Asking GitHub to record it…';
        fetch('https://api.github.com/repos/' + REPO + '/actions/workflows/narrate.yml/dispatches', {
          method: 'POST', headers: { Authorization: 'token ' + o.token, Accept: 'application/vnd.github+json', 'Content-Type': 'application/json' },
          body: JSON.stringify({ ref: BRANCH, inputs: { path: meta.path } }),
        }).then(function (r) {
          if (!r.ok) throw new Error(r.status === 404 ? 'the recording job is not set up yet' : 'GitHub said ' + r.status);
          msg.innerHTML = 'Recording started. It takes about 10 minutes, then the site rebuilds by itself. <a href="https://github.com/' + REPO + '/actions/workflows/narrate.yml" target="_blank" rel="noopener">Watch it here</a>.';
        }).catch(function (e) { nb.disabled = false; msg.textContent = 'Could not start the recording: ' + e.message + '.'; });
      };
      Array.prototype.forEach.call(el.querySelectorAll('[data-acc]'), function (b) { b.onclick = function () { st.open = st.open === b.dataset.acc ? '' : b.dataset.acc; drawDrawer(); }; });
      Array.prototype.forEach.call(el.querySelectorAll('[data-draft]'), function (b) { b.onclick = function () { st.f.draft = b.dataset.draft === '1'; touch(); drawDrawer(); drawKick(); }; });
      Array.prototype.forEach.call(el.querySelectorAll('[data-f]'), function (i) {
        i.addEventListener('input', function () {
          var k = i.dataset.f; st.f[k] = k === 'tags' ? i.value.split(',').map(function (s) { return s.trim(); }).filter(Boolean) : i.value;
          touch(); google(); if (k === 'series') drawKick();
        });
      });
      var dt = $('[data-date]', el); if (dt) dt.addEventListener('input', function () { var d = new Date(dt.value); if (!isNaN(d)) { st.f.date = d.toISOString(); touch(); } });
      var twi = $('[data-twin]', el); if (twi) twi.addEventListener('change', function () {
        var p = others.filter(function (x) { return x.title === twi.value; })[0];
        if (twi.value && !p) { st.err = 'Pick the twin from the list.'; return drawNote(); }
        st.f.twin = p ? p.path : ''; touch(); drawDrawer(); drawKick(); draw2();
      });
    }
    function draw2() { // the language switch depends on the twin
      Array.prototype.forEach.call(app.querySelectorAll('[data-lang]'), function (b) { b.disabled = b.dataset.lang !== st.lang && !twinMeta(); });
      $('#kx-langs').hidden = !twinMeta();
    }
    function google() {
      var f = st.f, t = f.seo_title || ((f.title || 'Untitled') + ' | Kafkaintherun'), g1 = $('#kx-g1'); if (!g1) return;
      g1.textContent = t; $('#kx-g2').textContent = f.description || 'No description yet. Google will pick its own lines from the post.';
      $('#kx-n1').textContent = '· ' + t.length + ' of 60'; $('#kx-n2').textContent = '· ' + f.description.length + ' of 155';
    }

    // ----- saving -----
    function slugify(s) { return s.toLowerCase().normalize('NFKD').replace(/[^\x00-\x7f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80); }
    function buildFm() {
      var f = st.f, f0 = st.f0, fm = st.fm, changed = function (k) { return JSON.stringify(f[k]) !== JSON.stringify(f0[k]); };
      if (changed('title') || isNew) fm.title = f.title;
      if (changed('date') || isNew) fm.date = f.date;
      if (changed('draft')) { if (f.draft) fm.draft = true; else delete fm.draft; }
      ['seo_title', 'description', 'social'].forEach(function (k) { if (changed(k)) { if (f[k]) fm[k] = f[k]; else delete fm[k]; } });
      if (changed('keywords')) { var kw = f.keywords.split(',').map(function (s) { return s.trim(); }).filter(Boolean); if (kw.length) fm.keywords = kw; else delete fm.keywords; }
      if (changed('tags') || changed('pair') || changed('series') || isNew) fm.labels = f.tags.concat([st.lang === 'ne' ? 'Nepali' : 'English', 'lang-' + st.lang, f.pair, f.series].filter(Boolean));
      if (!isNew) fm.updated = new Date().toISOString();
      return fm;
    }
    function save() {
      if (st.saving) return;
      if (st.autoLang) readLang();
      var f = st.f; st.err = '';
      if (!f.title.trim()) { st.err = 'Give the post a title first.'; return drawNote(); }
      var file = st.file;
      if (!file) {
        var slug = slugify(f.slug || f.title);
        if (!slug) { st.open = 'pub'; st.drawer = true; drawDrawer(); st.err = 'A Nepali title cannot make a web address by itself. Type a name in English letters under Publishing, for example pahilo-sahar-eridu.'; return drawNote(); }
        var d = new Date(f.date); file = 'content/posts/' + d.getUTCFullYear() + '/' + ('0' + (d.getUTCMonth() + 1)).slice(-2) + '/' + slug + '.html';
        if (D.posts.some(function (p) { return p.file === file; })) { st.err = 'A post already uses that web address name. Choose another under Publishing.'; return drawNote(); }
      }
      // linking a twin: both posts carry the same pair label
      var tw = twinMeta(), twinJob = null;
      if (f.twin !== st.f0.twin && tw) {
        var enSlug = (st.lang === 'en' ? file : tw.file).split('/').pop().replace(/\.html$/, '');
        f.pair = tw.pair || f.pair || 'pair-' + enSlug.slice(0, 40);
        if (tw.pair !== f.pair) twinJob = { file: tw.file, pair: f.pair };
      } else if (f.twin !== st.f0.twin && !tw) f.pair = '';
      var body = currentBody(), text = '---\n' + dump(buildFm(), st.fmText) + '\n---\n' + body;
      st.saving = true; drawState();
      api.write(file, text, st.sha, (st.sha ? 'Update ' : 'Add ') + file.split('/').pop().replace(/\.html$/, '') + ' (editor)').then(function (res) {
        if (!twinJob) return res;
        return api.read(twinJob.file).then(function (t) {
          var doc = split(t.text), labels = [].concat(doc.fm.labels || []).filter(function (l) { return !/^pair-/.test(l); }); labels.push(twinJob.pair); doc.fm.labels = labels;
          return api.write(twinJob.file, '---\n' + dump(doc.fm, doc.fmText) + '\n---\n' + doc.body, t.sha, 'Link twin: ' + twinJob.pair + ' (editor)');
        }).then(function (t2) { res.commit = t2.commit || res.commit; return res; }, function () { st.err = 'The post was saved, but the twin could not be updated. Open the twin and link it from there.'; return res; });
      }).then(function (res) {
        st.sha = res.sha; st.file = file; st.body = body; st.bodyDirty = false; st.dirty = false; st.saving = false;
        st.f0 = JSON.parse(JSON.stringify(st.f)); st.savedAt = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }); st.note = '';
        // start the rebuild; the tick comes back through o.onPublish
        if (o.publish && res.commit) { st.pub = 'building'; o.publish(res.commit); } else st.pub = 'manual';
        try { localStorage.removeItem(lsKey); } catch (e) {}
        if (isNew) { isNew = false; lsKey = 'kx-draft:' + file; history.replaceState(null, '', '#/edit/' + file); }
        drawState(); drawNote(); drawKick();
      }).catch(function (e) {
        st.saving = false;
        st.err = e.message === 'changed elsewhere' ? 'This post was changed somewhere else since you opened it, so it was not saved. Your text is still here and kept on this device. Copy anything you need, then reopen the post.'
          : 'Not saved: ' + e.message + '. Your text is still here and kept on this device.';
        drawState(); drawNote();
      });
    }
    window.addEventListener('beforeunload', function (e) { if (st.dirty && document.body.contains(titleEl)) { e.preventDefault(); e.returnValue = ''; } });
  }

  window.KEditor = { mount: mount, roundTrips: roundTrips, split: split, dump: dump };
})();
