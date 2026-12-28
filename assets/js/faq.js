/*!
 * faq.js: the FAQ accordion of the homepage, /steam-analysis/ and /freelance-game-producer/.
 * The answer opens and closes by height with a fade, on the timing of the calculator panels, and the + turns
 * into a -. A click halfway turns the movement around from where it is. Reduced motion: opens and closes at once.
 */
(function () {
  'use strict';
  var OPEN = 420, CLOSE = 300, EASE = 'cubic-bezier(0.16, 1, 0.3, 1)';
  var reduce = matchMedia('(prefers-reduced-motion: reduce)');

  function now(el) {
    var s = getComputedStyle(el);
    return { height: s.height, paddingBottom: s.paddingBottom, opacity: s.opacity };
  }
  function toggle(btn, open) {
    var box = document.getElementById(btn.getAttribute('aria-controls')), run = box && box.__faq;
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    btn.setAttribute('aria-label', open ? 'Hide answer' : 'Show answer');
    if (!box) return;
    var shut = { height: '0px', paddingBottom: '0px', opacity: 0 };
    var from = box.hidden ? shut : now(box);        // where it is, also halfway through a movement
    if (run) { box.__faq = null; run.cancel(); }
    if (reduce.matches || !box.animate) { box.hidden = !open; box.style.overflow = ''; return; }
    box.hidden = false;
    var to = open ? now(box) : shut;
    box.style.overflow = 'hidden';
    run = box.__faq = box.animate([from, to], { duration: open ? OPEN : CLOSE, easing: EASE, fill: 'both' });     // fill: no frame at full height before the start or after the end
    run.onfinish = function () {
      if (box.__faq !== run) return;
      box.__faq = null; box.hidden = !open; box.style.overflow = ''; run.cancel();
    };
  }

  document.querySelectorAll('.faq-toggle').forEach(function (btn) {
    var icon = btn.querySelector('.toggle-icon');
    if (icon) { icon.textContent = ''; icon.classList.add('faq-bars'); }       // two bars, so the + can turn into a -
    btn.addEventListener('click', function () { toggle(btn, btn.getAttribute('aria-expanded') !== 'true'); });
  });
  document.querySelectorAll('.faq-header').forEach(function (header) {
    header.addEventListener('click', function (e) {
      if (e.target.closest('.faq-toggle')) return;
      var btn = header.querySelector('.faq-toggle');
      if (btn) btn.click();
    });
  });
})();
