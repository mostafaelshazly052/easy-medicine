(function () {
  if (document.getElementById('exam-timer')) return;
  var css = [
    '.tm-wrap{direction:ltr;display:flex;flex-wrap:wrap;align-items:center;gap:10px 14px;',
    'background:linear-gradient(160deg,#16304c,#0f2338);border:1px solid rgba(0,0,0,.18);border-radius:18px;',
    'padding:12px 14px;margin:0 0 14px;box-shadow:0 6px 18px rgba(12,26,42,.16);font-family:inherit;',
    '--tm-ink:#f8f2e4;--tm-dim:#b6c8db;--tm-line:rgba(255,255,255,.26);--tm-gold:#d8ae2e;--tm-gold-ink:#231b06;--tm-red:#ff6b5e}',
    '.tm-left{display:flex;flex-direction:column;gap:1px;min-width:0}',
    '.tm-label{font-size:10.5px;font-weight:800;letter-spacing:.16em;text-transform:uppercase;color:var(--tm-dim)}',
    '.tm-disp{font-variant-numeric:tabular-nums;font-weight:800;font-size:clamp(24px,3.2vw,32px);',
    'line-height:1.05;letter-spacing:.01em;color:var(--tm-ink)}',
    '.tm-disp.low{color:var(--tm-red)}',
    '.tm-spacer{flex:1 1 auto}',
    '.tm-group{display:flex;align-items:center;gap:6px;flex-wrap:wrap}',
    '.tm-chip{font:inherit;font-size:clamp(12px,1.2vw,13.5px);font-weight:700;cursor:pointer;',
    'background:rgba(255,255,255,.06);color:var(--tm-ink);border:1.5px solid var(--tm-line);',
    'border-radius:11px;padding:6px 12px;transition:background .12s,border-color .12s,color .12s}',
    '.tm-chip:hover{border-color:var(--tm-gold);color:#fff}',
    '.tm-chip.on{background:var(--tm-gold);border-color:var(--tm-gold);color:var(--tm-gold-ink) !important}',
    '.tm-manual{display:flex;align-items:center;gap:6px;font-size:12px;font-weight:700;color:var(--tm-dim)}',
    '.tm-inp{width:clamp(108px,11vw,128px);font:inherit;font-size:13.5px;font-weight:700;text-align:center !important;direction:ltr !important;',
    'padding:7px 8px;border-radius:11px;border:1.5px solid rgba(255,255,255,.34);',
    'background:rgba(255,255,255,.14);color:var(--tm-ink);letter-spacing:.02em}',
    '.tm-inp::placeholder{color:rgba(248,242,228,.55);font-weight:600;letter-spacing:0}',
    '.tm-inp:focus{outline:none;border-color:var(--tm-gold);background:rgba(255,255,255,.2)}',
    '.tm-set{font:inherit;font-size:12.5px;font-weight:800;cursor:pointer;background:rgba(255,255,255,.1);',
    'color:var(--tm-ink);border:1.5px solid var(--tm-line);border-radius:11px;padding:7px 12px}',
    '.tm-set:hover{border-color:var(--tm-gold)}',
    '.tm-go{font:inherit;font-size:clamp(12.5px,1.2vw,14px);font-weight:800;cursor:pointer;',
    'background:var(--tm-gold);color:var(--tm-gold-ink) !important;border:1.5px solid var(--tm-gold);border-radius:12px;padding:8px 20px}',
    '.tm-reset{font:inherit;font-size:12.5px;font-weight:700;cursor:pointer;background:transparent;',
    'color:rgba(248,242,228,.72);border:1.5px solid transparent;border-radius:11px;padding:7px 10px}',
    '.tm-reset:hover{color:#fff}',
    '.tm-done{display:none;flex:1 1 100%;text-align:center;font-weight:800;',
    'font-size:clamp(13px,1.5vw,15px);color:#fff;background:#c0392b;border-radius:12px;padding:9px 12px}',
    '.tm-done.show{display:block}',
    '@media (max-width:600px){.tm-wrap{gap:8px 10px;padding:11px 12px}.tm-spacer{display:none}',
    '.tm-left{width:100%;flex-direction:row;align-items:baseline;justify-content:space-between}',
    '.tm-disp{font-size:26px}.tm-inp{width:118px}}',
    '@media (prefers-color-scheme:dark){',
    '.tm-wrap{background:linear-gradient(160deg,#1d3a5c,#14283f);border-color:#2b4d73;box-shadow:0 6px 18px rgba(0,0,0,.4)}',
    '.tm-chip{background:rgba(255,255,255,.09);border-color:rgba(255,255,255,.3)}',
    '.tm-inp{background:rgba(255,255,255,.16);border-color:rgba(255,255,255,.34)}',
    '.tm-set{background:rgba(255,255,255,.13);border-color:rgba(255,255,255,.3)}',
    '}'
  ].join('');
  var st = document.createElement('style');
  st.textContent = css;
  document.head.appendChild(st);

  var wrap = document.createElement('div');
  wrap.id = 'exam-timer';
  wrap.className = 'tm-wrap';
  wrap.innerHTML =
    '<div class="tm-left"><span class="tm-label">Exam timer</span>' +
    '<span class="tm-disp" id="tm-disp">00:00</span></div>' +
    '<div class="tm-spacer"></div>' +
    '<div class="tm-group">' +
      '<button class="tm-chip" data-min="30">30</button>' +
      '<button class="tm-chip" data-min="45">45</button>' +
      '<button class="tm-chip" data-min="60">60</button>' +
      '<button class="tm-chip" data-min="90">90</button>' +
    '</div>' +
    '<div class="tm-manual">' +
      '<input class="tm-inp" id="tm-inp" type="text" inputmode="numeric" autocomplete="off" ' +
      'placeholder="45 or 1:30" aria-label="Set time in minutes, or hours:minutes">' +
      '<button class="tm-set" id="tm-set">Set</button>' +
    '</div>' +
    '<div class="tm-group">' +
      '<button class="tm-go" id="tm-go">Start</button>' +
      '<button class="tm-reset" id="tm-reset">Reset</button>' +
    '</div>' +
    '<div class="tm-done" id="tm-done">Time\'s up — you can still review and check the answers</div>';

  var host = document.querySelector('.wrap') || document.body;
  host.insertBefore(wrap, host.firstChild);

  var disp = wrap.querySelector('#tm-disp');
  var inp = wrap.querySelector('#tm-inp');
  var setBtn = wrap.querySelector('#tm-set');
  var goBtn = wrap.querySelector('#tm-go');
  var resetBtn = wrap.querySelector('#tm-reset');
  var done = wrap.querySelector('#tm-done');
  var total = 0, left = 0, running = false, tick = null, endAt = 0;
  var MAX = 600 * 60;

  function fmt(sec) {
    sec = Math.max(0, Math.round(sec));
    var h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    function p(n) { return (n < 10 ? '0' : '') + n; }
    return h > 0 ? h + ':' + p(m) + ':' + p(s) : p(m) + ':' + p(s);
  }
  function parseTime(v) {
    v = (v || '').toString().trim().toLowerCase().replace(/\s+/g, '');
    if (!v) return 0;
    var h = 0, m = 0, s = 0, mt;
    if ((mt = v.match(/^(\d+(?:[.,]\d+)?)h(?:(\d+(?:[.,]\d+)?)m?)?$/))) {
      h = parseFloat(mt[1].replace(',', '.')); if (mt[2]) m = parseFloat(mt[2].replace(',', '.'));
    } else if ((mt = v.match(/^(\d+(?:[.,]\d+)?)m$/))) {
      m = parseFloat(mt[1].replace(',', '.'));
    } else if (v.indexOf(':') > -1) {
      var p = v.split(':');
      if (p.length === 2) { h = parseFloat(p[0]) || 0; m = parseFloat(p[1]) || 0; }
      else if (p.length === 3) { h = parseFloat(p[0]) || 0; m = parseFloat(p[1]) || 0; s = parseFloat(p[2]) || 0; }
      else return 0;
    } else {
      var n = parseFloat(v.replace(',', '.'));
      if (isNaN(n)) return 0;
      m = n;
    }
    var sec = Math.round(h * 3600 + m * 60 + s);
    if (sec > MAX) sec = MAX;
    return sec;
  }
  function paint() {
    disp.textContent = fmt(left);
    disp.classList.toggle('low', total > 0 && left <= 60);
  }
  function stop() {
    running = false;
    if (tick) { clearInterval(tick); tick = null; }
    goBtn.textContent = left > 0 && left < total ? 'Resume' : 'Start';
  }
  function run() {
    if (running || left <= 0) return;
    endAt = Date.now() + left * 1000;
    running = true;
    goBtn.textContent = 'Pause';
    tick = setInterval(function () {
      left = Math.max(0, (endAt - Date.now()) / 1000);
      paint();
      if (left <= 0) { stop(); done.classList.add('show'); goBtn.textContent = 'Start'; }
    }, 200);
  }
  function setSeconds(sec) {
    stop();
    done.classList.remove('show');
    total = Math.max(0, Math.round(sec));
    left = total;
    paint();
    goBtn.textContent = 'Start';
  }
  function commitInput(startAfter) {
    var sec = parseTime(inp.value);
    if (!sec) return false;
    Array.prototype.forEach.call(wrap.querySelectorAll('.tm-chip'), function (x) { x.classList.remove('on'); });
    setSeconds(sec);
    if (startAfter) run();
    return true;
  }
  Array.prototype.forEach.call(wrap.querySelectorAll('.tm-chip'), function (b) {
    b.addEventListener('click', function () {
      Array.prototype.forEach.call(wrap.querySelectorAll('.tm-chip'), function (x) { x.classList.remove('on'); });
      b.classList.add('on');
      inp.value = '';
      setSeconds(parseInt(b.dataset.min, 10) * 60);
    });
  });
  inp.addEventListener('input', function () {
    var sec = parseTime(inp.value);
    if (sec) {
      Array.prototype.forEach.call(wrap.querySelectorAll('.tm-chip'), function (x) { x.classList.remove('on'); });
      stop();
      done.classList.remove('show');
      total = sec; left = sec;
      paint();
      goBtn.textContent = 'Start';
    }
  });
  inp.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') { e.preventDefault(); commitInput(true); inp.blur(); }
  });
  setBtn.addEventListener('click', function () { commitInput(false); inp.blur(); });
  goBtn.addEventListener('click', function () {
    if (running) { stop(); return; }
    if (left <= 0) {
      if (!commitInput(true)) return;
      return;
    }
    done.classList.remove('show');
    run();
  });
  resetBtn.addEventListener('click', function () {
    Array.prototype.forEach.call(wrap.querySelectorAll('.tm-chip'), function (x) { x.classList.remove('on'); });
    inp.value = '';
    total = 0; left = 0;
    done.classList.remove('show');
    stop(); paint(); goBtn.textContent = 'Start';
  });
  paint();
  window.__examTimer = { setMinutes: function (m) { setSeconds(m * 60); }, start: run, stop: stop, parse: parseTime };
})();
