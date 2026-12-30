/* Study-page progress saver.
   Remembers what a visitor clicked on a page and puts it back on the next visit,
   resumes at the question they stopped on, and keeps a list of the questions they
   answered wrong so they can be retried (nothing is ever removed from the page).
   Stored by question identity (the question text and the option text), not by
   screen position, so editing a page does not wipe anybody's progress.
   Everything stays in this browser (localStorage): no account, no server. */
(function () {
  if (window.__mprogLoaded) return;
  window.__mprogLoaded = 1;

  var PAGE = (location.pathname || '/').split('/').pop() || 'index.html';
  var KEY = 'easymedicine:progress:' + PAGE;
  var WKEY = 'easymedicine:wrongbank:' + PAGE;
  var SEL = '.opt,.o,.choice,.reveal,.tab,.key,button,input[type=checkbox]';
  var DENY = { theme: 1, print: 1, prev: 1, next: 1, reset: 1, mmreset: 1, 'yn-reset-progress': 1, 'yn-wrong-tab': 1, 'yn-drill': 1, 'mb-wrong-btn': 1 };
  var replaying = false;

  function norm(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }
  function hash(s) {
    var h = 5381, i, c;
    s = String(s);
    for (i = 0; i < s.length; i++) { c = s.charCodeAt(i); h = ((h << 5) + h + c) >>> 0; }
    return h.toString(36);
  }
  function cardOf(el) {
    var c = null;
    try { c = el.closest('.card,.q,.question,article,[data-q]'); } catch (e) { c = null; }
    if (c) return c;
    try { var li = el.closest('li'); if (li && li.querySelector('.opt,.reveal,input')) return li; } catch (e) {}
    return null;
  }
  function stemOf(c) {
    var x = c.cloneNode(true);
    x.querySelectorAll('.opts,.opt,button,input,.ans,.exp,.verdict,.tag,.qbar,.yn-wrow,.reveal,.key').forEach(function (n) {
      if (n.parentNode) n.parentNode.removeChild(n);
    });
    return norm(x.textContent).slice(0, 140);
  }
  function elemKey(el) {
    var t = norm(el.textContent).slice(0, 90);
    try {
      if (el.matches('.opt,.o,.choice')) return 'opt:' + hash(t);
      if (el.type === 'checkbox') return 'chk:' + (el.id || hash(t || norm(el.name)));
      if (el.matches('.tab')) return 'tab:' + hash(t);
      if (el.matches('.reveal') || el.matches('.key')) return 'rev:' + hash(t);
    } catch (e) {}
    return 'btn:' + hash(t || el.tagName);
  }
  /* identity of a clickable element; a question container yields its own prefix */
  function pathOf(el) {
    if (!el) return '';
    var c = cardOf(el);
    if (!c) return 'p:' + hash(norm(el.textContent).slice(0, 80)) + '|' + elemKey(el);
    var pre = 'q:' + hash(stemOf(c));
    if (el === c) return pre;
    return pre + '>' + elemKey(el);
  }
  window.__mprogPathOf = pathOf;

  function denied(el) {
    if (!el || el.disabled) return true;
    if (DENY[el.id || '']) return true;
    if (el.getAttribute && el.getAttribute('data-nosave') != null) return true;
    try { if (el.closest('#floatnav,#yn-reset-progress,#yn-wrong-tab,#mb-wrong-btn,#mb-wrong-panel')) return true; } catch (e) {}
    var t = norm(el.textContent).toLowerCase();
    if (/^(prev|next|print|previous|next \u203a|\u2039 prev|\u0627\u0644\u0633\u0627\u0628\u0642|\u0627\u0644\u062a\u0627\u0644\u064a|\u0637\u0628\u0627\u0639\u0629)$/.test(t)) return true;
    return false;
  }

  function load() { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } }
  function save(st) { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function loadW() { try { return JSON.parse(localStorage.getItem(WKEY) || '{}') || {}; } catch (e) { return {}; } }
  function saveW(w) { try { localStorage.setItem(WKEY, JSON.stringify(w)); } catch (e) {} }

  function buildIndex() {
    var map = {};
    var els = document.querySelectorAll(SEL), i, e, k;
    for (i = 0; i < els.length; i++) {
      e = els[i];
      k = pathOf(e);
      if (k && !map[k]) map[k] = e;
    }
    return map;
  }

  function replay() {
    var st = load();
    var idx = buildIndex();
    var out = [], changed = false, seen = {};
    var list = st.clicked || [];
    replaying = true;
    for (var i = 0; i < list.length; i++) {
      var p = list[i], key = p, node = null;
      if (typeof p !== 'string') continue;
      if (/:nth-of-type\(/.test(p)) {                 /* older position-based record */
        var el = null;
        try { el = document.querySelector(p); } catch (e) { el = null; }
        if (el) { key = pathOf(el); changed = true; }
      }
      if (!seen[key]) { seen[key] = 1; out.push(key); }
      node = idx[key];
      if (node && !node.__mprogDone && !denied(node)) {
        node.__mprogDone = 1;
        try { node.click(); } catch (e) {}
      }
    }
    replaying = false;
    if (changed) { st.clicked = out; save(st); }
  }

  /* ---------------- wrong-question bank ---------------- */
  var BAD = /(^|\s)(bad|wrong|no)(\s|$)/;
  var OK = /(^|\s)(ok|correct|right)(\s|$)/;
  var BAD1 = /(^|\s)w(\s|$)/;   /* the renal bank marks options with bare .c / .w */
  var OK1 = /(^|\s)c(\s|$)/;

  function cardKey(c) { return 'q:' + hash(stemOf(c)); }
  function isWrongOpt(o) {
    if (!o) return false;
    if (BAD.test(o.className || '')) return true;
    if (o.matches && o.matches('.o') && BAD1.test(o.className || '')) return true;
    return false;
  }
  function isCorrectOpt(o) {
    if (!o) return false;
    if (OK.test(o.className || '')) return true;
    if (o.matches && o.matches('.o') && OK1.test(o.className || '')) return true;
    if (o.getAttribute && o.getAttribute('data-c') === '1') return true;
    return false;
  }
  function qTextOf(c) {
    var q = c.querySelector('.qt,.qtext,.q-title,h3,h4');
    var t = norm(q ? q.textContent : stemOf(c));
    return t.slice(0, 180);
  }
  function noteAnswer(opt) {
    if (!opt) return;
    var c = cardOf(opt);
    if (!c) return;
    var w = loadW(), k = cardKey(c), changed = false;
    if (isWrongOpt(opt)) {
      if (!w[k]) { w[k] = { q: qTextOf(c), t: Date.now() }; changed = true; }
    } else if (isCorrectOpt(opt)) {
      if (w[k]) { delete w[k]; changed = true; }
    }
    if (changed) { saveW(w); paintBadge(); }
  }

  var btn = null, panel = null;
  function hasOwnWrongTab() { return !!document.querySelector('#yn-wrong-tab,[id*="wrong" i],[id*="Wrong"]'); }

  function paintBadge() {
    if (!btn) return;
    var n = Object.keys(loadW()).length;
    btn.textContent = '\u0627\u0644\u063a\u0644\u0637 (' + n + ')';
    btn.style.background = n ? '#a63a2f' : '#39471a';
    if (panel && panel.style.display !== 'none') renderPanel();
  }
  function jumpTo(key) {
    var cards = document.querySelectorAll('.card,.q,.question,article,[data-q]');
    for (var i = 0; i < cards.length; i++) {
      if (cardKey(cards[i]) === key) {
        cards[i].scrollIntoView({ block: 'center' });
        cards[i].style.outline = '2px solid #a63a2f';
        setTimeout(function (c) { c.style.outline = ''; }.bind(null, cards[i]), 1600);
        return;
      }
    }
  }
  function renderPanel() {
    if (!panel) return;
    var w = loadW();
    var keys = Object.keys(w).sort(function (a, b) { return (w[b].t || 0) - (w[a].t || 0); });
    panel.innerHTML = '';
    var head = document.createElement('div');
    head.className = 'mb-head';
    head.innerHTML = '<b>' + keys.length + ' \u0633\u0624\u0627\u0644 \u063a\u0644\u0637</b>';
    var clr = document.createElement('button');
    clr.type = 'button'; clr.className = 'mb-clear';
    clr.textContent = '\u0645\u0633\u062d \u0627\u0644\u0642\u0627\u0626\u0645\u0629';
    clr.addEventListener('click', function () {
      if (!window.confirm('\u062a\u0645\u0633\u062d \u0642\u0627\u0626\u0645\u0629 \u0627\u0644\u063a\u0644\u0637\u061f')) return;
      saveW({}); paintBadge(); renderPanel();
    });
    head.appendChild(clr);
    panel.appendChild(head);
    if (!keys.length) {
      var e = document.createElement('p');
      e.className = 'mb-empty';
      e.textContent = '\u0645\u0641\u064a\u0634 \u0623\u0633\u0626\u0644\u0629 \u063a\u0644\u0637 \u2014 \u0643\u0644 \u062d\u0627\u062c\u0629 \u0635\u062d \u2713';
      panel.appendChild(e);
      return;
    }
    keys.forEach(function (k) {
      var row = document.createElement('div');
      row.className = 'mb-row';
      var t = document.createElement('div');
      t.className = 'mb-q';
      t.textContent = w[k].q || '(\u0633\u0624\u0627\u0644)';
      var go = document.createElement('button');
      go.type = 'button'; go.className = 'mb-go';
      go.textContent = '\u0631\u0648\u062d \u0644\u0644\u0633\u0624\u0627\u0644';
      go.addEventListener('click', function () { jumpTo(k); });
      row.appendChild(t); row.appendChild(go);
      panel.appendChild(row);
    });
  }
  function buildWrongUI() {
    if (hasOwnWrongTab()) return;              /* the page already has its own wrong-questions tab */
    if (!document.querySelector('.opt,.o,.choice,[data-l],[data-c]')) return;  /* nothing answerable here */
    var css = document.createElement('style');
    css.textContent =
      '#mb-wrong-btn{position:fixed;inset-inline-start:14px;bottom:14px;z-index:60;border:0;border-radius:999px;' +
      'padding:11px 16px;font:inherit;font-size:14px;font-weight:800;color:#fffdf8;background:#39471a;' +
      'box-shadow:0 6px 18px rgba(0,0,0,.28);cursor:pointer;direction:rtl}' +
      '#mb-wrong-panel{position:fixed;inset-inline-start:14px;bottom:66px;z-index:60;max-width:min(420px,86vw);' +
      'max-height:60vh;overflow:auto;background:#fffdf8;color:#2c2519;border:1px solid #e6dcc8;border-radius:14px;' +
      'padding:10px 12px;box-shadow:0 10px 30px rgba(0,0,0,.22);direction:rtl;text-align:right}' +
      '.mb-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:0 0 8px;font-size:14px}' +
      '.mb-clear{border:1px solid #e6dcc8;background:transparent;color:#6b5c46;border-radius:999px;padding:4px 10px;' +
      'font:inherit;font-size:12px;cursor:pointer}' +
      '.mb-row{border-top:1px dashed #e6dcc8;padding:8px 0;display:flex;flex-direction:column;gap:6px}' +
      '.mb-q{font-size:13.5px;line-height:1.5}' +
      '.mb-go{align-self:flex-start;border:1px solid #39471a;background:#39471a;color:#fffdf8;border-radius:9px;' +
      'padding:5px 10px;font:inherit;font-size:12.5px;font-weight:700;cursor:pointer}' +
      '.mb-empty{margin:6px 0;font-size:13.5px;color:#6b5c46}';
    document.head.appendChild(css);

    btn = document.createElement('button');
    btn.id = 'mb-wrong-btn';
    btn.type = 'button';
    btn.setAttribute('data-nosave', '1');
    btn.addEventListener('click', function () {
      if (!panel) return;
      var open = panel.style.display !== 'none';
      panel.style.display = open ? 'none' : '';
      if (!open) renderPanel();
    });
    panel = document.createElement('div');
    panel.id = 'mb-wrong-panel';
    panel.style.display = 'none';
    document.body.appendChild(panel);
    document.body.appendChild(btn);
    paintBadge();
  }

  /* ---------------- where they stopped ---------------- */
  var scrollTimer = null;
  function topCardKey() {
    var cards = document.querySelectorAll('.card,.q,.question,article,[data-q]');
    for (var i = 0; i < cards.length; i++) {
      var r = cards[i].getBoundingClientRect();
      if (r.bottom > 60) return cardKey(cards[i]);
    }
    return '';
  }
  function rememberPos() {
    var st = load();
    st.scroll = Math.round(window.pageYOffset || document.documentElement.scrollTop || 0);
    var k = topCardKey();
    if (k) st.at = k;
    save(st);
  }
  function onScroll() {
    if (replaying) return;
    if (scrollTimer) return;
    scrollTimer = setTimeout(function () { scrollTimer = null; try { rememberPos(); } catch (e) {} }, 700);
  }
  function restorePos() {
    var st = load();
    if (st.at) {
      var cards = document.querySelectorAll('.card,.q,.question,article,[data-q]');
      for (var i = 0; i < cards.length; i++) {
        if (cardKey(cards[i]) === st.at) { cards[i].scrollIntoView({ block: 'start' }); return true; }
      }
    }
    if (st.scroll) { window.scrollTo(0, st.scroll); return true; }
    return false;
  }

  document.addEventListener('click', function (e) {
    if (replaying) return;
    var t = null;
    try { t = e.target.closest ? e.target.closest(SEL) : null; } catch (err) { t = null; }
    if (!t || denied(t)) return;
    var k = pathOf(t);
    if (!k) return;
    var st = load();
    st.clicked = st.clicked || [];
    if (st.clicked.indexOf(k) < 0) { st.clicked.push(k); save(st); }
  }, true);

  /* answers: record wrong ones, drop them once the same question is answered right */
  document.addEventListener('click', function (e) {
    if (replaying) return;
    var o = null;
    try { o = e.target.closest ? e.target.closest('.opt,.o,.choice') : null; } catch (err) { o = null; }
    if (!o) return;
    setTimeout(function () { try { noteAnswer(o); } catch (err) {} }, 40);
  }, true);

  document.addEventListener('change', function (e) {
    if (replaying) return;
    var t = e.target;
    if (!t || t.type !== 'checkbox') return;
    var k = pathOf(t);
    if (!k) return;
    var st = load();
    st.checks = st.checks || {};
    st.checks[k] = !!t.checked;
    st.clicked = st.clicked || [];
    if (t.checked && st.clicked.indexOf(k) < 0) st.clicked.push(k);
    save(st);
  }, true);

  function addReset() {
    if (document.getElementById('yn-reset-progress')) return;
    var bar = document.querySelector('.bar') || document.querySelector('#topbar .bar-row');
    if (!bar) return;
    var b = document.createElement('button');
    b.id = 'yn-reset-progress';
    b.type = 'button';
    b.textContent = 'Reset progress';
    b.style.cssText = 'font:inherit;font-size:.78rem;font-weight:700;padding:6px 12px;border-radius:99px;border:1px solid currentColor;background:transparent;color:inherit;cursor:pointer;opacity:.8';
    b.addEventListener('click', function () {
      try { localStorage.removeItem(KEY); localStorage.removeItem(WKEY); } catch (e) {}
      location.reload();
    });
    bar.appendChild(b);
  }

  function init() {
    try { replay(); } catch (e) {}
    try { buildWrongUI(); } catch (e) {}
    try { addReset(); } catch (e) {}
    try { restorePos(); } catch (e) {}
    try { window.addEventListener('scroll', onScroll, { passive: true }); } catch (e) { window.addEventListener('scroll', onScroll, false); }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
  setTimeout(function () { try { replay(); } catch (e) {} }, 700);
  setTimeout(function () { try { replay(); restorePos(); } catch (e) {} }, 2200);
  window.addEventListener('beforeunload', function () { try { rememberPos(); } catch (e) {} });
})();
