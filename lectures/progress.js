/* Study-page progress saver.
   Remembers what a visitor clicked on a page and puts it back on the next visit.
   Stored by question identity (the question text and the option text), not by
   screen position, so editing a page does not wipe anybody's progress.
   Everything stays in this browser (localStorage): no account, no server. */
(function () {
  if (window.__mprogLoaded) return;
  window.__mprogLoaded = 1;

  var PAGE = (location.pathname || '/').split('/').pop() || 'index.html';
  var KEY = 'easymedicine:progress:' + PAGE;
  var SEL = '.opt,.reveal,.tab,.key,button,input[type=checkbox]';
  var DENY = { theme: 1, print: 1, prev: 1, next: 1, reset: 1, mmreset: 1, 'yn-reset-progress': 1, 'yn-wrong-tab': 1, 'yn-drill': 1 };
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
      if (el.matches('.opt')) return 'opt:' + hash(t);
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
    try { if (el.closest('#floatnav,#yn-reset-progress,#yn-wrong-tab')) return true; } catch (e) {}
    var t = norm(el.textContent).toLowerCase();
    if (/^(prev|next|print|previous|next \u203a|\u2039 prev|\u0627\u0644\u0633\u0627\u0628\u0642|\u0627\u0644\u062a\u0627\u0644\u064a|\u0637\u0628\u0627\u0639\u0629)$/.test(t)) return true;
    return false;
  }

  function load() { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } }
  function save(st) { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }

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
    var btn = document.createElement('button');
    btn.id = 'yn-reset-progress';
    btn.type = 'button';
    btn.textContent = 'Reset progress';
    btn.style.cssText = 'font:inherit;font-size:.78rem;font-weight:700;padding:6px 12px;border-radius:99px;border:1px solid currentColor;background:transparent;color:inherit;cursor:pointer;opacity:.8';
    btn.addEventListener('click', function () {
      try { localStorage.removeItem(KEY); } catch (e) {}
      location.reload();
    });
    bar.appendChild(btn);
  }

  function init() {
    try { replay(); } catch (e) {}
    try { addReset(); } catch (e) {}
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
  setTimeout(function () { try { replay(); } catch (e) {} }, 700);
  setTimeout(function () { try { replay(); } catch (e) {} }, 2200);
})();
