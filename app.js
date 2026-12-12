/* Easy Medicine — site shell: chrome, routing, views, news, saved, search */
(function () {
  'use strict';

  var rootMeta = document.querySelector('meta[name="em-root"]');
  var ROOT = (rootMeta && rootMeta.content) || './';
  var ROOT_PATH = new URL(ROOT, location.href).pathname;
  var REL = location.pathname.slice(ROOT_PATH.length).replace(/^\/+|\/+$/g, '');
  var PARTS = REL ? REL.split('/') : [];
  var VER = (document.querySelector('meta[name="em-version"]') || {}).content || '';

  var K_OPENED = 'easymedicine.opened.v1';
  var K_SEEN = 'easymedicine.news.seen';
  var K_SAVED = 'easymedicine.saved.v1';
  var NEW_DAYS = 14;

  var ICONS = {"user": "<circle cx=\"12\" cy=\"8\" r=\"3.2\"/><path d=\"M5.5 20c0-3.3 2.9-5.6 6.5-5.6s6.5 2.3 6.5 5.6\"/>", "heart": "<path d=\"M12 20s-7-4.3-7-9a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 4.7-7 9-7 9z\"/>", "bolt": "<path d=\"M13 3 5 14h5l-1 7 8-11h-5l1-7z\"/>", "target": "<circle cx=\"12\" cy=\"12\" r=\"7.5\"/><circle cx=\"12\" cy=\"12\" r=\"3\"/>", "search": "<circle cx=\"11\" cy=\"11\" r=\"6\"/><path d=\"m16 16 4 4\"/>", "dna": "<path d=\"M7 4c0 6 10 10 10 16\"/><path d=\"M17 4c0 6-10 10-10 16\"/><path d=\"M9 7.5h6M9 16.5h6\"/>", "sprout": "<path d=\"M12 20v-6.5\"/><path d=\"M12 13.5c0-3 2-5 5-5 0 3-2 5-5 5z\"/><path d=\"M12 15.5c0-2.5-1.7-4-4-4 0 2.5 1.7 4 4 4z\"/>", "layers": "<path d=\"m12 4 8 4-8 4-8-4 8-4z\"/><path d=\"m4 12 8 4 8-4\"/><path d=\"m4 16 8 4 8-4\"/>", "eyeoff": "<path d=\"M4 4l16 16\"/><path d=\"M9.6 7a9.6 9.6 0 0 1 2.4-.3c6 0 9.5 5.3 9.5 5.3a17 17 0 0 1-3.3 3.8\"/><path d=\"M6.2 8.4A17 17 0 0 0 2.5 12S6 17.3 12 17.3c1 0 1.9-.2 2.7-.5\"/>", "bulb": "<path d=\"M9.5 17.5h5\"/><path d=\"M10.5 20.5h3\"/><path d=\"M12 3.5a6 6 0 0 0-3.4 10.9v3.1h6.8v-3.1A6 6 0 0 0 12 3.5z\"/>", "chat": "<path d=\"M4.5 5.5h15v9.5h-9l-6 4.5V5.5z\"/><path d=\"M12 7.8v4.9M9.6 10.2h4.9\"/>", "shield": "<path d=\"M12 3.5l6.8 2.9v5.5c0 4.4-2.9 7.4-6.8 8.6-3.9-1.2-6.8-4.2-6.8-8.6V6.4L12 3.5z\"/>", "drop": "<path d=\"M12 3.5s5.8 6.1 5.8 9.8a5.8 5.8 0 0 1-11.6 0C6.2 9.6 12 3.5 12 3.5z\"/>", "pulse": "<path d=\"M3 12h3.6l2.4-6 4 12L15.6 12H21\"/>", "flask": "<path d=\"M9.5 3.5h5\"/><path d=\"M10.5 3.5v5.2L6.2 17a2.4 2.4 0 0 0 2.1 3.5h7.4a2.4 2.4 0 0 0 2.1-3.5L13.5 8.7V3.5\"/><path d=\"M7.6 14.5h8.8\"/>", "hex": "<path d=\"M12 3.2l7.5 4.3v8.9L12 20.8 4.5 16.4V7.5L12 3.2z\"/><circle cx=\"12\" cy=\"12\" r=\"2.4\"/>", "folder": "<path d=\"M3.5 7.5A1.5 1.5 0 0 1 5 6h4l2 2.5h7.5A1.5 1.5 0 0 1 20 10v7.5A1.5 1.5 0 0 1 18.5 19h-13A1.5 1.5 0 0 1 4 17.5v-10z\"/>", "doc": "<path d=\"M7 3.5h6.5L18 8v12.5H7z\"/><path d=\"M13.5 3.5V8H18\"/><path d=\"M9.5 12h5M9.5 15h5\"/>", "pdf": "<path d=\"M7 3.5h6.5L18 8v12.5H7z\"/><path d=\"M13.5 3.5V8H18\"/><path d=\"M9.3 16.6c1.4-2.4 2.1-4.6 2.1-6.1 0-.8-.4-1.3-1-1.3-.7 0-1 .6-1 1.4 0 1.9 1.5 4 3.2 4.9.9.5 1.8.6 2.4.3\"/>", "image": "<rect x=\"3.8\" y=\"5\" width=\"16.4\" height=\"14\" rx=\"2.4\"/><circle cx=\"9\" cy=\"10\" r=\"1.6\"/><path d=\"m4.5 17.5 4.6-4.3 3.1 2.7 2.6-2.3 4.7 4.2\"/>", "video": "<rect x=\"3.5\" y=\"5.5\" width=\"17\" height=\"13\" rx=\"2.6\"/><path d=\"m10.4 9.4 5.2 2.9-5.2 2.9z\"/>", "audio": "<path d=\"M9.5 16.6V7.4l7-1.6v8.8\"/><circle cx=\"7.6\" cy=\"17.1\" r=\"2.1\"/><circle cx=\"14.6\" cy=\"15.2\" r=\"2.1\"/>", "cap": "<path d=\"M12 4 2.8 8.2 12 12.4l9.2-4.2L12 4z\"/><path d=\"M6 10.6v4.2c0 1.8 2.7 3.2 6 3.2s6-1.4 6-3.2v-4.2\"/>", "spark": "<path d=\"M12 3.2 13.7 9.6 20 11.3 13.7 13 12 19.4 10.3 13 4 11.3 10.3 9.6z\"/>", "sheet": "<rect x=\"4\" y=\"4.5\" width=\"16\" height=\"15\" rx=\"2.2\"/><path d=\"M4 9.6h16M4 14.4h16M9.8 9.6v9.9M14.4 9.6v9.9\"/>", "mark": "<rect x=\"6\" y=\"4\" width=\"3\" height=\"16\" rx=\"1\"/><rect x=\"6\" y=\"4\" width=\"12\" height=\"3\" rx=\"1\"/><rect x=\"6\" y=\"10.5\" width=\"9\" height=\"3\" rx=\"1\"/><rect x=\"6\" y=\"17\" width=\"12\" height=\"3\" rx=\"1\"/>"};

  var DATA = null, NEWS = [], BASE = 0;
  var app = document.getElementById('app');

  function url(p) { return ROOT + p; }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }
  function icon(name, cls) {
    var body = ICONS[name] || ICONS.folder;
    return '<svg viewBox="0 0 24 24" aria-hidden="true"' + (cls ? ' class="' + cls + '"' : '') + '>' + body + '</svg>';
  }
  function store(k, d) {
    try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; }
  }
  function keep(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function themeGet() { try { return localStorage.getItem('em-theme') === 'light' ? 'light' : 'dark'; } catch (e) { return 'dark'; } }
  function themeSet(t) { try { localStorage.setItem('em-theme', t); } catch (e) {} }
  function applyTheme(t) {
    var h = document.documentElement;
    ['data-theme', 'data-t', 'data-th'].forEach(function (a) { h.setAttribute(a, t); });
    if (t === 'dark') h.classList.add('dark'); else h.classList.remove('dark');
    var m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute('content', t === 'dark' ? '#070c0e' : '#f3f8f7');
    var b = document.getElementById('emTheme');
    if (b) b.setAttribute('aria-label', t === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
  }
  function opened() { return store(K_OPENED, {}) || {}; }
  function saved() { return store(K_SAVED, {}) || {}; }
  function markOpened(file) { var o = opened(); o[file] = Date.now(); keep(K_OPENED, o); }
  function isNew(n) {
    var t = new Date(n.at).getTime();
    if (!isFinite(t)) return false;
    return Date.now() - t <= (n.days > 0 ? n.days : NEW_DAYS) * 864e5;
  }
  function ago(ts) {
    var d = Math.floor((Date.now() - ts) / 864e5);
    if (d <= 0) return 'read today';
    if (d === 1) return 'read yesterday';
    if (d < 30) return 'read ' + d + ' days ago';
    return 'read a while ago';
  }
  function addedAgo(iso) {
    var t = new Date(iso).getTime(), diff = Date.now() - t;
    if (!isFinite(t)) return '';
    if (diff < 36e5) return 'added just now';
    if (diff < 864e5) return 'added ' + Math.round(diff / 36e5) + ' h ago';
    var d = Math.round(diff / 864e5);
    if (d === 1) return 'added yesterday';
    if (d < 30) return 'added ' + d + ' days ago';
    return 'added ' + new Date(t).toLocaleDateString();
  }
  function files(n) { return n + (n === 1 ? ' file' : ' files'); }
  function subs(n) { return n + (n === 1 ? ' subject' : ' subjects'); }
  function eachItem(fn) {
    (DATA.modules || []).forEach(function (m) {
      (m.subjects || []).forEach(function (s) {
        (s.items || []).forEach(function (it) { fn(it, s, m); });
      });
    });
  }
  function allItems() { var out = []; eachItem(function (it, s, m) { out.push({ it: it, s: s, m: m }); }); return out; }
  function findItem(file) {
    var hit = null, base = String(file || '').split('/').pop();
    eachItem(function (it, s, m) { if (it.file === file || it.file.split('/').pop() === base) hit = { it: it, s: s, m: m }; });
    return hit;
  }
  function totals() {
    var t = 0, s = 0; eachItem(function () { t++; });
    (DATA.modules || []).forEach(function (m) { s += (m.subjects || []).length; });
    return { files: t, modules: (DATA.modules || []).length, subjects: s };
  }
  function moduleCount(mod) { var n = 0; (mod.subjects || []).forEach(function (s) { n += (s.items || []).length; }); return n; }
  function moduleSeen(mod) {
    var o = opened(), n = 0;
    (mod.subjects || []).forEach(function (s) { (s.items || []).forEach(function (it) { if (o[it.file]) n++; }); });
    return n;
  }
  var EXT = { htm: 'html', pdf: 'pdf', jpg: 'image', jpeg: 'image', png: 'image', gif: 'image', webp: 'image', svg: 'image', mp4: 'video', mov: 'video', webm: 'video', mp3: 'audio', m4a: 'audio', wav: 'audio', xls: 'sheet', xlsx: 'sheet', csv: 'sheet', doc: 'doc', docx: 'doc', ppt: 'doc', pptx: 'doc', txt: 'doc', md: 'doc' };
  var TYPE = { html: { icon: 'doc', label: '' }, pdf: { icon: 'pdf', label: 'PDF' }, image: { icon: 'image', label: 'Image' }, video: { icon: 'video', label: 'Video' }, audio: { icon: 'audio', label: 'Audio' }, sheet: { icon: 'sheet', label: 'Sheet' }, doc: { icon: 'doc', label: 'Document' } };
  function typeOf(it) {
    var t = String(it.type || '').toLowerCase();
    if (!t) { var m = /\.([a-z0-9]+)(?:[?#].*)?$/i.exec(it.file || ''); t = m ? m[1].toLowerCase() : 'html'; }
    t = EXT[t] || t;
    return TYPE[t] ? t : 'doc';
  }
  function newestNews() {
    var list = NEWS.filter(function (n) { return n && n.file; });
    list.sort(function (a, b) { return new Date(b.at) - new Date(a.at); });
    return list;
  }
  function lastOpened() {
    var o = opened(), best = null, bestT = 0;
    Object.keys(o).forEach(function (f) { if (o[f] > bestT) { bestT = o[f]; best = f; } });
    if (!best) return null;
    var hit = findItem(best);
    return hit ? { hit: hit, ts: bestT } : null;
  }

  var panelEl = null;

  applyTheme(themeGet());

  function buildChrome() {
    var bar = document.createElement('header');
    bar.className = 'top';
    bar.innerHTML =
      '<a class="mark" href="' + url('') + '" aria-label="Easy Medicine home">' + icon('mark') + '</a>' +
      '<div class="wm"><a href="' + url('') + '">Easy Medicine</a><small>by Mostafa Elshazly</small></div>' +
      '<div class="sp"></div>' +
      '<button class="bell theme" id="emTheme" type="button" aria-label="Switch to light theme" title="Light / Dark">' +
        '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="7.6"/><path d="M12 4.4a7.6 7.6 0 0 0 0 15.2z" fill="currentColor" stroke="none"/></svg>' +
      '</button>' +
      '<button class="bell" id="emBell" type="button" aria-label="Recent additions" aria-expanded="false">' +
        '<svg viewBox="0 0 24 24"><path d="M6.2 9.4a5.8 5.8 0 0 1 11.6 0c0 4.6 1.9 5.9 1.9 5.9H4.3s1.9-1.3 1.9-5.9"/><path d="M10 19.4a2.1 2.1 0 0 0 4 0"/></svg>' +
        '<span class="cnt" hidden></span><span class="dot" hidden></span>' +
      '</button>';
    document.body.insertBefore(bar, document.body.firstChild);

    panelEl = document.createElement('div');
    panelEl.className = 'panel';
    panelEl.hidden = true;
    panelEl.setAttribute('role', 'dialog');
    panelEl.setAttribute('aria-label', 'Recent additions');
    document.body.appendChild(panelEl);

    var nav = document.createElement('nav');
    nav.className = 'nav';
    nav.innerHTML = [
      ['', 'Home', 'M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1z'],
      ['library/', 'Library', 'M4 5h7v14H4zM13 5h7v14h-7z'],
      ['new/', 'New', 'M12 4v10M8 10l4 4 4-4M4 18h16'],
      ['saved/', 'Saved', 'M6 4h12v16l-6-4-6 4z']
    ].map(function (x) {
      return '<a class="nv" data-nav="' + x[0] + '" href="' + url(x[0]) + '">' +
        '<svg viewBox="0 0 24 24"><path d="' + x[2] + '"/></svg><span>' + x[1] + '</span></a>';
    }).join('');
    document.body.appendChild(nav);

    var here = PARTS[0] || '';
    var isMod = !!(here && here !== 'library' && here !== 'new' && here !== 'saved');
    Array.prototype.forEach.call(nav.querySelectorAll('.nv'), function (a) {
      var key = a.getAttribute('data-nav').replace('/', '');
      if (key === here || (isMod && key === 'library')) a.classList.add('on');
    });

    document.getElementById('emTheme').addEventListener('click', function () {
      var next = themeGet() === 'dark' ? 'light' : 'dark';
      applyTheme(next); themeSet(next);
    });

    document.getElementById('emBell').addEventListener('click', function (e) {
      e.stopPropagation();
      togglePanel();
    });
    document.addEventListener('click', function () { if (panelEl && !panelEl.hidden) togglePanel(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && panelEl && !panelEl.hidden) togglePanel(false); });
  }

  function togglePanel(force) {
    if (!panelEl) return;
    var on = typeof force === 'boolean' ? force : panelEl.hidden;
    panelEl.hidden = !on;
    var b = document.getElementById('emBell');
    if (b) b.setAttribute('aria-expanded', on ? 'true' : 'false');
    if (on) { paintPanel(); markSeen(); paintBell(); }
  }
  function seenAt() { try { return +(localStorage.getItem(K_SEEN) || 0); } catch (e) { return 0; } }
  function markSeen() { try { localStorage.setItem(K_SEEN, String(Date.now())); } catch (e) {} }
  function paintPanel() {
    if (!panelEl) return;
    var list = newestNews();
    var rows = list.slice(0, 12).map(function (n) {
      return '<a class="row" href="' + url('lectures/' + n.file) + '">' +
        '<i class="dot' + (isNew(n) ? ' f' : '') + '"></i>' +
        '<span class="t">' + esc(n.title) + '</span>' +
        '<span class="m">' + esc(n.module || '') + ' · ' + addedAgo(n.at).replace('added ', '') + '</span></a>';
    }).join('');
    panelEl.innerHTML = '<h4>Just added</h4><span class="psub">Latest first · ' + list.length + ' in the library</span>' +
      (rows || '<p class="psub">Nothing added yet.</p>');
  }
  function paintBell() {
    var b = document.getElementById('emBell');
    if (!b || !NEWS.length) return;
    var fresh = NEWS.filter(isNew).length;
    var seen = seenAt(), n = 0;
    if (seen) {
      var t = Math.max(seen, BASE);
      n = NEWS.filter(function (x) { return new Date(x.at).getTime() > t; }).length;
    }
    var dot = !seen && fresh > 0;
    var cnt = b.querySelector('.cnt'), d = b.querySelector('.dot');
    cnt.textContent = n; cnt.hidden = dot || n === 0;
    d.hidden = !dot;
    b.setAttribute('aria-label', (dot || n) ? 'Recent additions, new' : 'Recent additions');
  }

  function footer() {
    return '<div class="foot"><div class="by">Easy Medicine · <b>by Mostafa Elshazly</b></div>' +
      '<div class="ar">ثبّت الموقع على شاشتك الرئيسية وارجع له وقت ما تحب</div></div>';
  }

  function itemRow(it, m, s, opts) {
    opts = opts || {};
    var o = opened(), ty = typeOf(it), info = TYPE[ty];
    var isSaved = !!saved()[it.file];
    var ext = ty !== 'html';
    var pills = (it.inside || []).map(function (x) { return '<span class="ipill">' + esc(x) + '</span>'; }).join('');
    var newBadge = opts.isNew ? '<span class="newpill">NEW</span>' : '';
    return '<a class="item' + (o[it.file] ? ' opened' : '') + '" href="' + url(it.file) + '" data-file="' + esc(it.file) + '"' +
        (ext ? ' target="_blank" rel="noopener"' : '') + ' style="--ac:' + esc(m.accent || '#5eead4') + '">' +
      '<span class="ico">' + icon(it.icon && ty === 'html' ? it.icon : info.icon) + '</span>' +
      '<span class="b">' +
        '<span class="t">' + esc(it.title) + newBadge + '</span>' +
        '<span class="tags">' +
          (it.dept && it.dept !== s.title ? '<span class="tag">' + esc(it.dept) + '</span>' : '') +
          (info.label ? '<span class="tag type">' + esc(info.label) + '</span>' : '') +
          (opts.showModule ? '<span class="tag">' + esc(m.title) + '</span>' : '') +
        '</span>' +
        (pills ? '<span class="inside">' + pills + '</span>' : '') +
        (o[it.file] ? '<span class="when">' + ago(o[it.file]) + '</span>' : '') +
      '</span>' +
      '<button class="save' + (isSaved ? ' on' : '') + '" type="button" data-save="' + esc(it.file) + '" aria-label="Save this file" aria-pressed="' + isSaved + '">' +
        '<svg viewBox="0 0 24 24"><path d="M6 4h12v16l-6-4-6 4z"/></svg></button>' +
      '</a>';
  }

  function moduleCard(mod, i) {
    var n = moduleCount(mod), sn = (mod.subjects || []).length;
    var seen = moduleSeen(mod), pct = n ? Math.round(seen / n * 100) : 0;
    return '<a class="mod" href="' + url(encodeURIComponent(mod.id) + '/') + '" style="--ac:' + esc(mod.accent || '#5eead4') + ';--w:' + pct + '%">' +
      '<span class="num">' + (i + 1 < 10 ? '0' : '') + (i + 1) + '</span>' +
      '<span class="ico">' + icon(mod.icon || 'folder') + '</span>' +
      '<span class="mb"><span class="mt">' + esc(mod.title) + '</span>' +
        '<span class="mm">' + files(n) + (sn > 1 ? ' · ' + subs(sn) : (mod.sub ? ' · ' + esc(mod.sub) : '')) + '</span></span>' +
      '<span class="cnt">' + n + '</span><i class="fill"></i></a>';
  }

  function viewHome(q) {
    var t = totals(), o = opened();
    var read = 0; eachItem(function (it) { if (o[it.file]) read++; });
    var html = '<div class="kick">Second year · Al-Azhar, New Damietta</div>' +
      '<h1>Nineteen files,<br><em>no digging.</em></h1>' +
      '<p class="sub">' + files(t.files) + ', ' + t.modules + ' modules. Tap one and it opens.</p>' +
      searchBox(q);

    if (q) { html += searchResults(q); }
    else {
      var lo = lastOpened(), nn = newestNews();
      if (lo) {
        html += '<a class="cont" href="' + url(lo.hit.it.file) + '" data-file="' + esc(lo.hit.it.file) + '">' +
          '<span><span class="k">CONTINUE</span><span class="t">' + esc(lo.hit.it.title) + '</span>' +
          '<span class="m">' + esc(lo.hit.m.title) + ' · ' + ago(lo.ts) + '</span></span>' +
          '<span class="go"><svg viewBox="0 0 24 24"><path d="m9 5 7 7-7 7"/></svg></span></a>';
      } else if (nn.length) {
        var f = findItem(nn[0].file);
        if (f) html += '<a class="cont" href="' + url(f.it.file) + '" data-file="' + esc(f.it.file) + '">' +
          '<span><span class="k">PICK UP HERE</span><span class="t">' + esc(f.it.title) + '</span>' +
          '<span class="m">' + esc(f.m.title) + ' · ' + addedAgo(nn[0].at) + '</span></span>' +
          '<span class="go"><svg viewBox="0 0 24 24"><path d="m9 5 7 7-7 7"/></svg></span></a>';
      }

      html += '<div class="lab"><b>Modules</b><span>' + read + ' of ' + t.files + ' opened</span></div><div class="mods">';
      (DATA.modules || []).forEach(function (mod, i) { html += moduleCard(mod, i); });
      html += '</div>';

      if (nn.length) {
        html += '<div class="lab"><b>Just added</b><span>latest first</span></div>';
        nn.slice(0, 4).forEach(function (n) {
          html += '<a class="row" href="' + url('lectures/' + n.file) + '" data-file="' + esc(n.file) + '">' +
            '<i class="dot' + (isNew(n) ? ' f' : '') + '"></i>' +
            '<span class="t">' + esc(n.title) + '</span>' +
            '<span class="m">' + esc(n.module || '') + ' · ' + addedAgo(n.at).replace('added ', '') + '</span></a>';
        });
      }
      html += '<div class="stats">' +
        '<div class="st"><b>' + t.files + '</b><span>files</span></div>' +
        '<div class="st"><b>' + t.modules + '</b><span>modules</span></div>' +
        '<div class="st"><b>' + t.subjects + '</b><span>subjects</span></div></div>' + footer();
    }
    app.innerHTML = html;
    wire();
    document.title = 'Easy Medicine · second-year medicine files';
  }

  function searchBox(q) {
    return '<div class="search"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/></svg>' +
      '<input id="q" type="search" autocomplete="off" placeholder="Search by topic, subject or file" value="' + esc(q || '') + '" aria-label="Search the library">' +
      '<button class="x" id="qx" type="button" aria-label="Clear search"' + (q ? '' : ' hidden') + '>×</button></div>';
  }
  function searchResults(q) {
    var term = q.toLowerCase(), hits = [];
    allItems().forEach(function (r) {
      var hay = [r.it.title, r.it.desc, r.it.dept, r.m.title, r.s.title, (r.it.inside || []).join(' ')].join(' ').toLowerCase();
      if (hay.indexOf(term) >= 0) hits.push(r);
    });
    var head = '<div class="lab"><b>' + (hits.length ? hits.length + (hits.length === 1 ? ' match' : ' matches') : 'No matches') + '</b><span>for “' + esc(q) + '”</span></div>';
    if (!hits.length) return head + '<div class="empty">Nothing matched. Try a shorter word, like “renal” or “stress”.</div>';
    return head + '<div class="items">' + hits.map(function (r) { return itemRow(r.it, r.m, r.s, { showModule: true }); }).join('') + '</div>';
  }

  function viewModule(mod) {
    var subsArr = mod.subjects || [];
    if (subsArr.length === 1) return viewSubject(mod, subsArr[0]);
    var idx = (DATA.modules || []).indexOf(mod) + 1;
    var html = '<a class="back" href="' + url('') + '"><svg viewBox="0 0 24 24"><path d="m15 5-7 7 7 7"/></svg>All modules</a>' +
      '<div class="kick">Module ' + (idx < 10 ? '0' : '') + idx + '</div>' +
      '<h1>' + esc(mod.title) + '</h1>' +
      '<p class="sub">' + subs(subsArr.length) + ' · ' + files(moduleCount(mod)) + '</p>' +
      '<div class="lab"><b>Subjects</b><span>' + moduleSeen(mod) + ' of ' + moduleCount(mod) + ' opened</span></div><div class="subs">';
    subsArr.forEach(function (s) {
      var items = s.items || [], seen = items.filter(function (it) { return opened()[it.file]; }).length;
      var pct = items.length ? Math.round(seen / items.length * 100) : 0;
      html += '<a class="mod" href="' + url(encodeURIComponent(mod.id) + '/' + encodeURIComponent(s.id) + '/') + '" style="--ac:' + esc(s.accent || mod.accent || '#5eead4') + ';--w:' + pct + '%">' +
        '<span class="ico">' + icon(s.icon || mod.icon || 'folder') + '</span>' +
        '<span class="mb"><span class="mt">' + esc(s.title) + '</span><span class="mm">' + files(items.length) + (seen ? ' · ' + seen + ' opened' : '') + '</span></span>' +
        '<span class="cnt">' + items.length + '</span><i class="fill"></i></a>';
    });
    html += '</div>' + footer();
    app.innerHTML = html;
    wire();
    document.title = mod.title + ' · Easy Medicine';
  }

  function viewSubject(mod, sub) {
    var items = sub.items || [];
    var back = (mod.subjects || []).length > 1
      ? '<a class="back" href="' + url(encodeURIComponent(mod.id) + '/') + '"><svg viewBox="0 0 24 24"><path d="m15 5-7 7 7 7"/></svg>' + esc(mod.title) + '</a>'
      : '<a class="back" href="' + url('') + '"><svg viewBox="0 0 24 24"><path d="m15 5-7 7 7 7"/></svg>All modules</a>';
    var html = back + '<div class="kick">' + esc(mod.title) + '</div>' +
      '<h1>' + esc(sub.title) + '</h1>' +
      '<p class="sub">' + files(items.length) + (sub.sub ? ' · ' + esc(sub.sub) : '') + '</p>' +
      '<div class="lab"><b>Files</b><span>' + items.filter(function (it) { return opened()[it.file]; }).length + ' of ' + items.length + ' opened</span></div>' +
      '<div class="items">' + items.map(function (it) { return itemRow(it, mod, sub); }).join('') + '</div>' + footer();
    app.innerHTML = html;
    wire();
    document.title = sub.title + ' · ' + mod.title + ' · Easy Medicine';
  }

  function viewLibrary(q) {
    var html = '<div class="kick">All files</div><h1>The whole library</h1>' +
      '<p class="sub">' + files(totals().files) + ' across ' + totals().modules + ' modules. Tap one to open it.</p>' + searchBox(q);
    if (q) html += searchResults(q);
    else {
      (DATA.modules || []).forEach(function (mod) {
        html += '<div class="lab"><b>' + esc(mod.title) + '</b><span>' + files(moduleCount(mod)) + '</span></div><div class="items">';
        (mod.subjects || []).forEach(function (s) {
          (s.items || []).forEach(function (it) { html += itemRow(it, mod, s, { showModule: (mod.subjects || []).length > 1 }); });
        });
        html += '</div>';
      });
      html += footer();
    }
    app.innerHTML = html;
    wire();
    document.title = 'Library · Easy Medicine';
  }

  function viewNew() {
    var list = newestNews();
    var html = '<div class="kick">What\'s new</div><h1>Just added</h1>' +
      '<p class="sub">Everything in the library, latest first.</p>';
    if (!list.length) html += '<div class="empty">Nothing has been added yet.</div>';
    else {
      html += '<div class="lab"><b>' + list.length + ' entries</b><span>latest first</span></div><div class="items">';
      list.forEach(function (n) {
        var f = findItem(n.file);
        if (!f) return;
        html += '<a class="item" href="' + url(f.it.file) + '" data-file="' + esc(f.it.file) + '" style="--ac:' + esc(f.m.accent || '#5eead4') + '">' +
          '<span class="ico">' + icon(f.it.icon || 'doc') + '</span>' +
          '<span class="b"><span class="t">' + esc(n.title) + (isNew(n) ? '<span class="newpill">NEW</span>' : '') + '</span>' +
          '<span class="tags"><span class="tag">' + esc(n.module || f.m.title) + '</span></span>' +
          '<span class="when">' + addedAgo(n.at) + '</span></span></a>';
      });
      html += '</div>';
    }
    html += footer();
    app.innerHTML = html;
    wire();
    document.title = 'What\'s new · Easy Medicine';
  }

  function viewSaved() {
    var sv = saved(), hits = [];
    allItems().forEach(function (r) { if (sv[r.it.file]) hits.push(r); });
    var html = '<div class="kick">Saved</div><h1>Your saved files</h1>' +
      '<p class="sub">Kept on this device only.</p>';
    if (!hits.length) html += '<div class="empty">Nothing saved yet. Tap the bookmark on any file to keep it here.</div>';
    else html += '<div class="lab"><b>' + files(hits.length) + '</b><span>on this device</span></div><div class="items">' +
      hits.map(function (r) { return itemRow(r.it, r.m, r.s, { showModule: true }); }).join('') + '</div>';
    html += footer();
    app.innerHTML = html;
    wire();
    document.title = 'Saved · Easy Medicine';
  }

  function viewMissing() {
    app.innerHTML = '<div class="kick">Not found</div><h1>That page isn\'t here</h1>' +
      '<p class="sub">The link may be old. Everything in the library is one tap away.</p>' +
      '<p style="margin-top:16px"><a class="back" href="' + url('') + '"><svg viewBox="0 0 24 24"><path d="m15 5-7 7 7 7"/></svg>Go home</a></p>' + footer();
    wire();
    document.title = 'Not found · Easy Medicine';
  }

  function wire() {
    app.addEventListener('click', function (e) {
      var saveBtn = e.target.closest ? e.target.closest('[data-save]') : null;
      if (saveBtn) {
        e.preventDefault(); e.stopPropagation();
        var f = saveBtn.getAttribute('data-save'), sv = saved();
        if (sv[f]) delete sv[f]; else sv[f] = Date.now();
        keep(K_SAVED, sv);
        saveBtn.classList.toggle('on', !!sv[f]);
        saveBtn.setAttribute('aria-pressed', sv[f] ? 'true' : 'false');
        return;
      }
      var a = e.target.closest ? e.target.closest('[data-file]') : null;
      if (a) markOpened(a.getAttribute('data-file'));
    });

    var q = document.getElementById('q');
    if (q) {
      var t = null;
      q.addEventListener('input', function () {
        clearTimeout(t);
        t = setTimeout(function () { route(q.value.trim()); }, 160);
      });
      var x = document.getElementById('qx');
      if (x) x.addEventListener('click', function () { q.value = ''; route(''); });
    }
  }

  function route(q) {
    if (!DATA) return;
    var p = PARTS;
    if (!p.length) return viewHome(q || '');
    if (p[0] === 'library') return viewLibrary(q || '');
    if (p[0] === 'new') return viewNew();
    if (p[0] === 'saved') return viewSaved();
    var mod = null, sub = null;
    (DATA.modules || []).forEach(function (m) { if (m.id === p[0]) mod = m; });
    if (!mod) return viewMissing();
    if (p[1]) (mod.subjects || []).forEach(function (s) { if (s.id === p[1]) sub = s; });
    if (sub) return viewSubject(mod, sub);
    return viewModule(mod);
  }

  function boot() {
    buildChrome();
    runIntro();
    Promise.all([
      fetch(url('files.json'), { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }),
      fetch(url('news.json') + '?t=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; })
    ]).then(function (res) {
      DATA = res[0];
      BASE = (res[1] && res[1].base) ? new Date(res[1].base).getTime() : 0;
      NEWS = (res[1] && res[1].items) || [];
      NEWS.sort(function (a, b) { return new Date(b.at) - new Date(a.at); });
      paintBell();
      route('');
    }).catch(function () {
      app.innerHTML = '<div class="err">Could not load the file list. Refresh the page to try again.</div>';
    });

    var busy = false, KEY = 'easymedicine.tried';
    function check() {
      if (busy || !VER) return;
      busy = true;
      fetch(url('version.json') + '?t=' + Date.now(), { cache: 'no-store' })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (d) {
          busy = false;
          if (!d || !d.v || d.v === VER) return;
          var tried = null;
          try { tried = sessionStorage.getItem(KEY); } catch (e) {}
          if (tried === d.v) return;
          try { sessionStorage.setItem(KEY, d.v); } catch (e) {}
          location.replace(location.pathname + '?v=' + encodeURIComponent(d.v));
        }).catch(function () { busy = false; });
    }
    check();
    window.addEventListener('pageshow', function (e) { if (e.persisted) check(); });
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') check(); });
  }


  /* ---------- opening: one ECG beat that hands off to the header ---------- */
  var K_INTRO = 'em-intro';
  function introDone() { try { return sessionStorage.getItem(K_INTRO) === '1'; } catch (e) { return true; } }
  function introMark() { try { sessionStorage.setItem(K_INTRO, '1'); } catch (e) {} }

  function runIntro() {
    if (introDone()) return;
    var reduce = false;
    try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
    introMark();
    if (reduce) return;

    var root = document.documentElement;
    var head = document.querySelector('header.top');
    root.classList.add('em-introing');
    root.classList.add('em-intro-content');

    var cs = getComputedStyle(root);
    var dark = (root.getAttribute('data-theme') || 'dark') === 'dark';
    var bg = (cs.getPropertyValue('--bg') || (dark ? '#070c0e' : '#f3f8f7')).trim() || '#070c0e';
    var trace = dark ? '#a3e635' : '#4d7c0f';
    var glow = dark ? 'rgba(163,230,53,.45)' : 'rgba(15,118,110,.30)';

    var box = document.createElement('div');
    box.id = 'emIntro';
    box.setAttribute('aria-hidden', 'true');
    box.style.cssText = 'position:fixed;inset:0;z-index:60;pointer-events:none;overflow:hidden';

    var veil = document.createElement('div');
    veil.style.cssText = 'position:absolute;inset:0;background:' + bg;
    box.appendChild(veil);

    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 390 844');
    svg.setAttribute('preserveAspectRatio', 'none');
    svg.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;will-change:transform,opacity';
    var path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', 'M0 430 L74 430 C82 430 86 424 92 424 C98 424 102 430 110 430 L138 430 L146 430 L152 392 L160 486 L168 414 L176 430 L250 430 C258 430 262 421 270 421 C278 421 282 430 290 430 L390 430');
    path.setAttribute('fill', 'none');
    path.setAttribute('stroke', trace);
    path.setAttribute('stroke-width', '2');
    path.setAttribute('stroke-linecap', 'round');
    path.setAttribute('stroke-linejoin', 'round');
    path.style.filter = 'drop-shadow(0 0 6px ' + glow + ')';
    svg.appendChild(path);
    box.appendChild(svg);

    var dot = document.createElement('div');
    dot.style.cssText = 'position:absolute;width:7px;height:7px;margin:-3.5px 0 0 -3.5px;border-radius:99px;background:' + trace + ';box-shadow:0 0 14px 4px ' + glow + ';opacity:0';
    box.appendChild(dot);

    /* the hairline the pulse settles into, at the header's bottom edge */
    var rule = document.createElement('div');
    rule.style.cssText = 'position:absolute;left:0;right:0;height:1.5px;background:' + trace + ';opacity:0;'
      + 'box-shadow:0 0 10px ' + glow;
    box.appendChild(rule);

    document.body.appendChild(box);

    var vw = window.innerWidth || 390;
    var vh = window.innerHeight || 844;
    var baseY = vh * (430 / 844);
    var headBottom = head ? head.getBoundingClientRect().bottom : 57;
    var targetY = Math.round(headBottom) - 1;
    var dy = targetY - baseY;
    rule.style.top = targetY + 'px';
    svg.style.transformOrigin = '50% ' + baseY.toFixed(1) + 'px';

    var LEN = 0;
    try { LEN = path.getTotalLength(); } catch (e) { LEN = 900; }
    path.style.strokeDasharray = LEN;

    function clamp(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
    function easeOut(x) { return 1 - Math.pow(1 - x, 3); }
    function easeInOut(x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
    function seg(t, a, b) { return clamp((t - a) / (b - a)); }

    function frame(t) {
      /* 1. the beat draws across the middle of the screen */
      var d = easeInOut(seg(t, 0.10, 1.05));
      path.style.strokeDashoffset = (LEN * (1 - d)).toFixed(2);
      if (d > 0 && d < 1) {
        var pt = path.getPointAtLength(LEN * d);
        dot.style.left = (pt.x / 390 * vw).toFixed(1) + 'px';
        dot.style.top = (pt.y / 844 * vh).toFixed(1) + 'px';
        dot.style.opacity = (0.9 * Math.min(1, (1 - d) * 6)).toFixed(3);
      } else { dot.style.opacity = 0; }

      /* 2. it lifts and flattens into the header's line */
      var c = easeInOut(seg(t, 1.22, 1.58));
      svg.style.transform = 'translateY(' + (dy * c).toFixed(2) + 'px) scaleY(' + (1 - 0.86 * c).toFixed(4) + ')';
      svg.style.opacity = (1 - easeInOut(seg(t, 1.66, 1.92))).toFixed(3);

      /* 3. the veil clears as the header lands */
      veil.style.opacity = (1 - easeInOut(seg(t, 1.28, 1.56))).toFixed(3);

      /* 4. the hairline it became takes over, then dissolves */
      var rin = easeOut(seg(t, 1.60, 1.76));
      var rout = easeInOut(seg(t, 1.92, 2.12));
      rule.style.opacity = (0.9 * rin * (1 - rout)).toFixed(3);
    }

    /* the page underneath: header first, then the content rises into place */
    var appEl = document.getElementById('app');
    var contentReleased = false;
    function releaseContent() {
      if (contentReleased) return;
      contentReleased = true;
      root.classList.remove('em-intro-content');
    }
    setTimeout(function () { root.classList.remove('em-introing'); }, 1320);
    setTimeout(function () {
      releaseContent();
      /* if the file list has not painted yet, settle it when it arrives */
      if (appEl && !appEl.children.length && window.MutationObserver) {
        root.classList.add('em-intro-content');
        contentReleased = false;
        var mo = new MutationObserver(function () {
          if (!appEl.children.length) return;
          mo.disconnect();
          requestAnimationFrame(function () { requestAnimationFrame(releaseContent); });
        });
        mo.observe(appEl, { childList: true });
        setTimeout(function () { mo.disconnect(); releaseContent(); }, 1400);
      }
    }, 1440);

    var t0 = 0, END = 2.15;
    function tick(now) {
      if (!t0) t0 = now;
      var t = (now - t0) / 1000;
      if (t >= END) { frame(END); if (box.parentNode) box.parentNode.removeChild(box); return; }
      frame(t);
      requestAnimationFrame(tick);
    }
    frame(0);
    requestAnimationFrame(tick);
    /* last resort: if rAF is throttled away, still take it out of the page */
    setTimeout(function () {
      root.classList.remove('em-introing');
      root.classList.remove('em-intro-content');
      if (box.parentNode) box.parentNode.removeChild(box);
    }, 2400);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
