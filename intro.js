/* Easy Medicine - the opening beat.
   Plays on a reload of the page you are on, and on a fresh tab.
   Skips when you move between pages inside the site. */
(function () {
  var K_PATH = 'em-intro-path';

  /* reload of the same path -> play. different path -> you navigated -> skip.
     fresh tab (nothing stored yet) -> play. the stored path is refreshed every load. */
  function shouldPlay() {
    var here = location.pathname, last = null, ok = true;
    try { last = sessionStorage.getItem(K_PATH); } catch (e) { ok = false; }
    try { sessionStorage.setItem(K_PATH, here); } catch (e) {}
    if (!ok) return true;
    return last === null || last === here;
  }

  function clamp(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function easeOut(x) { return 1 - Math.pow(1 - x, 3); }
  function easeInOut(x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function seg(t, a, b) { return clamp((t - a) / (b - a)); }
  function luminance(c) {
    var m = (c || '').match(/[\d.]+/g);
    if (!m || m.length < 3) return 0;
    return (0.2126 * +m[0] + 0.7152 * +m[1] + 0.0722 * +m[2]) / 255;
  }

  window.emIntro = function () {
    if (window.__emIntro) return;
    window.__emIntro = true;
    if (!shouldPlay()) return;

    var reduce = false;
    try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
    if (reduce) return;

    var root = document.documentElement;
    var cs = getComputedStyle(root);
    var bg = '';
    try { bg = getComputedStyle(document.body).backgroundColor || ''; } catch (e) {}
    if (!bg || /rgba\(0, 0, 0, 0\)|transparent/.test(bg)) bg = (cs.getPropertyValue('--bg') || '').trim() || '#070c0e';
    var dark = luminance(bg) < 0.5;
    var trace = dark ? '#a3e635' : '#4d7c0f';
    var glow = dark ? 'rgba(163,230,53,.45)' : 'rgba(15,118,110,.30)';

    var headEl = document.querySelector('header.top') || document.querySelector('header');
    var lineEl = document.querySelector('header.top') || document.querySelector('header .bar') || headEl;
    var mainEl = document.getElementById('app') || document.querySelector('main');
    var navEl = document.querySelector('nav.nav');

    var SETTLE = 'opacity .40s ease, transform .40s cubic-bezier(.22,.61,.36,1)';
    function hold(el, y, x) {
      if (!el) return;
      el.style.transition = 'none';
      el.style.opacity = '0';
      el.style.transform = 'translate(' + (x || '0') + ',' + y + 'px)';
    }
    function release(el, t) {
      if (!el) return;
      el.style.transition = t || SETTLE;
      el.style.opacity = '';
      el.style.transform = '';
    }
    function clear(el) {
      if (!el) return;
      el.style.transition = ''; el.style.opacity = ''; el.style.transform = '';
    }
    hold(headEl, -7);
    hold(mainEl, 12);
    hold(navEl, 12, '-50%');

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

    var rule = document.createElement('div');
    rule.style.cssText = 'position:absolute;left:0;right:0;height:1.5px;background:' + trace + ';opacity:0;box-shadow:0 0 10px ' + glow;
    box.appendChild(rule);

    document.body.appendChild(box);

    var vw = window.innerWidth || 390;
    var vh = window.innerHeight || 844;
    var baseY = vh * (430 / 844);
    var headBottom = lineEl ? lineEl.getBoundingClientRect().bottom : 57;
    var targetY = Math.round(headBottom) - 1;
    var dy = targetY - baseY;
    rule.style.top = targetY + 'px';
    svg.style.transformOrigin = '50% ' + baseY.toFixed(1) + 'px';

    var LEN = 0;
    try { LEN = path.getTotalLength(); } catch (e) { LEN = 900; }
    path.style.strokeDasharray = LEN;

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
    setTimeout(function () { release(headEl); }, 1320);
    setTimeout(function () {
      release(mainEl, 'opacity .52s ease, transform .52s cubic-bezier(.22,.61,.36,1)');
      release(navEl, 'opacity .52s ease, transform .52s cubic-bezier(.22,.61,.36,1)');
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

    /* last resort: if rAF is throttled away, still put the page back */
    setTimeout(function () {
      clear(headEl); clear(mainEl); clear(navEl);
      if (box.parentNode) box.parentNode.removeChild(box);
    }, 2400);
  };

  /* pages that do not build their own chrome (the lecture files) run it themselves */
  if (!document.getElementById('app')) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', window.emIntro);
    else window.emIntro();
  }
})();
