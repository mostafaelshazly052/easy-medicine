/* Easy Medicine - the question runner.
   Adds a Practise button to a lecture page and opens its bank one question at a
   time, with the answer and explanation revealed on tap. */
(function () {
  var self = (document.currentScript && document.currentScript.src) || '';
  var root = self ? new URL('.', self).href : new URL('../', location.href).href;
  var page = location.pathname.split('/').pop().replace(/\.html$/, '');
  var bankUrl = root + 'questions/' + page + '.json';
  var bank = null;

  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }

  var CSS = ''
    + '.qp-pill{position:fixed;right:14px;bottom:calc(122px + env(safe-area-inset-bottom));z-index:41;'
    + 'display:flex;align-items:center;gap:9px;padding:12px 17px;border-radius:99px;border:0;'
    + 'background:linear-gradient(135deg,#5eead4,#a3e635);color:#06211d;font:700 13px/1 Inter,system-ui,sans-serif;'
    + 'letter-spacing:.01em;box-shadow:0 12px 30px rgba(94,234,212,.28);cursor:pointer}'
    + '.qp-pill b{font-weight:800;background:rgba(6,33,29,.16);padding:3px 8px;border-radius:99px;font-size:11px}'
    + '.qp{position:fixed;inset:0;z-index:90;background:#070c0e;color:#e8f1ef;display:flex;flex-direction:column;'
    + 'font:400 15px/1.5 Inter,system-ui,-apple-system,sans-serif;-webkit-font-smoothing:antialiased}'
    + '.qp[hidden]{display:none}'
    + '.qp-bar{display:flex;align-items:center;gap:10px;padding:14px 16px 10px}'
    + '.qp-cnt{font:600 12px/1 Inter,sans-serif;color:#8fa6a2;letter-spacing:.04em}'
    + '.qp-x{margin-left:auto;width:32px;height:32px;border-radius:99px;background:#0e1618;border:1px solid #2a3a3c;'
    + 'color:#8fa6a2;font-size:15px;line-height:1;display:grid;place-items:center;cursor:pointer}'
    + '.qp-prog{height:3px;margin:0 16px;background:#1e2b2d;border-radius:99px;overflow:hidden}'
    + '.qp-prog i{display:block;height:100%;background:linear-gradient(90deg,#5eead4,#a3e635);transition:width .25s}'
    + '.qp-body{flex:1;overflow:auto;padding:20px 16px 8px}'
    + '.qp-tag{font:700 9.5px/1 Inter,sans-serif;letter-spacing:.18em;color:#5eead4;text-transform:uppercase}'
    + '.qp-q{margin:10px 0 0;font:700 19px/1.35 "Space Grotesk",Inter,sans-serif;letter-spacing:-.01em}'
    + '.qp-opt{display:flex;align-items:flex-start;gap:11px;width:100%;margin-top:10px;padding:14px;border-radius:14px;'
    + 'background:#0e1618;border:1px solid #2a3a3c;color:#e8f1ef;font:400 14.5px/1.4 Inter,sans-serif;text-align:left;cursor:pointer}'
    + '.qp-opt em{flex:0 0 auto;width:24px;height:24px;border-radius:8px;background:#121e20;color:#8fa6a2;'
    + 'display:grid;place-items:center;font:700 11px/1 Inter,sans-serif;font-style:normal}'
    + '.qp-opt.ok{border-color:rgba(163,230,53,.55);background:rgba(163,230,53,.12)}'
    + '.qp-opt.ok em{background:#a3e635;color:#0a1410}'
    + '.qp-opt.no{border-color:rgba(248,113,113,.5);background:rgba(248,113,113,.1)}'
    + '.qp-opt.no em{background:#f87171;color:#1a0b0b}'
    + '.qp-ex{margin-top:14px;padding:14px;border-radius:14px;background:#121e20;border-left:3px solid #5eead4;'
    + 'font-size:13.5px;line-height:1.6;color:#cfe3de}'
    + '.qp-ex b{display:block;margin-bottom:5px;color:#5eead4}'
    + '.qp-foot{display:flex;gap:10px;padding:12px 16px calc(16px + env(safe-area-inset-bottom))}'
    + '.qp-btn{flex:1;padding:15px;border-radius:14px;border:0;font:700 14px/1 Inter,sans-serif;letter-spacing:.02em;cursor:pointer}'
    + '.qp-next{background:#a3e635;color:#0a1410}'
    + '.qp-next[disabled]{opacity:.4;cursor:default}'
    + '.qp-ghost{flex:0 0 96px;background:#0e1618;border:1px solid #2a3a3c;color:#8fa6a2}'
    + '.qp-done{text-align:center;padding-top:36px}'
    + '.qp-score{font:700 46px/1 "Space Grotesk",Inter,sans-serif;color:#a3e635}'
    + '.qp-done p{margin-top:10px;color:#8fa6a2;font-size:14px}'
    + '.qp-miss{margin-top:20px;text-align:left}'
    + '.qp-miss div{padding:11px 13px;margin-top:8px;border-radius:12px;background:#0e1618;border:1px solid #1e2b2d;font-size:13px}'
    + '.qp-miss s{display:block;margin-top:4px;color:#a3e635;text-decoration:none}';

  function style() {
    var s = document.createElement('style');
    s.id = 'qp-css';
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  function open() {
    var i = 0, picked = [], sheet = el('div', 'qp');
    sheet.setAttribute('role', 'dialog');
    sheet.setAttribute('aria-label', 'Practise questions');

    var bar = el('div', 'qp-bar');
    var cnt = el('span', 'qp-cnt');
    var x = el('button', 'qp-x', '&#10005;');
    x.setAttribute('aria-label', 'Close');
    bar.appendChild(cnt); bar.appendChild(x);
    var prog = el('div', 'qp-prog', '<i></i>');
    var body = el('div', 'qp-body');
    var foot = el('div', 'qp-foot');
    sheet.appendChild(bar); sheet.appendChild(prog); sheet.appendChild(body); sheet.appendChild(foot);
    document.body.appendChild(sheet);
    document.documentElement.style.overflow = 'hidden';

    function close() {
      sheet.remove();
      document.documentElement.style.overflow = '';
    }
    x.onclick = close;

    function draw() {
      var q = bank[i];
      cnt.textContent = 'Question ' + (i + 1) + ' of ' + bank.length;
      prog.firstChild.style.width = Math.round((i / bank.length) * 100) + '%';
      body.innerHTML = '';
      body.scrollTop = 0;
      body.appendChild(el('div', 'qp-tag', 'Multiple choice'));
      body.appendChild(el('div', 'qp-q', esc(q.q)));
      var answered = picked[i] != null;
      q.o.forEach(function (o, k) {
        var b = el('button', 'qp-opt' + (answered ? (k === q.a ? ' ok' : (k === picked[i] ? ' no' : '')) : ''),
          '<em>' + 'ABCDEFG'[k] + '</em><span>' + esc(o) + '</span>');
        if (!answered) b.onclick = function () { pick(k); };
        body.appendChild(b);
      });
      if (answered) {
        var ex = el('div', 'qp-ex', '<b>Answer: ' + 'ABCDEFG'[q.a] + ' &middot; ' + esc(q.o[q.a]) + '</b>' + esc(q.e || ''));
        body.appendChild(ex);
      }
      foot.innerHTML = '';
      var back = el('button', 'qp-btn qp-ghost', 'Back');
      back.disabled = i === 0;
      back.onclick = function () { if (i > 0) { i--; draw(); } };
      var next = el('button', 'qp-btn qp-next', i === bank.length - 1 ? 'Finish' : (answered ? 'Next question' : 'Skip'));
      next.onclick = function () {
        if (i === bank.length - 1) return summary();
        i++; draw();
      };
      foot.appendChild(back); foot.appendChild(next);
    }

    function pick(k) {
      picked[i] = k;
      draw();
      var f = foot.querySelector('.qp-next');
      if (f) f.focus({ preventScroll: true });
    }

    function summary() {
      var right = picked.reduce(function (n, p, k) { return n + (p === bank[k].a ? 1 : 0); }, 0);
      var seen = picked.filter(function (p) { return p != null; }).length;
      cnt.textContent = 'Result';
      prog.firstChild.style.width = '100%';
      body.innerHTML = '';
      var wrap = el('div', 'qp-done');
      wrap.appendChild(el('div', 'qp-score', right + ' / ' + bank.length));
      wrap.appendChild(el('p', 'done', 'You answered ' + seen + ' of ' + bank.length + '.'));
      var miss = el('div', 'qp-miss');
      bank.forEach(function (q, k) {
        if (picked[k] === q.a) return;
        miss.appendChild(el('div', '',
          '<b>' + (k + 1) + '. ' + esc(q.q.slice(0, 110)) + '</b><s>' + 'ABCDEFG'[q.a] + ' &middot; ' + esc(q.o[q.a]) + '</s>'));
      });
      if (miss.childNodes.length) {
        wrap.appendChild(el('div', 'qp-tag', 'Review these'));
        wrap.appendChild(miss);
      }
      body.appendChild(wrap);
      foot.innerHTML = '';
      var again = el('button', 'qp-btn qp-ghost', 'Again');
      again.onclick = function () { i = 0; picked = []; draw(); };
      var done = el('button', 'qp-btn qp-next', 'Done');
      done.onclick = close;
      foot.appendChild(again); foot.appendChild(done);
    }

    draw();
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function start() {
    style();
    fetch(bankUrl, { cache: 'no-cache' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        if (!d || !d.length) return;
        bank = d;
        var pill = el('button', 'qp-pill', 'Practise <b>' + bank.length + '</b>');
        pill.onclick = open;
        document.body.appendChild(pill);
        if (/[?&]practice=1/.test(location.search)) open();
      })
      .catch(function () {});
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
