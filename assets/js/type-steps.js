/*!
 * type-steps.js: the homepage uses five text sizes on screen, no more (Michele, 13 Dec 2026).
 *
 * Steps: the site sizes in assets/css/fonts.css (--fs-label, --fs-body, --fs-subtitle, --fs-title and
 * --fs-display; the homepage has no caption text). On desktop the display step is 96px (hero headline). Every element with its own text takes the step nearest (on a log
 * scale) to the size its CSS gives it, as it shows on screen: inside a section that frame-fit.js
 * zooms, the font size is the step divided by the zoom, so the text still shows at the step.
 *
 * window.__typeSteps.snap(root) re-snaps the text under root (frame-fit calls it after each zoom
 * change, before measuring). fitTop(el) is for the hero headline after it is fitted to the window:
 * where 96px does not fit, the headline keeps its fitted size and that becomes the top step for the
 * whole page, so there are still five sizes (17 Dec 2026; before, the
 * headline fell to 48px as soon as 96px did not fit).
 */
(function () {
  'use strict';
  var STEPS = [14, 18, 28, 48, 96];
  // Title and subtitle are smaller on phones, so the steps are read again on every pass.
  function readSteps() {
    var cs = getComputedStyle(document.documentElement);
    ['label', 'body', 'subtitle', 'title', 'display'].forEach(function (n, i) {
      var v = parseFloat(cs.getPropertyValue('--fs-' + n));
      if (v) STEPS[i] = v;
    });
    if (innerWidth >= 901) STEPS[4] = 96;       // desktop: frame-fit.js fits the headline to the window, up to 96px
  }
  var top = 96;                               // the top step on this window: 96, or the fitted headline size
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
  // So does the logo: its size comes from fonts.css, the same on every page.
  var SKIP = 'dialog, [data-ts-skip], .wordmark';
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
    readSteps();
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
      if (e.parentElement && e.parentElement.closest('[data-ts-hold]')) return;   // the clay words of the headline follow it
      var z = zoomOf(e), fs = parseFloat(getComputedStyle(e).fontSize);
      if (fs > 0) { var s = Math.abs(fs - STEPS[3]) < 0.5 ? STEPS[3] : nearest(fs * z);   /* a section title keeps its step in a zoomed section */ size(e, s === STEPS[4] && s === 96 ? top : s, z); }
    });
  }
  function fitTop(el) {
    if (!el) return;
    readSteps();
    var z = zoomOf(el), fs = parseFloat(getComputedStyle(el).fontSize), step = below(fs * z), title = STEPS[3];
    if (!(fs > 0)) return;
    if (step === title) step = Math.max(title, Math.floor(fs * z));
    top = step > title ? step : 96;
    size(el, step, z);
    el.setAttribute('data-ts-hold', '');            // snap() leaves it alone until its owner clears this
  }

  // Back to the sizes the CSS gives (before a layout pass measures natural sizes).
  function reset(root) {
    top = 96;
    (root || document.body).querySelectorAll('[style*="font-size"]').forEach(function (e) {
      if (orig.has(e) && !e.hasAttribute('data-ts-hold')) e.style.fontSize = orig.get(e);
    });
  }
  window.__typeSteps = { steps: STEPS, snap: snap, fitTop: fitTop, reset: reset, nearest: nearest };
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
