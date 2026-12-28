/* MODULARY: "leave details" inside the tools (owner, 28.12.2026).
   Inside the site: the page that holds this one has a strip with the form, so here a button appears only while the tour is in full screen (the strip is hidden then) and asks that page to open its form.
   Opened directly (SPACE or GENESIS by their own address): the button is always in the tour, and one more is on the home screen; both open the site's contact page in a new tab. No details are collected here. */
(function () {
  var HOST = 'https://modulary.co.il', IN = window.parent !== window, D = document;
  var css = D.createElement('style');
  css.textContent = '.mpl .mpl-walk .mct-w{position:absolute;top:12px;inset-inline-end:12px;min-height:44px;padding:0 16px;border-radius:12px;border:0;background:#f8dc55!important;color:#16130f!important;font:700 15px/1 Heebo,system-ui,sans-serif;cursor:pointer}'
    + '.mpl .mpl-walk .mct-w[hidden]{display:none!important}.mct-w:focus-visible,.mct-h:focus-visible{outline:3px solid #fff;outline-offset:2px}'
    + '.mh .mh-acts .mct-h{justify-content:center;text-decoration:none}';
  D.head.appendChild(css);
  var full = function () { return !!(D.fullscreenElement || D.webkitFullscreenElement); };
  var ask = function () { if (IN) { try { window.parent.postMessage({ source: 'modulary-ui', contact: true }, HOST); } catch (e) {} } else window.open(HOST + '/%D7%A6%D7%95%D7%A8-%D7%A7%D7%A9%D7%A8/', '_blank', 'noopener'); };
  var sync = function () {
    var w = D.querySelector('.mpl-walk'), b;
    if (w && !(b = w.querySelector('.mct-w'))) {
      b = D.createElement('button'); b.type = 'button'; b.className = 'mct-w'; b.textContent = 'השאירו פרטים';
      ['pointerdown', 'mousedown', 'touchstart'].forEach(function (n) { b.addEventListener(n, function (e) { e.stopPropagation(); }, { passive: true }); }); /* a press on the button does not turn the view */
      b.addEventListener('click', function (e) { e.stopPropagation(); ask(); });
      w.appendChild(b);
    }
    if (b) { var hide = IN && !full(); if (b.hidden !== hide) b.hidden = hide; }
    var a = !IN && D.querySelector('.mh-acts');
    if (a && !a.querySelector('.mct-h')) { var h = D.createElement('button'); h.type = 'button'; h.className = 'mh-b line mct-h'; h.textContent = 'השאירו פרטים'; h.style.setProperty('grid-column', '1 / -1', 'important'); h.addEventListener('click', ask); a.appendChild(h); }
  };
  D.addEventListener('fullscreenchange', sync); D.addEventListener('webkitfullscreenchange', sync);
  setInterval(sync, 500); sync();
})();
