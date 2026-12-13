/* Ask ChatGPT floating button: shared by the lecture pages. */
(function () {
  if (window.__askai) return;
  window.__askai = 1;

  var MARK = '<svg class="oai" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M22.2819 9.8211a5.9847 5.9847 0 0 0-.5157-4.9108 6.0462 6.0462 0 0 0-6.5098-2.9A6.0651 6.0651 0 0 0 4.9807 4.1818a5.9847 5.9847 0 0 0-3.9977 2.9 6.0462 6.0462 0 0 0 .7427 7.0966 5.98 5.98 0 0 0 .511 4.9107 6.051 6.051 0 0 0 6.5146 2.9001A5.9847 5.9847 0 0 0 13.2599 24a6.0557 6.0557 0 0 0 5.7718-4.2058 5.9894 5.9894 0 0 0 3.9977-2.9001 6.0557 6.0557 0 0 0-.7475-7.0729zm-9.022 12.6081a4.4755 4.4755 0 0 1-2.8764-1.0408l.1419-.0804 4.7783-2.7582a.7948.7948 0 0 0 .3927-.6813v-6.7369l2.02 1.1686a.071.071 0 0 1 .038.052v5.5826a4.504 4.504 0 0 1-4.4945 4.4944zm-9.6607-4.1254a4.4708 4.4708 0 0 1-.5346-3.0137l.142.0852 4.783 2.7582a.7712.7712 0 0 0 .7806 0l5.8428-3.3685v2.3324a.0804.0804 0 0 1-.0332.0615L9.74 19.9502a4.4992 4.4992 0 0 1-6.1408-1.6464zM2.3408 7.8956a4.485 4.485 0 0 1 2.3655-1.9728V11.6a.7664.7664 0 0 0 .3879.6765l5.8144 3.3543-2.0201 1.1685a.0757.0757 0 0 1-.071 0l-4.8303-2.7865A4.504 4.504 0 0 1 2.3408 7.872zm16.5963 3.8558L13.1038 8.364 15.1192 7.2a.0757.0757 0 0 1 .071 0l4.8303 2.7913a4.4944 4.4944 0 0 1-.6765 8.1042v-5.6772a.79.79 0 0 0-.407-.667zm2.0107-3.0231l-.142-.0852-4.7735-2.7818a.7759.7759 0 0 0-.7854 0L9.409 9.2297V6.8974a.0662.0662 0 0 1 .0284-.0615l4.8303-2.7866a4.4992 4.4992 0 0 1 6.6802 4.66zM8.3065 12.863l-2.02-1.1638a.0804.0804 0 0 1-.038-.0567V6.0742a4.4992 4.4992 0 0 1 7.3757-3.4537l-.142.0805L8.704 5.459a.7948.7948 0 0 0-.3927.6813zm1.0976-2.3654l2.602-1.4998 2.6069 1.4998v2.9994l-2.5974 1.4997-2.6067-1.4997Z"/></svg>';
  var COPY = '<svg class="cp" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2.5"/><path d="M15 5.5A2.5 2.5 0 0 0 12.5 3H6.5A2.5 2.5 0 0 0 4 5.5v6A2.5 2.5 0 0 0 6.5 14"/></svg>';

  var CSS = '.askai{position:fixed;right:12px;bottom:70px;z-index:60;display:inline-flex;align-items:stretch;'
    + 'border-radius:99px;background:#12453d;color:#fffdf6;overflow:hidden;'
    + 'box-shadow:0 8px 20px rgba(10,42,38,.30),0 2px 0 rgba(255,255,255,.08) inset;'
    + 'border:1px solid rgba(248,192,32,.45);font:700 12px/1 "Segoe UI",system-ui,sans-serif;'
    + 'transition:width .22s ease,background .15s ease;max-width:calc(100vw - 24px)}'
    + '.askai a,.askai button{display:inline-flex;align-items:center;gap:8px;background:none;border:0;color:inherit;'
    + 'font:inherit;letter-spacing:.01em;cursor:pointer;padding:0 11px;text-decoration:none;'
    + '-webkit-tap-highlight-color:transparent;min-height:40px}'
    + '.askai a:hover,.askai button:hover{background:rgba(255,255,255,.08)}'
    + '.askai button{border-left:1px solid rgba(255,255,255,.18);min-width:38px;justify-content:center;padding:0 10px}'
    + '.askai .oai{width:17px;height:17px;flex:0 0 auto;color:#fff;display:block}'
    + '.askai b{font-weight:800}'
    + '.askai .cp{width:16px;height:16px;display:block;color:#f8c020}'
    + '.askai button.done{background:rgba(248,192,32,.22)}'
    + '.askai .lbl,.askai #askaiCopy{display:none}'
    + '.askai:not(.open) a{padding:0 10px}'
    + '.askai.open .lbl{display:inline}'
    + '.askai.open #askaiCopy{display:inline-flex}'
    + '.askai .cpmsg{display:none;align-items:center;padding:0 12px;min-height:40px;color:#f8c020;font-weight:800}'
    + '.askai.copied .cpmsg{display:inline-flex}'
    + '.askai.copied .lbl,.askai.copied #askaiCopy{display:none}'
    + '@media print{.askai{display:none}}'
    /* the in-page answer sheet. Dormant unless the page carries
       <meta name="em-assist-endpoint">, so today the button still opens ChatGPT. */
    + '.eask{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:flex-end;justify-content:center;'
    + 'background:rgba(4,10,12,.62);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px)}'
    + '.eask[hidden]{display:none}'
    + '.esheet{width:100%;max-width:560px;max-height:82vh;display:flex;flex-direction:column;background:#0d1618;color:#e8f1ef;'
    + 'border:1px solid #1f2c2e;border-bottom:0;border-radius:20px 20px 0 0;box-shadow:0 -12px 40px rgba(0,0,0,.45);'
    + 'font:400 15px/1.6 Inter,system-ui,-apple-system,sans-serif;overflow:hidden}'
    + '.ehead{display:flex;align-items:flex-start;gap:10px;padding:14px 16px 10px;border-bottom:1px solid #1f2c2e}'
    + '.ehead .k{font:700 9.5px/1 Inter,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#5eead4}'
    + '.ehead .t{margin-top:6px;font:600 13px/1.35 Inter,sans-serif;color:#93a9a5}'
    + '.ex{margin-left:auto;flex:0 0 auto;width:30px;height:30px;border-radius:99px;border:1px solid #2a3a3c;background:#111e20;'
    + 'color:#93a9a5;font-size:15px;line-height:1;display:grid;place-items:center;cursor:pointer}'
    + '.ebody{flex:1;overflow:auto;padding:16px;-webkit-overflow-scrolling:touch}'
    + '.ebody p{margin:0 0 12px;color:#e8f1ef}'
    + '.ebody p:last-child{margin-bottom:0}'
    + '.ewait{display:flex;align-items:center;gap:9px;color:#93a9a5;font-size:14px}'
    + '.edots{display:inline-flex;gap:4px}'
    + '.edots i{width:5px;height:5px;border-radius:99px;background:#5eead4;animation:eb 1.1s infinite ease-in-out}'
    + '.edots i:nth-child(2){animation-delay:.15s}.edots i:nth-child(3){animation-delay:.3s}'
    + '@keyframes eb{0%,80%,100%{opacity:.25;transform:translateY(0)}40%{opacity:1;transform:translateY(-2px)}}'
    + '.ebad{color:#f87171;font-size:14px}'
    + '.efoot{display:flex;gap:9px;padding:12px 16px calc(14px + env(safe-area-inset-bottom));border-top:1px solid #1f2c2e}'
    + '.ebtn{flex:1;padding:13px;border-radius:13px;border:0;font:700 13px/1 Inter,sans-serif;cursor:pointer}'
    + '.ebtn.chat{background:#12453d;color:#fffdf6;border:1px solid rgba(248,192,32,.45)}'
    + '.ebtn.close{flex:0 0 96px;background:#111e20;color:#93a9a5;border:1px solid #2a3a3c}'
    + '@media (prefers-reduced-motion:reduce){.edots i{animation:none}}';

  var st = document.createElement('style');
  st.id = 'askai-style';
  st.appendChild(document.createTextNode(CSS));
  document.head.appendChild(st);

  var box = document.createElement('div');
  box.className = 'askai';
  box.id = 'askai';
  box.innerHTML = '<a id="askaiGo" href="https://chatgpt.com/" target="_blank" rel="noopener">' + MARK
    + '<span class="lbl">Ask <b>ChatGPT</b></span></a>'
    + '<button id="askaiCopy" type="button" title="Copy the question" aria-label="Copy the question">' + COPY + '</button>'
    + '<span class="cpmsg" role="status">Copied - paste it in ChatGPT</span>';
  document.body.appendChild(box);

  var go = document.getElementById('askaiGo'), cp = document.getElementById('askaiCopy');
  var CP_ICON = COPY;
  var TICK = '<svg class="cp" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 12.8 9.4 17.6 19.5 6.8"/></svg>';
  var QUESTION = 'Walk me through it in Arabic as simply as you can, as if I am seeing it for the first time. One small step at a time, short sentences, one clinical example, and end with a short funny hook so it sticks.';

  function esc(t) {
    return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }
  function clean(t) { return String(t || '').replace(/\s+/g, ' ').replace(/([.?!])(?=[A-Z])/g, '$1 ').trim(); }
  function trim(t, max) {
    t = clean(t);
    if (t.length <= max) return t;
    var cut = t.slice(0, max);
    var stop = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('? '), cut.lastIndexOf('! '));
    if (stop > max * 0.55) return cut.slice(0, stop + 1);
    var sp = cut.lastIndexOf(' ');
    return (sp > 0 ? cut.slice(0, sp) : cut) + '...';
  }
  /* ---- pick whatever is under the middle of the screen, on any page ---- */
  function isJunk(el) {
    if (!el || el.nodeType !== 1) return true;
    if (/^(HEADER|NAV|FOOTER|SCRIPT|STYLE|BUTTON|SVG|ASIDE)$/.test(el.tagName)) return true;
    var cls = ' ' + (el.className && el.className.baseVal !== undefined ? el.className.baseVal : (el.className || '')) + ' ';
    return / hero | masthead | askai | fnav | mbar | chips | toolbar | tabs | menu | nav | hud | prog | dots | on /.test(cls);
  }
  function textOf(el) {
    var c = el.cloneNode(true);
    var junk = c.querySelectorAll('.askai,.toolbar,.chips,.badge,nav,script,style,svg,.mbar,.cpmsg,.fnav,.me,.yn-chip,.yn-toast,canvas');
    for (var i = 0; i < junk.length; i++) if (junk[i].parentNode) junk[i].parentNode.removeChild(junk[i]);
    return clean(c.innerText || c.textContent || '');
  }
  var TIGHT = '.wq,.card,.q,.qb,.box,details,blockquote,li,.grid>*';
  var COARSE = 'section,article,.panel,.flow>*';
  var CARDISH = TIGHT + ',' + COARSE;
  function okBlock(el, minLen) {
    if (!el || el.nodeType !== 1 || el === document.body || el === document.documentElement) return false;
    if (isJunk(el)) return false;
    var r = el.getBoundingClientRect();
    if (r.height < 24 || r.width < 40) return false;
    var t = textOf(el);
    if (t.length < (minLen || 60)) return false;
    if (t.length > 6000) return false;
    if (t.length < 220 && !/[.?!]/.test(t)) return false;
    return true;
  }
  function blockUnderMiddle() {
    var vh = window.innerHeight || 800, vw = window.innerWidth || 390, mid = vh / 2;
    var pts = [[vw * 0.5, mid], [vw * 0.35, mid], [vw * 0.65, mid],
               [vw * 0.5, mid + Math.min(140, vh * 0.16)], [vw * 0.5, mid - Math.min(140, vh * 0.16)]];
    var coarse = null;
    for (var p = 0; p < pts.length; p++) {
      var el = null;
      try { el = document.elementFromPoint(pts[p][0], pts[p][1]); } catch (e) { el = null; }
      while (el && el !== document.body && el !== document.documentElement) {
        if (el.matches && el.matches(TIGHT) && okBlock(el, 50)) return el;
        if (!coarse && el.matches && el.matches(COARSE) && okBlock(el, 100)) coarse = el;
        el = el.parentElement;
      }
    }
    return coarse;
  }
  function nearestBlock() {
    var vh = window.innerHeight || 800, mid = vh / 2, best = null, bestD = 1e9, above = null, aboveD = 1e9, below = null, belowD = 1e9;
    var cs = document.querySelectorAll(CARDISH);
    for (var i = 0; i < cs.length; i++) {
      var el = cs[i];
      if (!okBlock(el, 60)) continue;
      var r = el.getBoundingClientRect();
      if (r.bottom > 0 && r.top < vh) {
        var d = Math.abs((r.top + r.bottom) / 2 - mid);
        if (d < bestD) { bestD = d; best = el; }
      } else if (r.bottom <= 0 && -r.bottom < aboveD) { aboveD = -r.bottom; above = el; }
      else if (r.top >= vh && r.top - vh < belowD) { belowD = r.top - vh; below = el; }
    }
    return best || above || below;
  }
  function headingFor(el) {
    var h = el.querySelector ? el.querySelector('h1,h2,h3,h4') : null;
    if (h) return clean(h.textContent);
    var n = el;
    while (n && n !== document.body) {
      var prev = n.previousElementSibling;
      while (prev) {
        if (/^H[1-4]$/.test(prev.tagName)) return clean(prev.textContent);
        prev = prev.previousElementSibling;
      }
      n = n.parentElement;
    }
    return '';
  }
  function looseUnderMiddle() {
    var vh = window.innerHeight || 800, vw = window.innerWidth || 390, mid = vh / 2;
    var pts = [[vw * 0.5, mid], [vw * 0.35, mid], [vw * 0.65, mid]];
    for (var p = 0; p < pts.length; p++) {
      var el = null;
      try { el = document.elementFromPoint(pts[p][0], pts[p][1]); } catch (e) { el = null; }
      var last = null;
      while (el && el !== document.body && el !== document.documentElement) {
        if (!isJunk(el)) {
          var r = el.getBoundingClientRect();
          var t = textOf(el);
          if (r.height >= 20 && t.length >= 40 && t.length <= 6000) last = el;
          else if (last) break;
        }
        el = el.parentElement;
      }
      if (last) return last;
    }
    return null;
  }
  function passage() {
    /* only text that is already on the page: never the reader's own selection,
       highlights, drawings, notes or anything else kept on the device */
    var el = blockUnderMiddle() || nearestBlock() || looseUnderMiddle();
    if (el) {
      var t = textOf(el);
      if (t.length > 40) return { text: t, card: true, el: el };
    }
    var main = document.querySelector('main') || document.querySelector('article') || document.body;
    return { text: textOf(main), el: null };
  }
  function question(full) {
    var h1 = document.querySelector('h1');
    var lecture = h1 ? clean(h1.textContent) : clean(document.title.split('\u00b7')[0]);
    var p = passage();
    var sec = p.el ? headingFor(p.el) : '';
    if (sec && sec === lecture) sec = '';
    function build(body) {
      var out = 'I am in my second year of medicine at Al-Azhar, New Damietta, reading on Easy Medicine, the study site I keep my lectures on.\n';
      out += 'The lecture is "' + lecture + '"' + (sec ? ', section ' + sec : '') + '.\n\n';
      if (body) {
        out += (p.fromSelection ? 'The part I have selected reads:\n' : 'The card in front of me, answer included, reads:\n');
        out += '"' + body + '"\n\n';
      }
      out += 'What I need: ' + QUESTION;
      return out;
    }
    if (full) return build(p.text ? trim(p.text, 3000) : '');
    var caps = [950, 700, 500, 320, 0], out = '';
    for (var i = 0; i < caps.length; i++) {
      out = build(p.text && caps[i] ? trim(p.text, caps[i]) : '');
      if (encodeURIComponent(out).length <= 1900) return out;
    }
    return out;
  }
  window.__askaiPick = { passage: passage, question: question, underMiddle: blockUnderMiddle, nearest: nearestBlock };
  function sync() { go.href = 'https://chatgpt.com/?q=' + encodeURIComponent(question()); }
  ['pointerdown', 'mouseenter', 'focus'].forEach(function (ev) { go.addEventListener(ev, sync); });
  sync();

  var fold;
  function open(ms) {
    box.classList.add('open');
    clearTimeout(fold);
    if (ms) fold = setTimeout(function () { box.classList.remove('open'); }, ms);
  }
  function shut() { clearTimeout(fold); box.classList.remove('open'); }
  open(3000);
  box.addEventListener('mouseenter', function () { open(0); });
  box.addEventListener('mouseleave', function () { shut(); });
  box.addEventListener('focusin', function () { open(0); });
  box.addEventListener('focusout', function () { shut(); });

  var msgTimer;
  function showCopied() {
    box.classList.add('copied');
    clearTimeout(msgTimer);
    clearTimeout(fold);
    msgTimer = setTimeout(function () { box.classList.remove('copied'); }, 4000);
  }
  function done() {
    cp.classList.add('done'); cp.innerHTML = TICK;
    showCopied();
    setTimeout(function () { cp.classList.remove('done'); cp.innerHTML = CP_ICON; }, 1600);
  }
  function writeClip(text) {
    function legacy() {
      var ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', '');
      ta.style.position = 'fixed'; ta.style.top = '-1000px';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); } catch (err) {}
      document.body.removeChild(ta); done();
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, legacy);
    else legacy();
  }
  /* one tap opens ChatGPT with the question already in it; the clipboard is
     only touched when the browser blocks the popup */
  function openChat() {
    var q = question(true);
    var url = 'https://chatgpt.com/?q=' + encodeURIComponent(q);
    var win = null;
    try { win = window.open(url, '_blank'); } catch (err) { win = null; }
    if (win) { try { win.opener = null; } catch (e) {} return true; }
    writeClip(q);
    showCopied();
    try { location.href = url; } catch (e) {}
    return false;
  }
  /* ---- in-page assistant (dormant until the page sets an endpoint) -------------
     A lecture page turns this on with one tag in its head:
       <meta name="em-assist-endpoint" content="https://.../">
     With no tag, or if the endpoint fails, the button keeps doing what it does
     today: open ChatGPT with the question already written. The answer box must
     never be the only way out. */
  var ASSIST = (function () {
    var m = document.querySelector('meta[name="em-assist-endpoint"]');
    return m && m.content ? String(m.content).replace(/\s+$/, '') : '';
  }());

  var sheet = null;
  function closeSheet() {
    if (!sheet) return;
    if (sheet.parentNode) sheet.parentNode.removeChild(sheet);
    sheet = null;
    document.documentElement.style.overflow = '';
  }

  function paragraphs(text) {
    var out = document.createElement('div');
    String(text || '').split(/\n{2,}/).forEach(function (para) {
      var t = para.trim();
      if (!t) return;
      var p = document.createElement('p');
      p.textContent = t;
      out.appendChild(p);
    });
    return out;
  }

  function sheetOpen() {
    var p = passage();
    var h1 = document.querySelector('h1');
    var lecture = h1 ? clean(h1.textContent) : clean(document.title.split('\u00b7')[0]);
    var sec = p.el ? headingFor(p.el) : '';
    if (sec === lecture) sec = '';

    sheet = document.createElement('div');
    sheet.className = 'eask';
    sheet.setAttribute('role', 'dialog');
    sheet.setAttribute('aria-label', 'Ask about this lecture');
    sheet.innerHTML = '<div class="esheet">'
      + '<div class="ehead"><div><div class="k">Ask about this page</div>'
      + '<div class="t">' + (lecture ? esc(lecture) : 'This lecture') + (sec ? ' \u00b7 ' + esc(sec) : '') + '</div></div>'
      + '<button class="ex" type="button" aria-label="Close">&#10005;</button></div>'
      + '<div class="ebody"><div class="ewait"><span class="edots"><i></i><i></i><i></i></span>Reading the card you are on...</div></div>'
      + '<div class="efoot"><button class="ebtn chat" type="button">Ask in ChatGPT instead</button>'
      + '<button class="ebtn close" type="button">Close</button></div></div>';
    document.body.appendChild(sheet);
    document.documentElement.style.overflow = 'hidden';

    var body = sheet.querySelector('.ebody');
    var chatBtn = sheet.querySelector('.ebtn.chat');
    sheet.querySelector('.ex').addEventListener('click', closeSheet);
    sheet.querySelector('.ebtn.close').addEventListener('click', closeSheet);
    sheet.addEventListener('click', function (e) { if (e.target === sheet) closeSheet(); });
    chatBtn.addEventListener('click', function () { closeSheet(); openChat(); });

    function fail(reason) {
      body.innerHTML = '';
      var d = document.createElement('div');
      d.className = 'ebad';
      d.textContent = reason || 'The assistant did not answer.';
      body.appendChild(d);
      var hint = document.createElement('p');
      hint.style.marginTop = '10px';
      hint.style.color = '#93a9a5';
      hint.textContent = 'Use the ChatGPT button below and the question is already written for you.';
      body.appendChild(hint);
      chatBtn.textContent = 'Ask in ChatGPT';
    }

    var ctrl = ('AbortController' in window) ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 45000);

    fetch(ASSIST, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        prompt: question(true),
        lecture: lecture,
        section: sec,
        passage: p.text ? trim(p.text, 3000) : ''
      }),
      signal: ctrl ? ctrl.signal : undefined
    }).then(function (r) {
      clearTimeout(timer);
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    }).then(function (d) {
      var answer = d && (d.answer || d.text || d.reply);
      if (!answer) throw new Error('empty answer');
      body.innerHTML = '';
      body.appendChild(paragraphs(answer));
    }).catch(function (err) {
      clearTimeout(timer);
      var slow = err && err.name === 'AbortError';
      fail(slow ? 'That took too long, so I stopped waiting.' : 'I could not reach the assistant just now.');
    });
  }

  function askIt(e) {
    if (e) e.preventDefault();
    if (!ASSIST) { openChat(); return; }
    if (sheet) return;
    sheetOpen();
  }

  go.addEventListener('click', askIt);
  go.addEventListener('contextmenu', function (e) { if (!box.classList.contains('open')) e.preventDefault(); });
  cp.addEventListener('click', function (e) { e.preventDefault(); writeClip(question(true)); });
})();
/* Note tools shared by the lecture pages: highlight, pen, per-section notes.
   Everything is kept on the device (localStorage), one record per page. */
