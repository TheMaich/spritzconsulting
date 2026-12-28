/*!
 * elastic-type.js: the clay words of the homepage headline stretch like elastic under the mouse (desktop only).
 * Decision 25 Dec 2026, after the "Elastic type" example Michele sent: on hover only, letter by letter.
 *
 * The letters nearest the pointer grow wider and bolder, never taller; the other letters of the same word are pressed
 * narrower, so the word keeps its width and nothing around it moves. Each letter has its own spring, so the
 * stretch follows the pointer along the word and glides back to rest, with no rebound, when it leaves.
 *
 * Each letter's box keeps a fixed width, so the bolder weight and the stretch never change the layout and
 * frame-fit.js measures the same headline.
 * Off: below 901px, on touch screens, under reduced motion.
 */
(function () {
  'use strict';
  var h1 = document.querySelector('.hero-h1'), header = document.querySelector('#site-header');
  if (!h1 || !header) return;
  var gate = matchMedia('(min-width: 901px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');

  var WIDE = 1.6;                        // growth of the letter under the pointer, as a share of its own width
  var THIN = 400, BOLD = 700;            // weight at rest and under the pointer (the range of the headline font)
  var EXTRA = 0.03;                      // the font stops at 700: an outline in the same colour takes it further (em)
  var REACH = 0.42;                      // how far the stretch spreads to the letters beside it (em)
  var STIFF = 400, DAMP = 40;            // spring of each letter. DAMP = 2 * sqrt(STIFF): it stops on its width, never past it

  var words = null, html = '', fs = 0;
  var raf = 0, last = 0, mx = -1, my = -1;

  function box(text) {
    var s = document.createElement('span'); s.textContent = text; s.style.display = 'inline-block'; return s;
  }
  // Every letter of a clay word becomes a box that can stretch. Desktop only.
  function split() {
    html = h1.innerHTML; words = [];
    h1.setAttribute('aria-label', h1.textContent.replace(/\s+/g, ' ').trim());     // read as words, not letters
    h1.style.position = 'relative';
    var size = parseFloat(getComputedStyle(h1).fontSize), range = document.createRange();
    h1.querySelectorAll('em').forEach(function (n) {
      // Boxes lose the kerning between letters, so each letter is put back where the plain word had it.
      var t = n.firstChild, at = [], text = n.textContent, left = n.getBoundingClientRect().left;
      for (var i = 0; i < text.length; i++) { range.setStart(t, i); range.setEnd(t, i + 1); at.push(range.getBoundingClientRect().left - left); }
      n.textContent = ''; n.style.cssText += ';display:inline-block;position:relative;white-space:nowrap';
      var letters = text.split('').map(function (ch) { var el = box(ch); n.appendChild(el); return { el: el, e: 0, v: 0, t: 0 }; });
      letters.forEach(function (l, i) {
        var off = at[i] - (l.el.getBoundingClientRect().left - n.getBoundingClientRect().left);
        if (Math.abs(off) > 0.02) l.el.style.marginLeft = (off / size).toFixed(4) + 'em';
      });
      // A bold letter is wider by itself: remember by how much, then fix the box at its width at rest.
      letters.forEach(function (l) {
        var w0 = l.el.getBoundingClientRect().width;
        l.el.style.fontWeight = BOLD; l.fat = l.el.getBoundingClientRect().width / w0 - 1; l.el.style.fontWeight = '';
        l.w0 = w0;
      });
      letters.forEach(function (l) { l.el.style.width = (l.w0 / size).toFixed(4) + 'em'; });
      words.push({ el: n, letters: letters });
    });
  }
  function restore() {
    cancelAnimationFrame(raf); raf = 0;
    if (words) { h1.innerHTML = html; h1.removeAttribute('aria-label'); h1.style.position = ''; words = null; }
  }

  // Boxes at rest. The offset sizes ignore the transforms, so this is safe at any moment.
  function measure() {
    fs = parseFloat(getComputedStyle(h1).fontSize);
    words.forEach(function (w) {
      w.x = w.el.offsetLeft; w.y = w.el.offsetTop; w.w = w.el.offsetWidth; w.h = w.el.offsetHeight;
      w.letters.forEach(function (l) { l.x = l.el.offsetLeft; l.w = l.el.offsetWidth; l.el.style.transformOrigin = '0 0'; });
    });
  }

  // Which letters the pointer pulls. It is tested against the boxes at rest, so a moving letter never flickers.
  function aim() {
    var b = h1.getBoundingClientRect(), x = mx - b.left, y = my - b.top, free = my > header.getBoundingClientRect().bottom, any = false;
    words.forEach(function (w) {
      var on = free && x >= w.x && x <= w.x + w.w && y >= w.y && y <= w.y + w.h;
      any = any || on;
      w.letters.forEach(function (l) {
        var d = (x - w.x - l.x - l.w / 2) / (fs * REACH);
        l.t = on ? Math.exp(-d * d) : 0;
      });
    });
    return any;
  }

  function draw() {
    words.forEach(function (w) {
      var total = 0, want = 0;
      w.letters.forEach(function (l) { l.n = l.w * Math.max(0.3, 1 + WIDE * l.e); total += l.w; want += l.n; });
      var fit = total / want, x = 0, x0 = 0;             // the word keeps its width: what one letter gains, the others give
      w.letters.forEach(function (l) {
        var heavy = Math.max(0, Math.min(1, l.e)), sx = l.n * fit / l.w / (1 + l.fat * heavy);
        l.el.style.fontWeight = heavy < 0.01 ? '' : Math.round(THIN + (BOLD - THIN) * heavy);
        l.el.style.webkitTextStroke = heavy < 0.01 ? '' : (EXTRA * heavy).toFixed(4) + 'em currentColor';
        l.el.style.transform = Math.abs(sx - 1) < 0.0005 && Math.abs(x - x0) < 0.05 ? ''
          : 'translateX(' + (x - x0).toFixed(2) + 'px) scaleX(' + sx.toFixed(4) + ')';
        x += l.n * fit; x0 += l.w;
      });
    });
  }

  function tick(now) {
    raf = 0;
    if (!words) return;
    var dt = Math.min(0.05, (now - last) / 1000 || 0.016), n = Math.ceil(dt / 0.008), busy = false; last = now;
    aim();
    words.forEach(function (w) { w.letters.forEach(function (l) {
      for (var s = 0; s < n; s++) { l.v += ((l.t - l.e) * STIFF - l.v * DAMP) * dt / n; l.e += l.v * dt / n; if (l.e < 0 || l.e > 1) { l.e = l.e < 0 ? 0 : 1; l.v = 0; } }
      if (Math.abs(l.t - l.e) > 0.001 || Math.abs(l.v) > 0.01) busy = true; else { l.e = l.t; l.v = 0; }
    }); });
    draw();
    if (busy) raf = requestAnimationFrame(tick);
  }
  function wake() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }
  function moving() { return words.some(function (w) { return w.letters.some(function (l) { return l.e || l.t; }); }); }
  function check() { if (words && (aim() || moving())) wake(); }

  function setup() {
    if (gate.matches) { if (!words) split(); measure(); check(); } else restore();
  }
  addEventListener('pointermove', function (e) { if (e.pointerType !== 'mouse') return; mx = e.clientX; my = e.clientY; check(); }, { passive: true });
  document.documentElement.addEventListener('pointerleave', function () { mx = my = -1; check(); });
  addEventListener('scroll', check, { passive: true });
  // The letters are measured in the headline font, so the split waits for it.
  (document.fonts && document.fonts.ready || Promise.resolve()).then(function () {
    setup();
    addEventListener('framefit', setup); addEventListener('resize', setup); gate.addEventListener('change', setup);
  });
})();
