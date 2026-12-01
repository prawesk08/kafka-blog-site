/* Comments tab of the new admin: readers' comments wait here until they are approved.
   Reads and changes them through /api/comments/review (worker/comments.js). app.js only adds the tab and calls
   KComments.mount(el, ctx) / KComments.count(ctx); everything else lives here. */
(function () {
  'use strict';
  var C = { status: 'pending', data: null, err: '', busy: false, sel: {}, pending: null };
  var esc = function (v) { return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
  var when = function (sec) {
    var m = Math.round((Date.now() / 1000 - sec) / 60);
    if (m < 1) return 'just now';
    if (m < 60) return m + ' min ago';
    if (m < 1440) return Math.round(m / 60) + ' h ago';
    if (m < 10080) return Math.round(m / 1440) + ' days ago';
    return new Date(sec * 1000).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
  };
  var WORD = { pending: 'Waiting', approved: 'On the site', hidden: 'Hidden' };
  var EMPTY = { pending: 'Nothing waiting. New comments appear here first.', approved: 'No comments on the site yet.', hidden: 'Nothing hidden.' };

  function api(ctx, method, body) {
    var q = method === 'GET' ? '?status=' + C.status : '';
    var h = ctx.auth(); if (body) h['Content-Type'] = 'application/json';
    return fetch('/api/comments/review' + q, { method: method, headers: h, cache: 'no-store', body: body ? JSON.stringify(body) : undefined })
      .then(function (r) { if (r.status === 401) throw new Error('Your sign-in has expired. Please sign in again.'); if (!r.ok) throw new Error('The comments did not load (HTTP ' + r.status + ').'); return r.json(); });
  }
  function badge() {
    var b = document.getElementById('kc-badge');
    if (b) { b.textContent = C.pending ? String(C.pending) : ''; b.hidden = !C.pending; }
  }

  function view(ctx) {
    var d = C.data, n = (d && d.counts) || {};
    var seg = '<div class="seg" role="group" aria-label="Which comments">' + ['pending', 'approved', 'hidden'].map(function (s) {
      return '<button type="button" data-kc-tab="' + s + '" class="' + (C.status === s ? 'on' : '') + '" aria-pressed="' + (C.status === s) + '">' + WORD[s] + (d ? '<span class="n">' + (n[s] || 0) + '</span>' : '') + '</button>';
    }).join('') + '</div>';
    var head = '<div class="head"><div><h1>Comments</h1><p class="lead">Readers write without signing in, after a human check. Nothing shows on a post until you approve it.</p></div>' + seg + '</div>';
    if (C.err) return head + '<div class="card"><p class="err">' + esc(C.err) + '</p></div>';
    if (!d) return head + '<div class="card"><div class="empty">Reading the comments…</div></div>';
    var rows = d.comments || [];
    if (!rows.length) return head + '<div class="card"><div class="empty">' + EMPTY[C.status] + '</div></div>';
    var picked = rows.filter(function (c) { return C.sel[c.id]; }).length;
    var acts = function (c) {
      var b = function (a, label, cls) { return '<button type="button" class="btn sm' + (cls ? ' ' + cls : '') + '" data-kc-act="' + a + '" data-kc-id="' + c.id + '"' + (C.busy ? ' disabled' : '') + '>' + label + '</button>'; };
      if (c.status === 'pending') return b('approve', 'Approve', 'dark') + b('hide', 'Hide');
      if (c.status === 'approved') return b('hide', 'Take down') + '<a class="btn sm" href="' + esc(c.path) + '#k' + c.id + '" target="_blank" rel="noopener">See it</a>';
      return b('approve', 'Approve', 'dark') + b('delete', 'Delete for good');
    };
    var bulk = C.status === 'approved' ? '' : '<div class="kc-bulk"><label><input type="checkbox" data-kc-all' + (picked === rows.length ? ' checked' : '') + '> Select all</label>' +
      (picked ? '<span>' + picked + ' selected</span><button type="button" class="btn sm dark" data-kc-act="approve" data-kc-many' + (C.busy ? ' disabled' : '') + '>Approve ' + picked + '</button>' +
        (C.status === 'pending' ? '<button type="button" class="btn sm" data-kc-act="hide" data-kc-many' + (C.busy ? ' disabled' : '') + '>Hide ' + picked + '</button>' : '<button type="button" class="btn sm" data-kc-act="delete" data-kc-many' + (C.busy ? ' disabled' : '') + '>Delete ' + picked + '</button>') : '') + '</div>';
    return head + '<section class="card kc-list">' + bulk + rows.map(function (c) {
      var p = ctx.titleOf(c.path), title = p ? p.title : c.path;
      return '<article class="kc-item" style="--tint:' + ctx.tint(c.path) + '">' +
        (C.status === 'approved' ? '' : '<input type="checkbox" class="kc-pick" aria-label="Select" data-kc-sel="' + c.id + '"' + (C.sel[c.id] ? ' checked' : '') + '>') +
        '<div class="kc-main"><div class="kc-meta"><b>' + esc(c.name || 'A reader') + '</b><span>' + when(c.created) + (c.country ? ' · ' + esc(c.country) : '') + '</span>' +
        '<a class="kc-post' + (c.lang === 'ne' ? ' ne' : '') + '" href="' + esc(c.path) + '" target="_blank" rel="noopener">on ' + esc(title) + '</a></div>' +
        '<p class="kc-body' + (c.lang === 'ne' ? ' ne' : '') + '">' + esc(c.body) + '</p></div>' +
        '<div class="kc-acts">' + acts(c) + '</div></article>';
    }).join('') + '</section>' +
      '<p class="foot">Approved comments show on the post within a minute; no rebuild needed. Hidden ones stay here in case you change your mind.</p>';
  }

  var root = null, cur = null;
  function paint() { if (root && document.body.contains(root)) root.innerHTML = view(cur); }
  function fetchList() {
    C.err = ''; C.data = null; paint();
    return api(cur, 'GET').then(function (j) { C.data = j; C.pending = j.counts.pending; badge(); paint(); }, function (e) { C.err = e.message; paint(); });
  }
  function act(action, ids) {
    if (action === 'delete' && !confirm(ids.length > 1 ? 'Delete these ' + ids.length + ' comments for good?' : 'Delete this comment for good?')) return;
    C.busy = true; paint();
    api(cur, 'POST', { ids: ids, action: action }).then(function () { C.busy = false; C.sel = {}; return fetchList(); }, function (e) { C.busy = false; C.err = e.message; paint(); });
  }
  function bind(el) {
    el.addEventListener('click', function (e) {
      var t = e.target.closest('button'); if (!t) return;
      if (t.dataset.kcTab) { C.status = t.dataset.kcTab; C.sel = {}; fetchList(); return; }
      if (t.dataset.kcAct) {
        var ids = t.hasAttribute('data-kc-many') ? Object.keys(C.sel).filter(function (k) { return C.sel[k]; }).map(Number) : [+t.dataset.kcId];
        if (ids.length) act(t.dataset.kcAct, ids);
      }
    });
    el.addEventListener('change', function (e) {
      var t = e.target;
      if (t.hasAttribute('data-kc-all')) { C.sel = {}; if (t.checked) (C.data.comments || []).forEach(function (c) { C.sel[c.id] = true; }); paint(); }
      else if (t.dataset.kcSel) { C.sel[t.dataset.kcSel] = t.checked; paint(); }
    });
  }

  window.KComments = {
    // draw the Comments tab into el
    mount: function (el, ctx) {
      cur = ctx;
      if (root !== el) { root = el; bind(el); }
      fetchList();
    },
    // how many wait for review, for the badge on the tab
    count: function (ctx) {
      cur = cur || ctx;
      var h = ctx.auth();
      fetch('/api/comments/review?status=pending', { headers: h, cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; })
        .then(function (j) { if (j) { C.pending = j.counts.pending; badge(); } }, function () {});
    },
    pending: function () { return C.pending; },
  };
})();