(function () {
  if (window.__ynotes) return;
  window.__ynotes = 1;

  var KEY = 'easymedicine.notes.v1';
  var PID = (location.pathname || '/').replace(/\/+$/, '') || '/';
  var DB = {};
  try { DB = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { DB = {}; }
  if (typeof DB !== 'object' || !DB) DB = {};

  function P() {
    var p = DB[PID];
    if (!p || typeof p !== 'object') { p = {}; DB[PID] = p; }
    p.hl = p.hl || []; p.pen = p.pen || []; p.notes = p.notes || {};
    return p;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(DB)); } catch (e) {} }

  var GREEN = '#0f3b36', GOLD = '#f8c020', CREAM = '#fffdf6';

  /* ---------- styles ---------- */
  var CSS = ''
    /* tablet spacing: breathing room in the header, room at the bottom for the Ask button */
    + '.tools{padding-right:14px;gap:9px}'
    + 'main{padding-bottom:104px}'
    + '@media (max-width:880px){.tools{gap:7px;padding:8px 12px 5px}.cl-lock .mk-word{display:none}}'
    + '@media (max-width:880px){#q{padding:8px 10px}}'
    /* highlight */
    + 'mark.yn-hl{background:linear-gradient(transparent 8%,rgba(248,192,32,.62) 8%);color:inherit;'
    + 'border-radius:3px;padding:0 1px;cursor:pointer;box-decoration-break:clone;-webkit-box-decoration-break:clone}'
    + '.yn-chip{position:absolute;z-index:59;background:' + GREEN + ';color:' + CREAM + ';border:1px solid ' + GOLD + ';'
    + 'border-radius:99px;padding:7px 12px;font:700 12px/1 "Segoe UI",system-ui,sans-serif;'
    + 'box-shadow:0 6px 16px rgba(10,42,38,.3);cursor:pointer;-webkit-tap-highlight-color:transparent}'
    + '.yn-toast{position:fixed;left:50%;transform:translateX(-50%);bottom:74px;z-index:61;background:' + GREEN + ';'
    + 'color:' + CREAM + ';border:1px solid ' + GOLD + ';border-radius:99px;padding:8px 14px;'
    + 'font:700 12px/1 system-ui,sans-serif;opacity:0;transition:opacity .2s;pointer-events:none}'
    + '.yn-toast.on{opacity:1}'
    /* page arrows: one at each screen edge, vertically centred, clear of the text */
    + '#pv,#nx,#prev,#next,button.nav{position:fixed!important;top:50%!important;bottom:auto!important;'
    + 'transform:translateY(-50%)!important;margin:0!important;z-index:45!important;'
    + 'height:42px!important;min-width:42px!important;padding:0 13px!important;'
    + 'display:inline-flex!important;align-items:center!important;justify-content:center!important;'
    + 'border-radius:99px!important;box-shadow:0 6px 18px rgba(10,42,38,.22)!important;'
    + 'font-size:13px!important;line-height:1!important;white-space:nowrap!important}'
    + '#pv,#prev{left:8px!important;right:auto!important}'
    + '#nx,#next{right:8px!important;left:auto!important}'
    + '.nb{position:relative!important;background:none!important;border:0!important;padding:0!important;box-shadow:none!important}'
    /* the note label sits 12px above its box: give it clear air and keep it off the first line */
    + '.nb{margin-top:24px!important;padding-top:10px!important}'
    /* mind map bar: title on one line, zoom controls drop to their own row when space runs out */
    + '.mmbar{flex-wrap:wrap!important;gap:6px 8px!important}'
    + '.mmbar .mmt{white-space:nowrap!important}'
    + '@media (max-width:600px){.mmbar .mmt{font-size:15px!important}}'
    + 'html.has-nav main,html.has-nav #m,html.has-nav #main{padding-left:64px!important;padding-right:64px!important}'
    + '@media (max-width:559px){html.has-nav main,html.has-nav #m,html.has-nav #main{padding-left:52px!important;padding-right:52px!important}}'
    /* phones: smaller edge handles, set low enough to clear the sticky chip/search bar */
    + '@media (max-width:700px){html.has-nav #pv,html.has-nav #nx,html.has-nav #prev,html.has-nav #next,html.has-nav button.nav{'
    + 'top:63%!important;left:auto!important;right:auto!important;'
    + 'height:34px!important;min-height:34px!important;max-height:34px!important;min-width:34px!important;max-width:34px!important;width:34px!important;'
    + 'padding:0!important;font-size:12px!important;border-radius:99px!important;opacity:.94!important}'
    + 'html.has-nav #pv,html.has-nav #prev{left:4px!important;right:auto!important}'
    + 'html.has-nav #nx,html.has-nav #next{right:4px!important;left:auto!important}'
    + 'html.has-nav main,html.has-nav #m,html.has-nav #main{padding-left:44px!important;padding-right:44px!important}}'
    /* the full-screen reader: same behaviour at every width, so these rules sit outside the phone query */
    + '.yn-wide.yn-fs{position:fixed!important;inset:0!important;z-index:2147483000!important;background:#0b2b27!important;'
    + 'overflow:auto!important;padding:0 12px 12px!important;margin:0!important;max-width:none!important;box-sizing:border-box!important}'
    + '.yn-wide.yn-fs svg{min-width:0!important;max-width:none!important;margin:0 auto!important}'
    + '.yn-wide.yn-fs .yn-zoom{display:none!important}'
    + '.yn-zoombar{position:fixed;right:12px;top:12px;z-index:2147483001;display:flex;gap:8px}'
    + '.yn-zoombar button{font:600 16px system-ui,-apple-system,Segoe UI,Roboto;min-width:42px;height:42px;border-radius:99px;border:0;'
    + 'background:#fffdf6;color:#0f3b36;box-shadow:0 4px 14px rgba(0,0,0,.3);cursor:pointer}'
    + '.yn-zoom{display:inline-flex;align-items:center;gap:5px;margin:0 0 8px;font:600 11.5px system-ui,-apple-system,Segoe UI,Roboto;'
    + 'padding:5px 11px;border-radius:99px;border:0;background:#0f3b36;color:#fff;box-shadow:0 1px 4px rgba(10,42,38,.18);cursor:pointer;line-height:1.35}'
    /* phones and small tablets: whole diagram scaled to the card, full-screen reader on demand */
    + '@media (max-width:900px){.yn-wide{overflow:visible!important;padding:0!important;margin:0!important;max-width:100%!important}'
    + '.yn-wide svg{display:block;width:100%!important;height:auto!important;min-width:0!important;max-width:100%!important}'
    + '.yn-zoom{display:inline-flex;align-items:center;gap:5px;margin:0 0 8px;font:600 11.5px system-ui,-apple-system,Segoe UI,Roboto;'
    + 'padding:5px 11px;border-radius:99px;border:0;background:#0f3b36;color:#fff;box-shadow:0 1px 4px rgba(10,42,38,.18);cursor:pointer;line-height:1.35}'
    + '.yn-zoombar button.yn-x{min-width:auto;padding:0 16px;font-size:14px}}'
    + '@media (max-width:700px){'
    + '.bar-row{flex-wrap:wrap!important;gap:8px!important;padding:8px 10px!important;align-items:center!important}'
    + '#nav{order:1;flex:1 0 100%!important;gap:8px!important;padding:0 8px 2px 0!important;overflow-x:auto!important;-webkit-overflow-scrolling:touch!important;scrollbar-width:none}'
    + '#nav::-webkit-scrollbar{display:none}'
    + '#nav a{flex:0 0 auto!important;white-space:nowrap!important;font-size:14px!important;padding:8px 14px!important}'
    + '#search{order:2;flex:1 1 auto!important;width:auto!important;min-width:0!important;margin-left:auto!important;font-size:15px!important;padding:9px 12px!important}'
    + '#theme,#print{order:2;flex:0 0 auto!important;padding:9px 12px!important}'
    + '.card,.bx,.box{padding:16px 15px!important;border-radius:14px!important}'
    + 'p,li{line-height:1.68!important}'
    + '.chips{gap:9px!important}.chip{padding:8px 13px!important;font-size:14px!important}'
    + '#tabs,.tabs,.nav-tabs{overflow-x:auto!important;gap:9px!important;padding:9px 10px!important;-webkit-overflow-scrolling:touch!important}'
    + '#tabs>*,.tabs>*{flex:0 0 auto!important;white-space:nowrap!important;padding:9px 14px!important;font-size:14px!important}'
    + '.op,.o,.opt{padding:12px 12px!important;font-size:15.5px!important;line-height:1.45!important}'
    + '.sec h2,.card h3,.q h3{font-size:1.08rem!important;line-height:1.35!important}'
    + 'section,.sec,#main>*{scroll-margin-top:118px!important}'
    + '.card.yn-bleed{position:relative!important;left:50%!important;transform:translateX(-50%)!important;width:100vw!important;'
    + 'max-width:100vw!important;margin:0!important;border-radius:0!important;padding-left:0!important;padding-right:0!important}'
    + '.yn-bleed .yn-zoom{margin-left:12px!important}}'
    + '@media print{.yn-chip,.yn-toast{display:none!important}'
    + 'mark.yn-hl{background:none;color:inherit}}';

  var st = document.createElement('style');
  st.id = 'yn-style';
  st.appendChild(document.createTextNode(CSS));
  document.head.appendChild(st);

  function toast(msg) {
    var t = document.getElementById('ynToast');
    if (!t) {
      t = document.createElement('div'); t.id = 'ynToast'; t.className = 'yn-toast';
      document.body.appendChild(t);
    }
    t.textContent = msg; t.classList.add('on');
    clearTimeout(t._h); t._h = setTimeout(function () { t.classList.remove('on'); }, 1500);
  }

  /* ---------- text offsets (shared by highlights) ---------- */
  var SKIP = /^(SCRIPT|STYLE|NOSCRIPT|CANVAS|TEXTAREA|svg|SVG)$/;
  function textMap() {
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        var p = n.parentNode;
        if (!p || !n.nodeValue) return 2;
        if (SKIP.test(p.nodeName)) return 2;
        if (p.closest && p.closest('.yn-chip,.yn-toast,#askai')) return 2;
        return 1;
      }
    });
    var a = [], n, i = 0, map = [];
    while ((n = w.nextNode())) { map.push({ node: n, start: i, len: n.nodeValue.length }); i += n.nodeValue.length; a.push(n); }
    return { map: map, total: i };
  }

  function startIn(range, node) {
    var r = document.createRange();
    r.setStart(node, 0);
    try { r.setEnd(range.startContainer, range.startOffset); } catch (e) { return 0; }
    return r.toString().length;
  }

  function spanOffsets(range) {
    var m = textMap().map, s = -1, e = -1, cum = 0;
    for (var k = 0; k < m.length; k++) {
      var it = m[k];
      var before = range.comparePoint(it.node, it.len) === -1;
      if (before) { cum += it.len; continue; }
      var after = range.comparePoint(it.node, 0) === 1;
      if (after) break;
      var so = range.comparePoint(it.node, 0) === -1 ? 0 : startIn(range, it.node);
      var v = document.createRange();
      v.setStart(it.node, 0);
      try { v.setEnd(range.endContainer, range.endOffset); } catch (err) { v.setEnd(it.node, it.len); }
      var eo = Math.min(it.len, v.toString().length);
      if (s < 0) s = cum + so;
      if (eo > so || e < 0) e = cum + eo;
      cum += it.len;
    }
    return { s: s, e: e };
  }

  function wrapSpan(s, e, id) {
    var m = textMap().map, cum = 0;
    for (var k = 0; k < m.length; k++) {
      var it = m[k], a = it.start, b = it.start + it.len;
      if (b <= s) continue;
      if (a >= e) break;
      var from = Math.max(s, a) - a, to = Math.min(e, b) - a;
      if (to <= from) continue;
      var node = it.node;
      if (node.parentNode && node.parentNode.classList && node.parentNode.classList.contains('yn-hl')) continue;
      try {
        var r = document.createRange();
        r.setStart(node, from); r.setEnd(node, to);
        var mk = document.createElement('mark');
        mk.className = 'yn-hl'; mk.setAttribute('data-hl', id);
        r.surroundContents(mk);
      } catch (err) {}
    }
  }

  function applyHighlights() {
    var p = P();
    if (!p.hl.length) return;
    for (var i = 0; i < p.hl.length; i++) {
      var h = p.hl[i];
      if (document.querySelector('mark.yn-hl[data-hl="' + h.id + '"]')) continue;
      var txt = textMap();
      var all = '';
      for (var k = 0; k < txt.map.length; k++) all += txt.map[k].node.nodeValue;
      var s = h.s, e = h.e;
      if (all.substr(s, h.t.length) !== h.t) {
        var at = all.indexOf(h.t);
        if (at < 0) continue;
        s = at; e = at + h.t.length;
      }
      wrapSpan(s, e, h.id);
    }
  }

  function addHighlight() {
    var sel = window.getSelection();
    if (!sel || sel.isCollapsed) return;
    var range = sel.getRangeAt(0);
    if (!range.toString().trim()) return;
    var o = spanOffsets(range);
    if (o.s < 0 || o.e <= o.s) return;
    var p = P();
    var id = 'h' + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36);
    p.hl.push({ id: id, s: o.s, e: o.e, t: range.toString() });
    save();
    wrapSpan(o.s, o.e, id);
    sel.removeAllRanges();
    hideChip();
    toast('Highlighted');
  }

  function removeHighlight(id) {
    var p = P(), out = [];
    for (var i = 0; i < p.hl.length; i++) if (p.hl[i].id !== id) out.push(p.hl[i]);
    p.hl = out; save();
    var marks = document.querySelectorAll('mark.yn-hl[data-hl="' + id + '"]');
    for (var k = 0; k < marks.length; k++) {
      var mk = marks[k], par = mk.parentNode;
      while (mk.firstChild) par.insertBefore(mk.firstChild, mk);
      par.removeChild(mk);
      par.normalize();
    }
    toast('Highlight removed');
  }

  /* ---------- selection chip ---------- */
  var chip = null;
  function hideChip() { if (chip) { chip.remove(); chip = null; } }
  function showChip(rect) {
    hideChip();
    chip = document.createElement('button');
    chip.type = 'button'; chip.className = 'yn-chip'; chip.textContent = 'Highlight';
    chip.style.left = Math.max(8, Math.min(window.innerWidth - 110, rect.left + window.scrollX + rect.width / 2 - 45)) + 'px';
    chip.style.top = (rect.bottom + window.scrollY + 8) + 'px';
    chip.addEventListener('pointerdown', function (e) { e.preventDefault(); });
    chip.addEventListener('click', function (e) { e.preventDefault(); addHighlight(); });
    document.body.appendChild(chip);
  }
  function onSelect() {
    var sel = window.getSelection();
    if (!sel || sel.isCollapsed || !sel.rangeCount) { hideChip(); return; }
    var t = sel.toString();
    if (!t || !t.trim() || t.length > 4000) { hideChip(); return; }
    var r = sel.getRangeAt(0);
    showChip(r.getBoundingClientRect());
  }
  document.addEventListener('mouseup', function () { setTimeout(onSelect, 10); });
  document.addEventListener('touchend', function () { setTimeout(onSelect, 140); });
  document.addEventListener('selectionchange', function () {
    var sel = window.getSelection();
    if (sel && sel.isCollapsed) hideChip();
  });
  document.addEventListener('pointerdown', function (e) {
    if (chip && e.target !== chip && !chip.contains(e.target)) {
      var sel = window.getSelection();
      if (!sel || sel.isCollapsed) hideChip();
    }
  }, true);
  document.addEventListener('click', function (e) {
    var mk = e.target.closest ? e.target.closest('mark.yn-hl') : null;
    if (mk) {
      var id = mk.getAttribute('data-hl');
      if (id && confirm('Remove this highlight?')) removeHighlight(id);
    }
  });

  /* the drawing tools were removed: this page keeps highlighting only */
  function startNotes() {
    applyHighlights();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', startNotes);
  else startNotes();

  /* wide diagrams: whole map scaled to the card, plus a full-screen reader with fit-to-screen and zoom */
  (function () {
    function widen() {
      var svgs = document.querySelectorAll('svg[viewBox]');
      for (var i = 0; i < svgs.length; i++) {
        var sv = svgs[i];
        var vb = (sv.getAttribute('viewBox') || '').split(/[\s,]+/).map(Number);
        if (vb.length < 4 || !vb[2] || vb[2] < 560) continue;
        if (sv.closest && sv.closest('.yn-wide')) continue;
        if (sv.closest && sv.closest('.yn-chip')) continue;
        var w = document.createElement('div');
        w.className = 'yn-wide';
        var hostCard = sv.closest ? sv.closest('.card') : null;
        if (hostCard) hostCard.classList.add('yn-bleed');
        sv.parentNode.insertBefore(w, sv);
        w.appendChild(sv);
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'yn-zoom'; b.textContent = 'Expand';
        w.insertBefore(b, sv);
        b.addEventListener('click', (function (wrap) {
          return function () {
            var g = wrap.querySelector('svg');
            var btn = wrap.querySelector('.yn-zoom');
            if (wrap.classList.contains('yn-fs')) {
              var old = wrap.querySelector('.yn-zoombar');
              if (old && old.parentNode) old.parentNode.removeChild(old);
              wrap.classList.remove('yn-fs');
              var homeSel = wrap.getAttribute('data-home');
              var home = homeSel ? document.querySelector(homeSel) : null;
              if (g) { g.style.width = ''; g.style.height = ''; }
              if (home) home.insertBefore(wrap, home.firstChild);
              if (btn) btn.textContent = 'Expand';
              window.scrollTo(0, 0);
              return;
            }
            var vb2 = (g && g.getAttribute('viewBox') || '').split(/[\s,]+/).map(Number);
            if (vb2.length < 4 || !vb2[2] || !vb2[3]) return;
            var homeParent = wrap.parentNode;
            if (!wrap.getAttribute('data-home') && homeParent && homeParent.setAttribute) {
              var hid = 'ynhome-' + i;
              homeParent.setAttribute('data-ynhome', hid);
              wrap.setAttribute('data-home', '[data-ynhome="' + hid + '"]');
            }
            var zoom = 1;
            function layout() {
              var gw = wrap.clientWidth - 24, gh = wrap.clientHeight - 24;
              var fit = Math.min(gw / vb2[2], gh / vb2[3]);
              /* the reader exists to make a wide map readable, so it never shrinks it
                 below natural size: fit-to-width on a phone left the map 109px tall.
                 Zoom out with the minus button to see the whole thing at once. */
              var base = fit >= 1 ? fit : 1;
              var sc = base * zoom;
              g.style.setProperty('width', Math.round(vb2[2] * sc) + 'px', 'important');
              g.style.setProperty('height', Math.round(vb2[3] * sc) + 'px', 'important');
              var padTop = Math.max(12, Math.round((wrap.clientHeight - vb2[3] * sc) / 2));
              wrap.style.setProperty('padding-top', padTop + 'px', 'important');
              wrap.scrollLeft = 0;
              wrap.scrollTop = Math.round((wrap.scrollHeight - wrap.clientHeight) / 2);
            }
            document.body.appendChild(wrap);
            wrap.classList.add('yn-fs');
            if (btn) btn.textContent = 'Close';
            var bar = document.createElement('div');
            bar.className = 'yn-zoombar';
            var out = document.createElement('button');
            out.type = 'button'; out.textContent = '\u2212'; out.title = 'Zoom out';
            var zin = document.createElement('button');
            zin.type = 'button'; zin.textContent = '+'; zin.title = 'Zoom in';
            var x = document.createElement('button');
            x.type = 'button'; x.className = 'yn-x'; x.textContent = 'Close';
            out.addEventListener('click', function () { zoom = Math.max(0.25, zoom / 1.6); layout(); });
            zin.addEventListener('click', function () { zoom = Math.min(5, zoom * 1.6); layout(); });
            x.addEventListener('click', function () { btn.click(); });
            bar.appendChild(out); bar.appendChild(zin); bar.appendChild(x);
            wrap.appendChild(bar);
            layout();
            setTimeout(layout, 120);
          };
        }(w)));
      }
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', widen);
    else widen();
  })();
  /* keep the floating chips from covering page text at the end of the document */
  (function () {
    function reserve() {
      var vh = window.innerHeight, need = 0;
      var chips = [document.getElementById('credit'), document.querySelector('.askai')];
      for (var i = 0; i < chips.length; i++) {
        var c = chips[i];
        if (!c) continue;
        if (getComputedStyle(c).position !== 'fixed') continue;
        var r = c.getBoundingClientRect();
        if (!r.height) continue;
        need = Math.max(need, vh - r.top);
      }
      if (need > 0) document.body.style.paddingBottom = Math.round(need + 16) + 'px';
    }
    function go() { reserve(); setTimeout(reserve, 400); setTimeout(reserve, 1500); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go);
    else go();
    window.addEventListener('load', reserve);
    window.addEventListener('resize', reserve);
    window.addEventListener('orientationchange', reserve);
  })();

  /* mark pages that carry prev/next arrows so the text keeps clear of them */
  (function () {
    function mark() {
      var has = false;
      ['pv','nx','prev','next'].forEach(function (id) { if (document.getElementById(id)) has = true; });
      if (!has && document.querySelector('button.nav')) has = true;
      if (has) document.documentElement.classList.add('has-nav');
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mark);
    else mark();
  })();
})();


