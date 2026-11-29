/* Substack-clean writing canvas + collapsible WordPress-style right inspector for /admin/ */
(function () {
  var done = false, lastHash = '', footer = null;
  var KEY = 'k_admin_focus';

  function isFocus() {
    try { return localStorage.getItem(KEY) === '1'; } catch (e) { return false; }
  }
  function setFocus(v) {
    try { localStorage.setItem(KEY, v ? '1' : '0'); } catch (e) {}
  }

  function removeFooter() {
    if (footer) { footer.remove(); footer = null; }
  }

  function updateWords() {
    if (!footer) return;
    var ed = document.querySelector('.kw-editor .ql-editor');
    var wc = footer.querySelector('.k-wc');
    if (!ed || !wc) return;
    var text = (ed.innerText || '').trim();
    var words = text ? text.split(/\s+/).filter(Boolean).length : 0;
    var mins = Math.max(1, Math.round(words / 200));
    wc.textContent = words + ' words · ~' + mins + ' min read';
  }

  function ensureFooter(pane) {
    if (footer) return;
    footer = document.createElement('div');
    footer.className = 'k-ed-footer';
    var left = document.createElement('div');
    left.style.cssText = 'display:flex;align-items:center;gap:8px';
    var wc = document.createElement('span');
    wc.className = 'k-wc';
    wc.textContent = '0 words';
    left.appendChild(wc);

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'k-settings-btn' + (isFocus() ? '' : ' on');
    btn.innerHTML = '<span>&#9881;</span><span>' + (isFocus() ? 'Post Settings' : 'Hide Settings') + '</span>';
    btn.onclick = function () {
      var next = !pane.classList.contains('kform-focus');
      pane.classList.toggle('kform-focus', next);
      setFocus(next);
      btn.classList.toggle('on', !next);
      btn.innerHTML = '<span>&#9881;</span><span>' + (next ? 'Post Settings' : 'Hide Settings') + '</span>';
    };

    footer.appendChild(left);
    footer.appendChild(btn);
    document.body.appendChild(footer);
    updateWords();
  }

  function ensureAuthorPill(pane) {
    if (pane.querySelector('.k-author-row')) return;
    var sub = pane.children[1];
    if (!sub) return;
    var row = document.createElement('div');
    row.className = 'k-author-row';
    row.innerHTML = '<span class="k-author-chip">बासभ</span><span style="font-size:12px;color:#847a6e">kafka.blog · astro-migration</span>';
    sub.appendChild(row);
  }

  function tick() {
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
    if (pane) {
      ensureAuthorPill(pane);
      ensureFooter(pane);
      updateWords();
    }
    if (location.hash !== lastHash) { lastHash = location.hash; done = false; }
    if (!done) {
      var btn = document.querySelector('button[title="Toggle preview"]');
      if (btn && document.querySelector('.Pane2')) { btn.click(); done = true; }
      else if (btn) done = true;
    }
  }

  window.addEventListener('input', updateWords, true);
  new MutationObserver(tick).observe(document.documentElement, { childList: true, subtree: true });
})();
