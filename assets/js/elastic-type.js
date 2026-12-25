/*!
 * elastic-type.js: the clay words of the homepage headline stretch like elastic (desktop only).
 * Decision 25 Dec 2026, after the "Elastic type" example Michele sent.
 *
 * One clay word after the other grows tall and wide while the other clay words are pressed flatter and
 * narrower. The white words keep their shape and slide to make room. It runs with the scroll through the
 * hero, both ways. The desktop hero leaves the screen in under a second (frame-fit.js), so the run also
 * plays by itself when the headline has appeared and each time the reader scrolls back up to it.
 *
 * Only transforms: the layout never changes, so frame-fit.js measures the same headline. The rows grow
 * upwards from the last one, into the space under the header, so the intro and the button never move.
 * Off: below 901px, on touch screens, under reduced motion.
 */
(function () {
  'use strict';
  var h1 = document.querySelector('.hero-h1'), header = document.querySelector('#site-header');
  if (!h1 || !header || !h1.animate) return;
  var gate = matchMedia('(min-width: 901px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');

  var TALL = 0.8, WIDE = 0.4;            // most growth of a word: height and width, as a share of its own
  var PRESS = 0.3;                       // how far the other clay words are pressed while one grows
  var NARROW = 0.6;                      // a pressed word never gets narrower than this
  var STIFF = 420, DAMP = 24;            // spring: about 8% overshoot
  var INTRO = 2100;                      // the one automatic run (ms)
  var ASC = 0.74, DESC = 0.2;            // letter height above and below the baseline (em)

  var words = null, clay = [], rows = [], html = '', width = 0, fs = 0, room = 0, travel = 1, away = false;
  var raf = 0, last = 0, introAt = 0;

  // Every word becomes a box that can move. Done only on desktop; phones keep the plain headline.
  function split() {
    html = h1.innerHTML; words = [];
    [].slice.call(h1.childNodes).forEach(function (n) {
      if (n.nodeType === 1 && n.tagName === 'EM') { words.push({ el: n, clay: true }); return; }
      if (n.nodeType !== 3) return;
      var frag = document.createDocumentFragment();
      n.data.split(/(\s+)/).forEach(function (t) {
        if (!t) return;
        if (/^\s+$/.test(t)) { frag.appendChild(document.createTextNode(' ')); return; }
        var s = document.createElement('span'); s.textContent = t; frag.appendChild(s); words.push({ el: s, clay: false });
      });
      h1.replaceChild(frag, n);
    });
    words.forEach(function (w) { w.el.style.display = 'inline-block'; w.e = 0; w.v = 0; });
    clay = words.filter(function (w) { return w.clay; });
  }
  function restore() {
    cancelAnimationFrame(raf); raf = 0; introAt = 0;
    if (words) { h1.innerHTML = html; words = null; clay = []; rows = []; }
  }

  // Boxes at rest. offsetLeft, offsetTop and offsetWidth ignore the transforms.
  function measure() {
    if (!words) return;
    fs = parseFloat(getComputedStyle(h1).fontSize); width = h1.clientWidth; rows = [];
    words.forEach(function (w) {
      w.x = w.el.offsetLeft; w.w = w.el.offsetWidth; w.h = w.el.offsetHeight;
      var y = w.el.offsetTop, r = rows[rows.length - 1];
      if (!r || Math.abs(r.y - y) > fs * 0.3) rows.push(r = { y: y, words: [] });
      r.words.push(w);
    });
    var left = Math.min.apply(null, words.map(function (w) { return w.x; }));
    width += left;
    var box = h1.getBoundingClientRect(), under = header.getBoundingClientRect().bottom;
    room = Math.max(0, box.top + scrollY - under - 8 + fs * 0.12);      // 0.12em: the air above the capitals
    // Letters grow from the left end of their baseline.
    var probe = document.createElement('i'); probe.style.cssText = 'display:inline-block;width:0;height:0';
    clay[0].el.appendChild(probe);
    var base = probe.offsetTop + probe.offsetHeight - (probe.offsetParent === clay[0].el ? 0 : clay[0].el.offsetTop);
    clay[0].el.removeChild(probe);
    clay.forEach(function (w) { w.el.style.transformOrigin = '0 ' + base.toFixed(1) + 'px'; });
    travel = Math.max(1, (box.bottom + scrollY - under) * 0.7);
  }

  // How much each clay word wants to grow at a point of the run (0 to 1): a smooth bump, one after the other.
  function aim(p) {
    var n = clay.length, on = 0;
    clay.forEach(function (w, i) {
      var d = Math.abs(p * n - i - 0.5);
      w.t = d < 1 && p > 0 && p < 1 ? 0.5 + 0.5 * Math.cos(Math.PI * d) : 0;
      w.t *= Math.min(1, p * n * 4, (1 - p) * n * 4);
      on = Math.max(on, w.t);
    });
    clay.forEach(function (w) { w.t -= PRESS * (on - w.t); });
  }

  function draw() {
    var up = [], down = [], grow = 0;
    rows.forEach(function (r, i) {
      var ink = r.words.some(function (w) { return !w.clay; }), a = ink ? 0 : -1;
      r.words.forEach(function (w) { if (w.clay) a = Math.max(a, w.e > 0 ? w.e * TALL : w.e); });
      up[i] = a * ASC * fs; down[i] = Math.max(0, a) * DESC * fs;
      grow += up[i] + down[i];
    });
    var k = grow > room ? room / grow : 1;         // never above the space under the header
    var shift = 0;
    for (var i = rows.length - 1; i >= 0; i--) {
      var r = rows[i], dy = shift - down[i] * k, over = 0;
      r.words.forEach(function (w) {
        w.sy = w.clay ? 1 + (w.e > 0 ? w.e * TALL * k : w.e) : 1;
        w.nw = w.clay ? w.w * Math.max(NARROW, 1 + w.e * WIDE) : w.w;
        over += w.nw - w.w;
      });
      // Too wide for the column: the pressed words of the row give way first, then the growing one.
      var end = r.words[r.words.length - 1];
      over -= Math.max(0, width - (end.x + end.w));
      r.words.filter(function (w) { return w.clay; }).sort(function (a, b) { return a.e - b.e; }).forEach(function (w) {
        if (over <= 0) return;
        var give = Math.min(over, Math.max(0, w.nw - w.w * (w.e > 0 ? 1 : NARROW)));
        w.nw -= give; over -= give;
      });
      var dx = 0;
      r.words.forEach(function (w) {
        var sx = w.nw / w.w;
        w.el.style.transform = Math.abs(dx) < 0.05 && Math.abs(dy) < 0.05 && Math.abs(sx - 1) < 0.0005 && Math.abs(w.sy - 1) < 0.0005 ? ''
          : 'translate(' + dx.toFixed(2) + 'px,' + dy.toFixed(2) + 'px) scale(' + sx.toFixed(4) + ',' + w.sy.toFixed(4) + ')';
        dx += w.nw - w.w;
      });
      shift = dy - up[i] * k;
    }
  }

  function tick(now) {
    raf = 0;
    if (!words) return;
    var dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now;
    var p = scrollY / travel;
    if (scrollY > travel) away = true;
    else if (away && scrollY <= 2) { away = false; introAt = now; }   // back at the top: play the run again
    if (scrollY > 2) introAt = 0;                  // the reader's scroll takes over
    else if (introAt) { p = (now - introAt) / INTRO; if (p >= 1) { introAt = 0; p = 0; } }
    aim(p);
    var busy = !!introAt;
    for (var s = 0, n = Math.ceil(dt / 0.008); s < n; s++) clay.forEach(function (w) {
      w.v += ((w.t - w.e) * STIFF - w.v * DAMP) * dt / n; w.e += w.v * dt / n;
    });
    clay.forEach(function (w) { if (Math.abs(w.t - w.e) > 0.001 || Math.abs(w.v) > 0.01) busy = true; });
    if (!busy) clay.forEach(function (w) { w.e = w.t; w.v = 0; });
    draw();
    if (busy) raf = requestAnimationFrame(tick);
  }
  function wake() { if (words && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }

  function setup() {
    if (gate.matches) { if (!words) split(); measure(); wake(); } else restore();
  }
  // Plays once, when the headline's own reveal has ended.
  h1.addEventListener('animationend', function (e) {
    if (e.target !== h1 || !words || scrollY > 2) return;
    measure(); introAt = performance.now(); wake();
  }, { once: true });
  // Past the hero there is nothing to draw, so the frames stop there.
  addEventListener('scroll', function () {
    if (words && (scrollY < travel * 1.6 || clay.some(function (w) { return w.e; }))) wake();
  }, { passive: true });
  addEventListener('framefit', setup);
  addEventListener('resize', setup);
  gate.addEventListener('change', setup);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(setup);
  setup();
})();
