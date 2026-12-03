/* Rich Stats & Realtime Analytics panel in /admin/ top bar:
 * Timeframes: Realtime | Hour | Day | Week | Month | 90 Days
 * Breakdowns: Live active readers, Countries, Referrers, Search terms, Top pages, Devices.
 */
(function () {
  try { localStorage.setItem('k_me', '1'); } catch (e) {} // your own visits are not counted
  var token = function () {
    try { return JSON.parse(localStorage.getItem('decap-cms-user') || localStorage.getItem('netlify-cms-user') || '{}').token || ''; }
    catch (e) { return ''; }
  };
  var esc = function (v) { return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); };

  var COUNTRIES = {
    NP: 'Nepal', US: 'United States', GB: 'United Kingdom', IN: 'India', AU: 'Australia',
    CA: 'Canada', DE: 'Germany', FR: 'France', JP: 'Japan', SG: 'Singapore', NL: 'Netherlands',
    AE: 'UAE', QA: 'Qatar', KR: 'South Korea', MY: 'Malaysia', NZ: 'New Zealand', CH: 'Switzerland',
    SE: 'Sweden', NO: 'Norway', IE: 'Ireland', XX: 'Unknown'
  };
  function countryName(code) {
    var c = String(code || 'XX').toUpperCase();
    return COUNTRIES[c] || c;
  }

  var css = '' +
    '.kst{max-width:1080px;margin:0 auto;padding:24px 20px 64px;font:13.5px/1.5 Inter,-apple-system,sans-serif;color:#1f1c18}' +
    '.kst-head{display:flex;align-items:flex-end;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:16px}' +
    '.kst h2{font:700 28px/1.15 Fraunces,Georgia,serif;margin:0 0 3px;color:#1f1c18}' +
    '.kst .sub{color:#6b6156;margin:0;font-size:12.5px}' +
    '.kst .tabs{display:inline-flex;gap:3px;background:#efeae1;border:1px solid rgba(88,76,62,.16);padding:3px;border-radius:9px;flex-wrap:wrap}' +
    '.kst .tabs button{border:0;border-radius:6px;padding:6px 12px;font:600 12px Inter,sans-serif;background:transparent;color:#6b6156;cursor:pointer}' +
    '.kst .tabs button.on{background:#fdfcf9;color:#a65246;box-shadow:0 1px 2px rgba(31,28,24,.08)}' +
    '.kst .rt{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;padding:12px 15px;border-radius:12px;background:rgba(232,239,230,.85);border:1px solid rgba(63,107,75,.24);margin-bottom:14px}' +
    '.kst .dot{width:8px;height:8px;border-radius:50%;background:#3f6b4b;display:inline-block;box-shadow:0 0 0 3px rgba(63,107,75,.22);margin-right:8px}' +
    '.kst .rt-num{font:700 24px/1 Fraunces,Georgia,serif;color:#3f6b4b}' +
    '.kst .row{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:14px}' +
    '.kst .tile{background:#fdfcf9;border:1px solid rgba(88,76,62,.15);border-radius:12px;padding:12px 15px}' +
    '.kst .tile b{display:block;font:700 24px/1.2 Fraunces,Georgia,serif;color:#1f1c18;margin-top:2px}' +
    '.kst .tile span{color:#6b6156;font-size:11px;text-transform:uppercase;letter-spacing:.04em;font-weight:600}' +
    '.kst .card{background:#fdfcf9;border:1px solid rgba(88,76,62,.15);border-radius:12px;padding:15px 17px;margin-bottom:14px}' +
    '.kst .card-h{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:12px;flex-wrap:wrap}' +
    '.kst .card h3{margin:0;font:600 14.5px Fraunces,Georgia,serif;color:#1f1c18}' +
    '.kst .pill{font:500 11px Inter,sans-serif;padding:2px 8px;border-radius:999px;background:#f3efe8;border:1px solid rgba(88,76,62,.15);color:#544c43}' +
    '.kst .bars{display:flex;align-items:flex-end;gap:4px;height:150px;padding-top:16px;border-bottom:1px solid rgba(88,76,62,.14)}' +
    '.kst .bar-col{flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%}' +
    '.kst .bar-col i{display:block;width:100%;max-width:30px;background:linear-gradient(180deg,#a65246,rgba(166,82,70,.42));border-radius:4px 4px 0 0;min-height:3px}' +
    '.kst .bar-lbl{font-size:10px;color:#847a6e;margin-top:5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}' +
    '.kst .grid2{display:grid;grid-template-columns:1fr 1fr;gap:14px}' +
    '.kst .list-row{padding:7px 0;border-top:1px solid rgba(88,76,62,.1)}' +
    '.kst .list-row:first-child{border-top:0}' +
    '.kst .list-top{display:flex;justify-content:space-between;gap:10px;align-items:center}' +
    '.kst .list-top a{color:#1f1c18;text-decoration:none;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:500}' +
    '.kst .list-top a:hover{color:#a65246;text-decoration:underline}' +
    '.kst .meter{height:5px;background:#efeae1;border-radius:999px;overflow:hidden;margin-top:4px}' +
    '.kst .meter span{display:block;height:100%;background:#a65246;border-radius:999px}' +
    '.kst .meter.sage span{background:#3f6b4b}' +
    '.kst .meter.gold span{background:#8e6e2b}' +
    '@media(max-width:760px){.kst .row{grid-template-columns:repeat(2,1fr)}.kst .grid2{grid-template-columns:1fr}}';

  var RANGES = [
    ['realtime', 'Realtime'],
    ['hour', 'Hour'],
    ['day', 'Day'],
    ['week', 'Week'],
    ['month', 'Month'],
    ['90d', '90 Days']
  ];

  var panel = null, rtTimer = null, currentRange = 'day';

  function renderList(items, labelFn, meterCls) {
    if (!items || !items.length) return '<div style="color:#847a6e;font-size:12.5px">No data recorded yet for this window.</div>';
    var total = items.reduce(function (a, b) { return a + (b.n || 0); }, 0) || 1;
    var max = Math.max.apply(null, items.map(function (x) { return x.n || 0; })) || 1;
    return items.map(function (x) {
      var pct = Math.round((x.n / total) * 100);
      var w = Math.max(4, Math.round((x.n / max) * 100));
      return '<div class="list-row"><div class="list-top">' + labelFn(x) +
        '<span style="font-family:ui-monospace,monospace;font-size:12px;white-space:nowrap"><b>' + x.n + '</b> <span style="color:#847a6e">(' + pct + '%)</span></span></div>' +
        '<div class="meter ' + (meterCls || '') + '"><span style="width:' + w + '%"></span></div></div>';
    }).join('');
  }

  function draw(el, range) {
    currentRange = range;
    clearInterval(rtTimer);
    if (!el.querySelector('.kst')) {
      el.innerHTML = '<style>' + css + '</style><div class="kst"><h2>Visitors</h2><p class="sub">Loading…</p></div>';
    }
    fetch('/api/stats?range=' + encodeURIComponent(range), { headers: { Authorization: 'token ' + token() } })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        var box = el.querySelector('.kst');
        if (!box) return;
        if (d.error) {
          box.innerHTML = '<h2>Visitors</h2><p class="sub">Could not load: ' + esc(d.error) + '. Sign out and in again.</p>';
          return;
        }
        var buckets = d.buckets || [];
        var total = buckets.reduce(function (a, b) { return a + (b.n || 0); }, 0);
        var max = Math.max.apply(null, buckets.map(function (b) { return b.n || 0; }).concat([1]));
        var avg = buckets.length ? Math.round(total / buckets.length) : 0;
        var topCountry = (d.countries && d.countries[0]) ? countryName(d.countries[0].code) : '—';
        var devTotal = (d.devices || []).reduce(function (a, b) { return a + (b.n || 0); }, 0) || 1;
        var phoneObj = (d.devices || []).find(function (x) { return x.kind === 'Phone'; });
        var phonePct = phoneObj ? Math.round((phoneObj.n / devTotal) * 100) + '%' : '—';

        var tabs = RANGES.map(function (r) {
          return '<button data-r="' + r[0] + '" class="' + (r[0] === range ? 'on' : '') + '">' + r[1] + '</button>';
        }).join('');

        var step = buckets.length > 24 ? Math.ceil(buckets.length / 10) : (buckets.length > 14 ? 3 : 1);
        var bars = buckets.map(function (b, i) {
          var hPct = Math.max(3, Math.round((b.n / max) * 100));
          var lbl = (i % step === 0 || i === buckets.length - 1) ? esc(b.label) : '&nbsp;';
          return '<div class="bar-col" title="' + esc(b.key || b.label) + ': ' + b.n + ' views"><i style="height:' + hPct + '%"></i><span class="bar-lbl">' + lbl + '</span></div>';
        }).join('');

        var feedText = (d.liveFeed && d.liveFeed.length)
          ? d.liveFeed.slice(0, 4).map(function (f) {
              return esc(decodeURIComponent(f.path).replace(/\.html$/, '')) + ' (' + esc(countryName(f.country)) + ' · ' + esc(f.device) + ')';
            }).join(' &nbsp;·&nbsp; ')
          : 'No active readers in the last 30 minutes.';

        var devicesPills = (d.devices || []).map(function (x) {
          return '<span class="pill">' + esc(x.kind) + ' ' + Math.round((x.n / devTotal) * 100) + '%</span>';
        }).join(' ');

        box.innerHTML =
          '<div class="kst-head"><div><h2>Visitors &amp; Reader Stats</h2><p class="sub">Real page views (bots excluded). Counting since ' + esc(d.since || 'today') + '; your own browser is excluded.</p></div>' +
          '<div class="tabs">' + tabs + '</div></div>' +
          '<div class="rt"><div style="min-width:0;flex:1"><div style="font-size:11px;text-transform:uppercase;letter-spacing:.04em;color:#3f6b4b;font-weight:700"><span class="dot"></span>Live Readers (Last 5 min)</div>' +
          '<div style="font-size:12px;color:#4a433b;margin-top:3px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + feedText + '</div></div>' +
          '<div class="rt-num">' + (d.liveNow || 0) + ' <span style="font:500 12px Inter,sans-serif;color:#3f6b4b">active</span></div></div>' +
          '<div class="row">' +
            '<div class="tile"><span>Total Views</span><b>' + total.toLocaleString() + '</b></div>' +
            '<div class="tile"><span>Avg / Interval</span><b>' + avg.toLocaleString() + '</b></div>' +
            '<div class="tile"><span>Top Country</span><b style="font-size:20px">' + esc(topCountry) + '</b></div>' +
            '<div class="tile"><span>Phone Readers</span><b>' + esc(phonePct) + '</b></div>' +
          '</div>' +
          '<div class="card"><div class="card-h"><h3>Traffic Over Time</h3><div style="display:flex;gap:5px;flex-wrap:wrap">' + (devicesPills || '<span class="pill">Collecting device split</span>') + '</div></div><div class="bars">' + bars + '</div></div>' +
          '<div class="grid2">' +
            '<div class="card"><div class="card-h"><h3>Viewers by Country</h3><span class="pill">Cloudflare Edge</span></div>' + renderList(d.countries, function (x) { return '<span>' + esc(countryName(x.code)) + '</span>'; }, '') + '</div>' +
            '<div class="card"><div class="card-h"><h3>Referrers (Sites They Came From)</h3><span class="pill">Sources</span></div>' + renderList(d.refs, function (x) { return '<span>' + esc(x.host) + '</span>'; }, 'sage') + '</div>' +
          '</div>' +
          '<div class="grid2">' +
            '<div class="card"><div class="card-h"><h3>Search Terms</h3><a class="pill" style="text-decoration:none" target="_blank" href="https://search.google.com/search-console">Search Console ↗</a></div>' + renderList(d.terms, function (x) { return '<span>' + esc(x.term) + '</span>'; }, 'gold') + '</div>' +
            '<div class="card"><div class="card-h"><h3>Top Pages</h3><span class="pill">Most Read</span></div>' + renderList(d.top, function (x) { return '<a href="' + esc(x.path) + '" target="_blank">' + esc(decodeURIComponent(x.path).replace(/\.html$/, '')) + '</a>'; }, '') + '</div>' +
          '</div>';

        box.querySelectorAll('.tabs button').forEach(function (b) {
          b.onclick = function () { draw(el, b.dataset.r); };
        });
        if (range === 'realtime') {
          rtTimer = setInterval(function () { if (panel) draw(el, 'realtime'); }, 60000);
        }
      })
      .catch(function () {
        var b = el.querySelector('.kst');
        if (b && b.querySelector('.sub')) b.querySelector('.sub').textContent = 'Could not load the numbers.';
      });
  }

  function close() {
    clearInterval(rtTimer);
    if (panel) { panel.remove(); panel = null; }
    var b = document.getElementById('k-stats-btn');
    if (b) b.classList.remove('on');
  }

  function open() {
    close();
    panel = document.createElement('div');
    var hdr = document.querySelector('[class*="AppHeaderContainer"],header');
    panel.style.cssText = 'position:fixed;left:0;right:0;bottom:0;top:' + (hdr ? hdr.getBoundingClientRect().bottom : 56) + 'px;background:#faf8f4;z-index:55;overflow:auto';
    document.body.appendChild(panel);
    draw(panel, currentRange);
    var b = document.getElementById('k-stats-btn');
    if (b) b.classList.add('on');
  }

  function addButton() {
    if (document.getElementById('k-stats-btn')) return;
    var mb = Array.prototype.find.call(document.querySelectorAll('button[class*="AppHeaderButton"]'), function (x) { return /^\s*Media\s*$/.test(x.textContent); });
    if (!mb) return;
    var media = mb.closest('li') || mb;
    var b = media.cloneNode(true);
    var btn = b.querySelector('button') || b;
    b.id = 'k-stats-btn';
    btn.className = mb.className.replace(/buttonActive\S*/g, '');
    btn.innerHTML = '<span style="font-size:15px;margin-right:6px">&#128200;</span>Stats';
    btn.onclick = function (e) { e.preventDefault(); e.stopPropagation(); panel ? close() : open(); };
    media.parentNode.insertBefore(b, media.nextSibling);
    media.parentNode.addEventListener('click', function (e) { if (!e.target.closest('#k-stats-btn')) close(); }, true);
  }

  window.addEventListener('hashchange', close);
  new MutationObserver(addButton).observe(document.documentElement, { childList: true, subtree: true });
})();
