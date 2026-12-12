(function () {
  'use strict';
  var d = document, root = d.documentElement;
  function $(s, c) { return (c || d).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); }
  var S = {
    g: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    s: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };

  /* theme */
  var th = S.g('em-agg-theme');
  if (th) root.setAttribute('data-theme', th);
  var tbtn = $('#theme');
  function themeLabel() { tbtn.textContent = root.getAttribute('data-theme') === 'dark' ? '☀️ Light' : '🌙 Dark'; }
  themeLabel();
  tbtn.addEventListener('click', function () {
    var n = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', n); S.s('em-agg-theme', n); themeLabel();
  });

  /* tabs */
  var tabs = $$('.tab'), secs = $$('.sec'), cur = 0;
  var ids = tabs.map(function (t) { return t.getAttribute('data-t'); });
  var tabBar = $('#tabs');
  function show(i) {
    if (i < 0 || i >= ids.length) { return; }
    cur = i;
    secs.forEach(function (s) { s.classList.toggle('active', s.id === ids[i]); });
    tabs.forEach(function (t, j) { t.classList.toggle('on', j === i); t.setAttribute('aria-selected', j === i ? 'true' : 'false'); });
    var t = tabs[i];
    tabBar.scrollLeft = t.offsetLeft - (tabBar.clientWidth - t.offsetWidth) / 2;
    $('#prog').style.width = ((i + 1) / ids.length * 100) + '%';
    window.scrollTo(0, 0);
    S.s('em-agg-tab', ids[i]);
  }
  tabs.forEach(function (t, i) { t.addEventListener('click', function () { clearSearch(); show(i); }); });
  $('#prev').addEventListener('click', function () { clearSearch(); show(cur - 1); });
  $('#next').addEventListener('click', function () { clearSearch(); show(cur + 1); });
  $$('[data-go]').forEach(function (b) {
    b.addEventListener('click', function () { clearSearch(); show(ids.indexOf(b.getAttribute('data-go'))); });
  });
  d.addEventListener('keydown', function (e) {
    var t = e.target.tagName;
    if (t === 'INPUT' || t === 'TEXTAREA' || t === 'SELECT') { if (e.key === 'Escape') { clearSearch(); } return; }
    if (e.key === 'ArrowRight') { show(cur + 1); }
    else if (e.key === 'ArrowLeft') { show(cur - 1); }
  });

  /* search */
  var sx = $$('.sx'), qi = $('#q');
  sx.forEach(function (e) { e._t = e.textContent.toLowerCase(); });
  function clearSearch() {
    if (!qi.value) { return; }
    qi.value = ''; doSearch();
  }
  function doSearch() {
    var v = qi.value.trim().toLowerCase();
    if (v.length < 2) {
      root.classList.remove('searching');
      sx.forEach(function (e) { e.classList.remove('hid'); });
      secs.forEach(function (s) { s.classList.remove('nomatch'); });
      $('#count').textContent = '';
      return;
    }
    root.classList.add('searching');
    var total = 0;
    sx.forEach(function (e) {
      var m = e._t.indexOf(v) > -1;
      e.classList.toggle('hid', !m);
    });
    secs.forEach(function (s) {
      var n = $$('.sx:not(.hid)', s).filter(function (e) { return e.className.indexOf('nb') < 0 || e.className.indexOf('simple') > -1 ? true : true; }).length;
      s.classList.toggle('nomatch', n === 0);
      total += n;
    });
    $('#count').textContent = total + ' match';
  }
  qi.addEventListener('input', doSearch);

  /* mind map zoom + drag */
  $$('.mmbox').forEach(function (box) {
    var svg = $('svg', box), wrap = $('.mmwrap', box), base = parseFloat(svg.getAttribute('data-w')), z = 1;
    var pb = $('.zp', box);
    function apply() { svg.style.width = (base * z) + 'px'; pb.textContent = Math.round(z * 100) + '%'; }
    function step(dz) { z = Math.max(0.4, Math.min(3, Math.round((z + dz) * 100) / 100)); apply(); }
    $('.zm', box).addEventListener('click', function () { step(-0.25); });
    $('.zi', box).addEventListener('click', function () { step(0.25); });
    pb.addEventListener('click', function () { z = 1; apply(); });
    wrap.addEventListener('wheel', function (e) {
      if (e.ctrlKey) { e.preventDefault(); step(e.deltaY < 0 ? 0.25 : -0.25); }
    }, { passive: false });
    var drag = false, sx0 = 0, sl = 0;
    wrap.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse') { return; }
      drag = true; sx0 = e.clientX; sl = wrap.scrollLeft; wrap.classList.add('drag');
    });
    d.addEventListener('pointermove', function (e) { if (drag) { wrap.scrollLeft = sl - (e.clientX - sx0); } });
    d.addEventListener('pointerup', function () { drag = false; wrap.classList.remove('drag'); });
    apply();
  });

  /* recall mode */
  var rb = $('#recall');
  rb.addEventListener('click', function () {
    var on = !d.body.classList.contains('recall');
    d.body.classList.toggle('recall', on); rb.classList.toggle('on', on);
    $$('.rv').forEach(function (e) { e.classList.remove('rv'); });
  });
  d.addEventListener('click', function (e) {
    if (!d.body.classList.contains('recall')) { return; }
    var t = e.target;
    while (t && t !== d.body) {
      if ((t.tagName === 'LI' || (t.tagName === 'TD' && t.className.indexOf('k') < 0)) && t.closest && t.closest('.card')) {
        t.classList.add('rv'); return;
      }
      t = t.parentNode;
    }
  });

  /* memorized */
  var mems = $$('.mem input');
  function memCount() {
    var n = 0;
    mems.forEach(function (c) {
      if (c.checked) { n++; }
      var t = $('.tab[data-t="' + c.getAttribute('data-s') + '"]');
      if (t) { t.classList.toggle('done', c.checked); }
    });
    $$('.memcount').forEach(function (e) { e.textContent = n; });
  }
  mems.forEach(function (c) {
    c.checked = S.g('em-agg-m-' + c.getAttribute('data-s')) === '1';
    c.addEventListener('change', function () { S.s('em-agg-m-' + c.getAttribute('data-s'), c.checked ? '1' : '0'); memCount(); });
  });
  memCount();

  /* MCQ */
  var qs = $$('.q'), answered = 0, score = 0;
  function upd() { $('#ans').textContent = answered; $('#sc').textContent = score; }
  qs.forEach(function (q) {
    var opts = $$('.o', q);
    opts.forEach(function (o, i) {
      o.addEventListener('click', function () {
        if (q.classList.contains('done')) { return; }
        q.classList.add('done');
        var c = parseInt(q.getAttribute('data-a'), 10);
        opts[c].classList.add('ok');
        if (i === c) { score++; } else { o.classList.add('no'); }
        answered++; upd();
      });
    });
  });
  $('#showres').addEventListener('click', function () {
    var n = qs.length, pc = answered ? Math.round(score / answered * 100) : 0, msg;
    if (!answered) { msg = 'جاوب على كام سؤال الأول وبعدين اضغط Show result 😉'; }
    else if (pc >= 90) { msg = 'ممتاز جداً! 🔥 أنت جاهز تماماً.'; }
    else if (pc >= 75) { msg = 'شغل حلو! 👏 راجع الأخطاء وهتبقى ممتاز.'; }
    else if (pc >= 50) { msg = 'كويس، بس محتاج مراجعة تانية للنقط اللي غلطت فيها 💪'; }
    else { msg = 'متقلقش، ارجع للأقسام وذاكر بالـ Recall mode وحاول تاني 🌱'; }
    var r = $('#res');
    r.innerHTML = '<div class="big">Score: ' + score + ' / ' + answered + ' (' + pc + '%)</div><div>Answered ' + answered + ' of ' + n + '</div><div dir="rtl" style="margin-top:6px">' + msg + '</div>';
    r.classList.add('on');
  });
  $('#reset').addEventListener('click', function () {
    qs.forEach(function (q) {
      q.classList.remove('done');
      $$('.o', q).forEach(function (o) { o.classList.remove('ok'); o.classList.remove('no'); });
    });
    answered = 0; score = 0; upd(); $('#res').classList.remove('on');
  });
  var sel = $('#sel');
  sel.addEventListener('change', function () {
    var v = sel.value;
    $$('.qg').forEach(function (g) { g.style.display = (v === 'all' || g.getAttribute('data-s') === v) ? '' : 'none'; });
  });

  /* written */
  $$('.w').forEach(function (w) {
    $('.wb', w).addEventListener('click', function () {
      var o = w.classList.toggle('open');
      this.textContent = o ? 'Hide model answer' : 'Show model answer';
    });
  });

  /* flashcards */
  $$('.fc').forEach(function (c) { c.addEventListener('click', function () { c.classList.toggle('flip'); }); });

  /* checklist */
  var cks = $$('.ck input');
  function ckc() { var n = 0; cks.forEach(function (c) { if (c.checked) { n++; } }); $('#ckn').textContent = n; }
  cks.forEach(function (c, i) {
    c.checked = S.g('em-agg-ck-' + i) === '1';
    c.addEventListener('change', function () { S.s('em-agg-ck-' + i, c.checked ? '1' : '0'); ckc(); });
  });
  ckc();

  /* print */
  $('#print').addEventListener('click', function () { window.print(); });
  window.addEventListener('beforeprint', function () { $$('details').forEach(function (x) { x.open = true; }); });

  /* start */
  var start = ids.indexOf(S.g('em-agg-tab'));
  show(start > -1 ? start : 0);
  root.className += ' js';
})();
