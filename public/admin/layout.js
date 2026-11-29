/* Substack-clean writing canvas + collapsible WordPress-style right inspector for /admin/ */
(function () {
  var done = false, lastHash = '', footer = null, busy = false, lastWc = '';
  var KEY = 'k_admin_focus';

  function isFocus() {
    try { return localStorage.getItem(KEY) === '1'; } catch (e) { return false; }
  }
  function setFocus(v) {
    try { localStorage.setItem(KEY, v ? '1' : '0'); } catch (e) {}
  }

  function removeFooter() {
    if (footer) { footer.remove(); footer = null; lastWc = ''; }
  }

  function updateWords() {
    if (!footer) return;
    var ed = document.querySelector('.kw-editor .ql-editor');
    var wc = footer.querySelector('.k-wc');
    if (!ed || !wc) return;
    var text = (ed.innerText || '').trim();
    var words = text ? text.split(/\s+/).filter(Boolean).length : 0;
    var mins = Math.max(1, Math.round(words / 200));
    var next = words + ' words · ~' + mins + ' min read';
    if (next !== lastWc) {
      lastWc = next;
      wc.textContent = next;
    }
  }

  function ensureFooter(pane) {
    if (footer) return;
    footer = document.createElement('div');
    footer.className = 'k-ed-footer';
    var left = document.createElement('div');
    left.style.cssText = 'display:flex;align-items:center;gap:8px';
    var author = document.createElement('span');
    author.className = 'k-author-chip';
    author.textContent = 'बासभ';
    var wc = document.createElement('span');
    wc.className = 'k-wc';
    wc.textContent = '0 words';
    left.appendChild(author);
    left.appendChild(wc);

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'k-settings-btn' + (isFocus() ? '' : ' on');
    btn.innerHTML = '<span>&#9881;</span><span>' + (isFocus() ? 'Post Settings' : 'Hide Settings') + '</span>';
    btn.onclick = function () {
      var curPane = document.querySelector('.kform') || pane;
      var next = !curPane.classList.contains('kform-focus');
      curPane.classList.toggle('kform-focus', next);
      setFocus(next);
      btn.classList.toggle('on', !next);
      btn.innerHTML = '<span>&#9881;</span><span>' + (next ? 'Post Settings' : 'Hide Settings') + '</span>';
    };

    footer.appendChild(left);
    footer.appendChild(btn);
    document.body.appendChild(footer);
    updateWords();
  }

  function tick() {
    if (busy) return;
    busy = true;
    try {
      var t = document.querySelector('input[id^="title-field"]');
      if (!t) {
        done = false;
        removeFooter();
        return;
      }
      var cc = t.closest('[class*="ControlContainer"]');
      var pane = cc && cc.parentElement;
      if (pane && !pane.classList.contains('kform')) {
        pane.classList.add('kform');
        if (isFocus()) pane.classList.add('kform-focus');
      }
      if (pane) ensureFooter(pane);
      if (location.hash !== lastHash) { lastHash = location.hash; done = false; }
      if (!done) {
        var btn = document.querySelector('button[title="Toggle preview"]');
        if (btn && document.querySelector('.Pane2')) { btn.click(); done = true; }
        else if (btn) done = true;
      }
    } finally {
      busy = false;
    }
  }

  window.addEventListener('input', updateWords, true);
  window.addEventListener('hashchange', function () { setTimeout(tick, 50); });
  new MutationObserver(function () {
    if (!busy) requestAnimationFrame(tick);
  }).observe(document.body, { childList: true, subtree: true });
})();
