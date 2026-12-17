/*!
 * type-steps.js: the homepage uses five text sizes on screen, no more (Michele, 13 Dec 2026).
 *
 * Steps: 14 (small text), 18 (body), 28 (card titles, questions), 48 (section titles) and 96px
 * (hero headline, footer line). Every element with its own text takes the step nearest (on a log
 * scale) to the size its CSS gives it, as it shows on screen: inside a section that frame-fit.js
 * zooms, the font size is the step divided by the zoom, so the text still shows at the step.
 *
 * window.__typeSteps.snap(root) re-snaps the text under root (frame-fit calls it after each zoom
 * change, before measuring). snapDown(el) takes the step at or under the current size, for text
 * that must not grow (the hero headline after it is fitted to the window).
 */
(function () {
  'use strict';
  var STEPS = [14, 18, 28, 48, 96];
  var orig = new WeakMap();                   // inline font-size each element had before the first snap

  function nearest(px) {
    var best = STEPS[0], d = Infinity;
    STEPS.forEach(function (s) { var x = Math.abs(Math.log(px / s)); if (x < d) { d = x; best = s; } });
    return best;
  }
  function below(px) {
    var best = STEPS[0];
    STEPS.forEach(function (s) { if (s <= px * 1.04) best = s; });   // a step up to 4% over still counts (94.8 takes 96)
    return best;
  }
  function zoomOf(el) {
    var z = 1;
    for (var e = el; e && e.style; e = e.parentElement) { var v = parseFloat(e.style.zoom); if (v) z *= v; }
    return z;
  }
  // Dialogs (the Steam order modal, frozen with the checkout) and anything marked data-ts-skip keep their own sizes.
  var SKIP = 'dialog, [data-ts-skip]';
  function hasText(e) {
    for (var n = e.firstChild; n; n = n.nextSibling) if (n.nodeType === 3 && n.textContent.trim()) return true;
    return false;
  }
  function size(e, step, z) {
    var v = step / z;
    e.style.fontSize = (Math.round(v * 100) / 100) + 'px';
  }
  // Document order, so a parent is snapped before a child that sizes itself in em reads it.
  function snap(root) {
    root = root || document.body;
    if (!root) return;
    var list = [];
    if (root.nodeType === 1 && root.closest(SKIP)) return;
    if (root.nodeType === 1 && hasText(root) && !root.hasAttribute('data-ts-hold')) list.push(root);
    root.querySelectorAll('*').forEach(function (e) {
      if (e.namespaceURI !== 'http://www.w3.org/1999/xhtml') return;     // SVG text keeps its own size
      var t = e.tagName;
      if (t === 'SCRIPT' || t === 'STYLE' || t === 'NOSCRIPT' || t === 'TEMPLATE') return;
      if (hasText(e) && !e.hasAttribute('data-ts-hold') && !e.closest(SKIP)) list.push(e);
    });
    list.forEach(function (e) {
      if (!orig.has(e)) orig.set(e, e.style.fontSize);
      e.style.fontSize = orig.get(e);
      var z = zoomOf(e), fs = parseFloat(getComputedStyle(e).fontSize);
      if (fs > 0) size(e, nearest(fs * z), z);
    });
  }
  function snapDown(el) {
    if (!el) return;
    var z = zoomOf(el), fs = parseFloat(getComputedStyle(el).fontSize);
    if (fs > 0) size(el, below(fs * z), z);
    el.setAttribute('data-ts-hold', '');            // snap() leaves it alone until its owner clears this
  }

  // Back to the sizes the CSS gives (before a layout pass measures natural sizes).
  function reset(root) {
    (root || document.body).querySelectorAll('[style*="font-size"]').forEach(function (e) {
      if (orig.has(e) && !e.hasAttribute('data-ts-hold')) e.style.fontSize = orig.get(e);
    });
  }
  window.__typeSteps = { steps: STEPS, snap: snap, snapDown: snapDown, reset: reset, nearest: nearest };
  // frame-fit.js also re-snaps on every layout pass (desktop). Snapping is zoom-aware and gives the
  // same result when repeated, so running it again here catches text added later by other scripts.
  function own() { snap(document.body); }
  own();
  document.addEventListener('DOMContentLoaded', own);
  addEventListener('load', own);
  // On a phone the address bar hides and shows while scrolling, and each time fires a resize with the same
  // width. Snapping the whole page then froze the scroll (15 Dec 2026), so there only a new width counts.
  var t = null, w = innerWidth, touch = matchMedia('(hover: none) and (pointer: coarse)');
  addEventListener('resize', function () { if (touch.matches && innerWidth === w) return; w = innerWidth; clearTimeout(t); t = setTimeout(own, 120); });
})();