/* ---- shared shell: one header for the lecture pages ---- */
(function () {
  function addStyle() {
    if (document.getElementById('yn-shell-style')) return;
    var css = [
      '#topbar{position:sticky;top:0;z-index:120;background:#f3f8f7;border-bottom:1px solid #d5e3e0;box-shadow:0 2px 10px rgba(30,41,59,.07)}',
      'html[data-theme="dark"] #topbar,html[data-t="dark"] #topbar,html[data-th="dark"] #topbar{background:#070c0e;border-bottom-color:rgba(255,255,255,.09)}',
      '#topbar #progress{height:4px;width:0;background:linear-gradient(90deg,#5eead4,#a3e635)}',
      '#topbar .bar-row{display:flex;align-items:center;gap:14px;padding:6px 10px;flex-wrap:nowrap}',
      '#yn-navrow{flex:1 1 auto;min-width:0;display:flex;overflow:hidden}',
      '#topbar #nav{scrollbar-width:none}',
      '#topbar #nav::-webkit-scrollbar{display:none}',
      '#topbar #tabs{display:flex!important;gap:8px!important;overflow-x:auto!important;flex:1 1 auto!important;min-width:0!important;padding:2px 0!important;margin:0!important;scrollbar-width:none!important;-webkit-overflow-scrolling:touch!important}',
      '#topbar #tabs::-webkit-scrollbar{display:none}',
      '#topbar #tabs>*{flex:0 0 auto!important;white-space:nowrap!important;border:1px solid #d5e3e0!important;background:#ffffff!important;color:#0b1a18!important;border-radius:999px!important;padding:7px 13px!important;margin:0!important;font-size:13px!important;font-weight:600!important;box-shadow:none!important;transform:none!important;min-width:0!important;height:auto!important;width:auto!important}',
      'html[data-theme="dark"] #topbar #tabs>*,html[data-t="dark"] #topbar #tabs>*,html[data-th="dark"] #topbar #tabs>*{background:rgba(255,255,255,.035)!important;color:#e8f1ef!important;border:1px solid rgba(255,255,255,.09)!important}',
      '#topbar #tabs>*.on,#topbar #tabs>*.active{background:rgba(15,118,110,.12)!important;color:#0b1a18!important;border:1px solid rgba(15,118,110,.45)!important}',
      'html[data-theme="dark"] #topbar #tabs>*.on,html[data-theme="dark"] #topbar #tabs>*.active,html[data-t="dark"] #topbar #tabs>*.on,html[data-t="dark"] #topbar #tabs>*.active,html[data-th="dark"] #topbar #tabs>*.on,html[data-th="dark"] #topbar #tabs>*.active{background:rgba(94,234,212,.18)!important;color:#e8f1ef!important;border:1px solid rgba(94,234,212,.55)!important}',
      '#topbar #search{flex:0 0 auto;width:180px;min-width:0;padding:8px 12px;border-radius:999px;border:1px solid rgba(255,255,255,.09);background:#f4f7fb;color:#1e293b;font-size:14px;font-family:inherit}',
      'html[data-t="dark"] #topbar #search,html[data-theme="dark"] #topbar #search{background:#0e1618;color:#e8f1ef;border-color:rgba(255,255,255,.09)}',
      '#topbar .btn{flex:0 0 auto;border:0;background:#eef2f7;color:#1e293b;border-radius:12px;padding:8px 11px;font-size:15px;line-height:1;cursor:pointer}',
      'html[data-t="dark"] #topbar .btn,html[data-theme="dark"] #topbar .btn{background:rgba(255,255,255,.045);color:#e8f1ef}',
      '#topbar #count{flex:0 0 auto;font-size:12px;color:#4d625e;white-space:nowrap}',
      'html[data-theme="dark"] #topbar #count,html[data-t="dark"] #topbar #count,html[data-th="dark"] #topbar #count{color:#8ba39e}',
      '#nav.yn-fade,#topbar #tabs.yn-fade{-webkit-mask-image:linear-gradient(90deg,#000 calc(100% - 34px),rgba(0,0,0,0));mask-image:linear-gradient(90deg,#000 calc(100% - 34px),rgba(0,0,0,0))}',
      'html.yn-shell .scorebar{top:calc(var(--yn-barh,54px) + 8px)}',
      'html.has-scorebar #credit{bottom:calc(var(--yn-scoreh,50px) + 20px)!important}',
      'html.has-scorebar .askai{bottom:calc(var(--yn-scoreh,50px) + 16px)!important}',
      '.note,.joke{display:block;width:fit-content;max-width:100%;padding:10px 15px;border-radius:14px;margin:12px 0;box-shadow:0 1px 2px rgba(16,24,40,.06)}',
      '.note{border-left:4px solid var(--amber,#d97706);background:var(--amber-bg,#fef3c7);font-size:15px;line-height:1.65}',
      '.joke{direction:rtl;text-align:right;border-right:4px solid var(--amber,#d97706);background:linear-gradient(100deg,var(--amber-bg,#fef3c7),var(--purple-bg,#ede9fe));border-radius:14px 4px 14px 14px;font-size:15px;line-height:1.9}',
      '@keyframes ynIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}',
      '.yn-in{animation:ynIn .3s cubic-bezier(.22,.61,.36,1) both}',
      'html{scroll-behavior:smooth}',
      '#credit{position:fixed;left:10px;bottom:calc(14px + env(safe-area-inset-bottom));z-index:60;background:linear-gradient(90deg,#fde047,#fbbf24);color:#1e1b4b;font-weight:800;font-size:13px;padding:7px 12px;border-radius:999px;box-shadow:0 4px 14px rgba(0,0,0,.3);pointer-events:none}',
      '@media (max-width:700px){#topbar .bar-row{flex-wrap:wrap;gap:8px;padding:8px 10px}#yn-navrow{order:1;flex:1 0 100%}#topbar #search{order:2;flex:1 1 200px!important;width:auto!important;min-width:150px!important;margin-left:auto!important}#topbar .btn{order:2;flex:0 0 auto}#topbar.yn-3icons #search{flex:1 0 100%!important;width:100%!important;min-width:0!important;margin:0!important}#topbar.yn-3icons .btn{order:3;flex:0 0 auto!important;width:auto!important;min-width:0!important}#topbar.yn-3icons .btn:first-of-type{margin-left:auto!important}}'
    ].join('');
    var st = document.createElement('style');
    st.id = 'yn-shell-style';
    st.appendChild(document.createTextNode(css));
    document.head.appendChild(st);
  }

  function watchFade(el) {
    if (!el) return;
    var u = function () {
      var more = el.scrollWidth - el.clientWidth - el.scrollLeft;
      if (el.scrollWidth > el.clientWidth + 4 && more > 4) el.classList.add('yn-fade');
      else el.classList.remove('yn-fade');
    };
    el.addEventListener('scroll', u, { passive: true });
    window.addEventListener('resize', u);
    [60, 300, 900, 2000].forEach(function (t) { setTimeout(u, t); });
    if (window.MutationObserver) new MutationObserver(u).observe(el, { childList: true, subtree: true });
  }

  function autoHide(el, dir) {
    if (!el) return;
    el.style.transition = 'transform .22s ease, opacity .22s ease';
    var hidden = false, timer = null;
    function set(h) {
      hidden = h;
      el.style.transform = h ? (dir === 'up' ? 'translateY(-140%)' : 'translateY(140%)') : '';
      el.style.opacity = h ? '0' : '';
      el.style.pointerEvents = h ? 'none' : '';
    }
    function clearOfTappables() {
      var prev = el.style.pointerEvents;
      el.style.pointerEvents = 'none';
      var r = el.getBoundingClientRect(), ok = true;
      [[r.left + 12, r.top + r.height / 2], [r.left + r.width / 2, r.top + r.height / 2],
       [r.right - 12, r.top + r.height / 2], [r.left + r.width / 2, r.top + 5]].forEach(function (p) {
        var e = document.elementFromPoint(p[0], p[1]);
        if (!e || e.closest('.askai')) return;
        if (e.closest('button,a[href],input,select,textarea,label,.opt,.option,.o')) ok = false;
      });
      el.style.pointerEvents = prev;
      return ok;
    }
    function rest() { if (clearOfTappables()) set(false); }
    window.addEventListener('scroll', function () {
      set(true);
      clearTimeout(timer);
      timer = setTimeout(rest, 550);
    }, { passive: true });
    [600, 1600].forEach(function (t) { setTimeout(function () { if (!clearOfTappables()) set(true); }, t); });
  }

  function pad() {
    var els = [document.getElementById('credit'), document.getElementById('score'), document.querySelector('.askai')].filter(Boolean);
    var tops = els.map(function (e) { return e.getBoundingClientRect().top; }).filter(function (v) { return v > 0; });
    if (!tops.length) return;
    var need = Math.round(window.innerHeight - Math.min.apply(null, tops) + 40);
    if (need > 0) document.body.style.paddingBottom = need + 'px';
  }

  function convert() {
    var strip = document.getElementById('tabs') || document.querySelector('.tabs,.nav-tabs');
    if (!strip) return;
    var hdr = strip.parentElement && strip.parentElement.closest('#top,.bar,header');
    var tb = document.createElement('div');
    tb.id = 'topbar';
    tb.innerHTML = '<div id="progress"></div><div class="bar-row"><div id="yn-navrow"></div>'
      + '<input id="search" type="search" placeholder="Search…" aria-label="Search">'
      + '<button class="btn" id="yn-theme" title="Light / Dark" aria-label="Light or dark theme">🌓</button>'
      + '<button class="btn" id="yn-print" title="Print">🖨️</button></div>';
    document.body.insertBefore(tb, document.body.firstChild);
    tb.querySelector('#yn-navrow').appendChild(strip);
    /* restored: keep the page's own header/title as before */
    var btnCount = tb.querySelectorAll('.bar-row .btn').length;
    if (btnCount >= 3) tb.classList.add('yn-3icons');

    document.documentElement.classList.add('yn-shell');
    var score = document.getElementById('score');
    if (score) {
      var setScoreH = function () { document.documentElement.style.setProperty('--yn-scoreh', Math.round(score.getBoundingClientRect().height) + 'px'); };
      document.documentElement.classList.add('has-scorebar');
      setScoreH();
      window.addEventListener('resize', setScoreH);
      [200, 800].forEach(function (t) { setTimeout(setScoreH, t); });
    }
    var setBarH = function () { document.documentElement.style.setProperty('--yn-barh', Math.round(tb.getBoundingClientRect().height) + 'px'); };
    setBarH();
    window.addEventListener('resize', setBarH);
    var prog = document.getElementById('prog');
    if (prog) prog.style.display = 'none';
    Array.prototype.forEach.call(document.querySelectorAll('.corner'), function (e) { e.remove(); });

    var row = tb.querySelector('.bar-row');
    var count = document.getElementById('count');
    if (count) row.insertBefore(count, tb.querySelector('#yn-theme'));

    if (document.getElementById('recall')) {
      var rb = document.createElement('button');
      rb.className = 'btn'; rb.id = 'yn-recall'; rb.title = 'Recall'; rb.textContent = '🙈';
      rb.addEventListener('click', function () { var b = document.getElementById('recall'); if (b) b.click(); });
      row.insertBefore(rb, tb.querySelector('#yn-print'));
    }

    var legacy = document.getElementById('q') || document.getElementById('srch');
    var s = tb.querySelector('#search');
    if (legacy) {
      s.addEventListener('input', function () {
        legacy.value = s.value;
        legacy.dispatchEvent(new Event('input', { bubbles: true }));
        legacy.dispatchEvent(new KeyboardEvent('keyup', { bubbles: true, key: 'a' }));
      });
    } else { s.style.display = 'none'; }

    /* one row of controls: hide the page's own duplicate toolbar row (search / theme / print),
       keeping anything unique to it by moving it up into the shared bar */
    var ownHdr = legacy && legacy.closest('#top,.bar,header');
    if (ownHdr) {
      var ownRow = legacy.closest('.tools,.hdr,.bar-row,.row') || legacy.parentElement;
      var dupes = 0;
      ['#theme', '#th', '#print', '#recall'].forEach(function (sel) { if (ownHdr.querySelector(sel)) dupes++; });
      if (dupes >= 2) {
        
        if (ownRow) ownRow.style.setProperty('display', 'none', 'important');
        if (!ownHdr.querySelector('h1,h2,h3') && !(ownHdr.innerText || '').replace(/\s/g, '')) {
          ownHdr.style.setProperty('display', 'none', 'important');
        }
      }
    }
    tb.querySelector('#yn-print').addEventListener('click', function () {
      var b = document.getElementById('print');
      if (b) b.click(); else window.print();
    });

    /* light / dark: the page's own switch drives its palette, so click it when it has one,
       then keep every attribute, the class hook and the saved choice in step */
    tb.querySelector('#yn-theme').addEventListener('click', function () {
      var h = document.documentElement;
      var own = document.getElementById('theme') || document.getElementById('th') || document.getElementById('themeBtn');
      if (own && !tb.contains(own)) { own.click(); }
      else {
        var cur0 = h.getAttribute('data-theme') || h.getAttribute('data-t') || h.getAttribute('data-th')
          || (h.classList.contains('dark') ? 'dark' : 'light');
        var n0 = cur0 === 'dark' ? 'light' : 'dark';
        h.setAttribute('data-theme', n0); h.setAttribute('data-t', n0); h.setAttribute('data-th', n0);
        if (n0 === 'dark') h.classList.add('dark'); else h.classList.remove('dark');
      }
      var n = h.getAttribute('data-theme') || h.getAttribute('data-t') || h.getAttribute('data-th')
        || (h.classList.contains('dark') ? 'dark' : 'light');
      ['data-theme', 'data-t', 'data-th'].forEach(function (a) { h.setAttribute(a, n); });
      if (n === 'dark') h.classList.add('dark'); else h.classList.remove('dark');
      try { localStorage.setItem('em-theme', n); } catch (e) {}
    });

    var pr = tb.querySelector('#progress');
    var onScroll = function () {
      var h = document.documentElement;
      var max = h.scrollHeight - h.clientHeight;
      pr.style.width = (max > 0 ? (h.scrollTop / max * 100) : 0) + '%';
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    if (tb.querySelectorAll('.bar-row .btn').length >= 3) tb.classList.add('yn-3icons');
    autoHide(document.getElementById('score'), 'down');
    autoHide(document.querySelector('.scorebar'), 'up');
    watchFade(strip);
    [80, 400, 1200, 2500].forEach(function (t) { setTimeout(pad, t); });
    window.addEventListener('resize', pad);
  }

  function animateSwitch() {
    setTimeout(function () {
      var els = document.querySelectorAll('.sec.on, .sec.active, section.on, main > section');
      Array.prototype.forEach.call(els, function (e) {
        if (!e.offsetParent || e.getBoundingClientRect().height < 40) return;
        e.classList.remove('yn-in'); void e.offsetWidth; e.classList.add('yn-in');
      });
    }, 60);
  }

  /* keep data-theme / data-t / data-th in step with the class hook some pages use (.dark),
     so a page's own switch drives the shared palette too */
  function watchTheme() {
    if (window.__ynThemeWatch) return;
    window.__ynThemeWatch = 1;
    var h = document.documentElement;
    var usesClass = false;
    try {
      Array.prototype.forEach.call(document.styleSheets, function (ss) {
        var rules; try { rules = ss.cssRules; } catch (e) { return; }
        if (!rules) return;
        Array.prototype.forEach.call(rules, function (r) {
          if (r && r.selectorText && r.selectorText.indexOf('.dark') > -1) usesClass = true;
        });
      });
    } catch (e) {}
    if (!usesClass) return;
    var cur = h.getAttribute('data-theme') || h.getAttribute('data-t') || h.getAttribute('data-th') || 'dark';
    if (cur === 'dark') h.classList.add('dark'); else h.classList.remove('dark');
    var last = h.classList.contains('dark');
    try {
      new MutationObserver(function () {
        var now = h.classList.contains('dark');
        if (now === last) return;
        last = now;
        var want = now ? 'dark' : 'light';
        ['data-theme', 'data-t', 'data-th'].forEach(function (a) { h.setAttribute(a, want); });
      }).observe(h, { attributes: true, attributeFilter: ['class'] });
    } catch (e) {}
  }
  /* pages without a tab strip get no shared bar, so give them a small switch of their own */
  function looseTheme() {
    if (document.getElementById('theme') || document.getElementById('th') || document.getElementById('themeBtn')) return;
    if (document.getElementById('yn-theme-f')) return;
    var b = document.createElement('button');
    b.id = 'yn-theme-f';
    b.type = 'button';
    b.title = 'Light / Dark';
    b.setAttribute('aria-label', 'Light or dark theme');
    b.textContent = '🌓';
    b.style.cssText = 'position:fixed;right:12px;bottom:74px;z-index:95;width:40px;height:40px;border-radius:999px;'
      + 'border:1px solid rgba(255,255,255,.14);background:rgba(18,28,30,.92);color:#e8f1ef;font-size:17px;line-height:1;'
      + 'box-shadow:0 4px 14px rgba(0,0,0,.35);cursor:pointer;padding:0';
    b.addEventListener('click', function () {
      var h = document.documentElement;
      var cur = h.getAttribute('data-theme') || h.getAttribute('data-t') || h.getAttribute('data-th') || 'dark';
      var n = cur === 'dark' ? 'light' : 'dark';
      ['data-theme', 'data-t', 'data-th'].forEach(function (a) { h.setAttribute(a, n); });
      if (n === 'dark') h.classList.add('dark'); else h.classList.remove('dark');
      try { localStorage.setItem('em-theme', n); } catch (e) {}
      b.style.background = n === 'dark' ? 'rgba(18,28,30,.92)' : 'rgba(255,255,255,.94)';
      b.style.color = n === 'dark' ? '#e8f1ef' : '#0b1a18';
      b.style.borderColor = n === 'dark' ? 'rgba(255,255,255,.14)' : 'rgba(9,40,36,.18)';
    });
    document.body.appendChild(b);
  }

  function boot() {
    addStyle();
    watchTheme();
    document.addEventListener('click', function (ev) {
      var t = ev.target && ev.target.closest && ev.target.closest('#nav a,#nav button,#tabs button,.tab,.tabs a,.tabs button');
      if (t) animateSwitch();
    }, true);
    Array.prototype.forEach.call(document.querySelectorAll('.corner,#mark'), function (e) { e.remove(); });
    document.documentElement.classList.add('has-askai');
    if (!document.getElementById('tabs') && !document.querySelector('.tabs,.nav-tabs')) looseTheme();
    var existing = document.querySelector('#topbar #nav');
    if (existing) { if (document.querySelectorAll('#topbar .bar-row .btn').length >= 3) document.getElementById('topbar').classList.add('yn-3icons'); autoHide(document.getElementById('score'), 'down'); autoHide(document.querySelector('.scorebar'), 'up'); watchFade(existing); return; }
    convert();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

/* ---------- contact bar: dark social footer, in flow, on every page ---------- */
(function () {
  var SVG1='<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#4caf50" d="M45 16.2l-5 2.75-5 4.75V40h7a3 3 0 0 0 3-3V16.2z"/><path fill="#1e88e5" d="M3 16.2l3.6 1.7L13 23.7V40H6a3 3 0 0 1-3-3V16.2z"/><path fill="#e53935" d="M35 11.2 24 19.4 13 11.2l-3.3 2.5L13 23.7l11 8.2 11-8.2 3.3-10-3.3-2.5z"/><path fill="#c62828" d="M3 12.3V16.2l10 7.5V11.2l-3.1-2.3A3 3 0 0 0 3 12.3z"/><path fill="#fbc02d" d="M45 12.3v3.9l-10 7.5V11.2l3.1-2.3A3 3 0 0 1 45 12.3z"/></svg>';
  var SVG2='<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="24" fill="#29a9eb"/><path fill="#fff" d="M34.9 13.4 10.9 22.7c-1.6.6-1.6 1.6-.3 2l6.2 1.9 2.4 7.2c.3.8.5 1.1 1.2 1.1.6 0 .9-.3 1.2-.6l2.9-2.8 6 4.4c1.1.6 1.9.3 2.2-1l4-18.9c.4-1.7-.7-2.5-1.8-2.1zM19.3 25.9l11.5-7.3c.5-.3 1 .1.6.5l-9.6 8.7-.4 4-2.1-5.9z"/></svg>';
  var SVG3='<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="24" fill="#1877f2"/><path fill="#fff" d="M31 24.5h-4.6V40h-6.2V24.5h-3.3v-5.2h3.3v-3c0-4.4 2.6-6.8 6.6-6.8 1.9 0 3.5.2 4 .2v4.8h-2.7c-2.1 0-2.5 1-2.5 2.5v2.3h5.1l-.7 5.2z"/></svg>';
  var CSS=[
    'html body main{padding-bottom:26px!important}',
    'html body{padding-bottom:0!important;margin-bottom:0!important}',
    'html{overflow-x:hidden}',
    '.yn-cbar{margin:22px 0 0!important;padding-bottom:26px!important;padding:26px 16px 30px!important;background:#070c0e;color:#a9c3bd;text-align:center;font-size:13px;line-height:1.8;border-top:1px solid rgba(94,234,212,.18);clear:both}',
    '.yn-cbar .yn-cfmark{margin:0;font-size:13px;color:#a9c3bd}',
    '.yn-cbar .yn-cfmark b{color:#a3e635;font-size:14px;letter-spacing:.4px}',
    '.yn-cbar .yn-cfmark span{color:#e8f1ef}',
    '.yn-cbar .yn-cfsp{width:13px;height:13px;vertical-align:-2px;margin-right:5px;color:#5eead4;opacity:.85}',
    '.yn-fcontact{display:flex;flex-wrap:nowrap;justify-content:center;align-items:center;gap:8px;margin:16px auto 0;max-width:540px}',
    '.yn-fcontact a{display:inline-flex;flex:1 1 0;min-width:0;justify-content:center;align-items:center;gap:7px;min-height:44px;padding:10px 8px;border-radius:12px;font-size:12.5px;font-weight:750;white-space:nowrap;text-decoration:none;color:#f2fbf9;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.14)}',
    '.yn-fcontact a:nth-child(1){color:#c7f7ef;background:rgba(94,234,212,.10);border-color:rgba(94,234,212,.30)}',
    '.yn-fcontact a:nth-child(2){color:#e6ffb8;background:rgba(163,230,53,.10);border-color:rgba(163,230,53,.30)}',
    
    '.yn-fcontact svg{width:18px;height:18px;flex:0 0 auto;border-radius:4px}',
    '.yn-cnote{margin:16px auto 0;max-width:460px;font-size:12px;line-height:1.6;color:#6f8a85;direction:rtl}',
    '@media (max-width:420px){.yn-fcontact{gap:8px}.yn-fcontact a{font-size:12px;padding:9px 12px;min-height:42px}.yn-fcontact svg{width:16px;height:16px}.yn-cnote{font-size:11px}}',
    '@media (min-width:760px){.yn-cbar{padding:30px 24px 34px!important;font-size:14px}.yn-fcontact a{min-height:36px;padding:7px 14px;font-size:13px}.yn-fcontact svg{width:16px;height:16px}}'
  ].join('');
  function tunePill(bar){
    var pill=document.querySelector('.askai');
    if(!pill||!bar) return;
    function upd(){
      var t=bar.getBoundingClientRect().top;
      var overlap=Math.round(window.innerHeight-t);
      if(overlap>0) pill.style.setProperty('bottom',(overlap+14)+'px','important');
      else pill.style.removeProperty('bottom');
    }
    window.addEventListener('scroll',upd,{passive:true});
    window.addEventListener('resize',upd);
    [150,600,1500].forEach(function(d){setTimeout(upd,d);});
  }

  function go(){
    var existing=document.querySelector('.yn-cbar')||document.querySelector('footer');
    if(document.querySelector('.yn-cbar')||document.querySelector('.fcontact')){
      if(existing) tunePill(existing);
      return;
    }
    if(!document.getElementById('yn-cbar-style')){
      var st=document.createElement('style'); st.id='yn-cbar-style'; st.appendChild(document.createTextNode(CSS)); document.head.appendChild(st);
    }
    var f=document.createElement('footer'); f.className='yn-cbar';
    var ICO_LIB='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h7v14H4z"/><path d="M13 5h7v14h-7z"/></svg>';
    var ICO_NEW='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v10"/><path d="m8 10 4 4 4-4"/><path d="M4 18h16"/></svg>';
    f.innerHTML='<p class="yn-cfmark"><svg class="yn-cfsp" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.2 13.7 9.6 20 11.3 13.7 13 12 19.4 10.3 13 4 11.3 10.3 9.6z"/></svg><b>Easy Medicine</b> · by <span>Mostafa Elshazly</span></p>'
      + '<div class="yn-fcontact">'
      + '<a href="../">'+ICO_LIB+'All lectures</a>'
      + '<a href="../new/">'+ICO_NEW+'What&rsquo;s new</a>'
      + '</div>'
      + '<p class="yn-cnote" dir="rtl">ثبّت الموقع على شاشتك الرئيسية وارجع له وقت ما تحب</p>';
    document.body.appendChild(f);
    tunePill(f);
    var cr=document.getElementById('credit'); if(cr) cr.style.display='none';
    document.body.style.paddingBottom='0px'; document.documentElement.style.paddingBottom='0px';
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',go); else go();
})();
