/* Home button for every page.
   Sits next to the notifications bell when the page has one, otherwise next to the
   theme toggle, otherwise in the page header, otherwise as a small floating chip.
   The home page ships its own button in the header, so this script skips it. */
(function () {
  if (window.__medHome) return;
  window.__medHome = 1;
  if (document.querySelector('.cl-home')) return;

  var HOUSE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.3 11.6 12 2.2l9.7 9.4"/><path d="M5.1 10.4v9.9a1.5 1.5 0 0 0 1.5 1.5h10.8a1.5 1.5 0 0 0 1.5-1.5v-9.9"/></svg>';

  var CSS = ''
    + '.cl-home{display:inline-flex;align-items:center;justify-content:center;width:34px;height:34px;box-sizing:border-box;'
    + 'flex:0 0 auto;padding:0!important;margin:0 0 0 2px;border-radius:99px;cursor:pointer;text-decoration:none;'
    + 'background:rgba(15,59,54,.06);border:1px solid rgba(248,192,32,.85);color:#0f3b36;-webkit-tap-highlight-color:transparent}'
    + '.cl-home svg{width:17px;height:17px;display:block;margin:0!important}'
    + '.cl-home:hover{background:rgba(15,59,54,.12)}'
    + '.dark .cl-home{background:rgba(255,255,255,.10);color:#fffdf6}'
    + 'header.top{position:relative}'
    + '.cl-home.cl-top{position:absolute;top:10px;right:12px;margin:0;background:rgba(255,255,255,.10);color:#fffdf6}'
    + '.cl-home.cl-top:hover{background:rgba(255,255,255,.18)}'
    + '.cl-home.cl-float{position:fixed;top:calc(8px + env(safe-area-inset-top));right:8px;z-index:130;margin:0;'
    + 'background:rgba(15,59,54,.92);color:#fffdf6;box-shadow:0 4px 14px rgba(10,42,38,.28)}'
    + '@media (max-width:560px){.cl-home{width:30px;height:30px;margin-left:2px}.cl-home svg{width:15px;height:15px}}';

  function addCSS() {
    var st = document.createElement('style');
    st.id = 'med-home-style';
    st.appendChild(document.createTextNode(CSS));
    document.head.appendChild(st);
  }

  function make() {
    var a = document.createElement('a');
    a.className = 'cl-home';
    a.href = 'index.html';
    a.setAttribute('aria-label', 'Home');
    a.title = 'Home';
    a.innerHTML = HOUSE;
    return a;
  }

  function fallback() {
    var a = make();
    var tools = document.querySelector('.tools');
    if (tools) { tools.appendChild(a); return; }
    var theme = document.querySelector('#yn-theme') || document.querySelector('.tb');
    if (theme && theme.parentNode) { theme.parentNode.insertBefore(a, theme.nextSibling); return; }
    var top = document.querySelector('header.top');
    if (top) { a.className = 'cl-home cl-top'; top.appendChild(a); return; }
    a.className = 'cl-home cl-float';
    document.body.appendChild(a);
  }

  function boot() {
    addCSS();
    var tries = 0;
    (function tick() {
      var bell = document.querySelector('.cl-bell');
      if (bell && bell.parentNode) {
        var a = make();
        bell.parentNode.insertBefore(a, bell.nextSibling);
        return;
      }
      if (++tries > 15) { fallback(); return; }
      setTimeout(tick, 120);
    })();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
