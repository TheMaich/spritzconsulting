/* Mobile menu: a link that leaves the page closes the menu at once, without the closing animation
   (assets/css/mobile-menu.css), so the page transition starts from a clean page. Links to a section of the
   same page, and links that open a new tab, keep the animation. Load it with defer on every page with the menu. */
(function () {
  'use strict';
  var menu = document.getElementById('mobile-menu');
  if (!menu) return;
  menu.addEventListener('click', function (e) {
    var a = e.target.closest('a[href]');
    if (!a || a.target === '_blank') return;
    var samePage = a.pathname === location.pathname && a.host === location.host && a.hash;
    menu.classList.toggle('is-leaving', !samePage);
  }, true);   /* capture: before the page's own handler closes the menu */
  addEventListener('pageshow', function () { menu.classList.remove('is-leaving'); });
  var open = document.getElementById('menu-open');
  if (open) open.addEventListener('click', function () { menu.classList.remove('is-leaving'); }, true);
})();
