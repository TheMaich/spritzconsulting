/*!
 * svc-snap.js: the magnetic scroll of the homepage Services section, for other pages that
 * carry the same section (#svc-h, services-h.js). It is the Services half of step 5 in
 * frame-fit.js, unchanged: one group of stops (the two halves of Services), one wheel
 * gesture or key press per stop, the rubber band between the halves, and a free scroll
 * that comes to rest between the halves moves on to the nearest one. The homepage uses
 * frame-fit.js instead; keep the two in step when the snap is tuned.
 * Off: below 901px wide or 560px tall, on touch-only devices, with prefers-reduced-motion.
 */
(function () {
  'use strict';
  var C = {
    minW: 901, minH: 560,
    magDur: 0.75, magDurSvc: 0.55, magBusy: 0.85, magQuiet: 160,
    magFloor: 8, magRise: 3, magTail: 0.4, magFall: 3, magHold: 200,
    entry: 0.5, bandSteps: 2
  };
  if (window.__frameFitConfig) Object.assign(C, window.__frameFitConfig);
  var header = document.getElementById('site-header');
  if (!header || !document.getElementById('svc-h')) return;
  var vis = function (el) { return el ? el.getBoundingClientRect().height : 0; };
  var state = { get on() { return innerWidth >= C.minW && innerHeight >= C.minH; } };
  function frameV() { return Math.round(innerHeight - vis(header)); }
  var touchOnly = matchMedia('(hover: none) and (pointer: coarse)');
  var reduce = matchMedia('(prefers-reduced-motion: reduce)');
  // The current move runs from start to end and heads for target. g is the wheel gesture under
  // way: time of its last event, direction, previous, peak and lowest-since-peak |deltaY|, events
  // in a row that did not grow, whether it has decayed since its peak, and whether it has already
  // moved a screen.
  var mag = { target: 0, start: -1e9, end: 0, dur: 0.75, g: { last: -1e9, sign: 0, prev: 0, peak: 0, low: 0, fall: 0, decayed: false, held: false } };
  function lenis() { return window.__lenis || null; }
  function magActive() { return state.on && lenis() && !touchOnly.matches && !reduce.matches; }
  function moving(now) { return now < mag.end; }
  function busy(now) { return now < mag.start + mag.dur * C.magBusy * 1000; }
  // During a move the page counts as already at the stop it is heading to, so the next move
  // starts from there and not from wherever the animation happens to be.
  function here() { return moving(performance.now()) ? mag.target : scrollY; }
  // Two groups of stops, each a list of scroll positions: [hero, second screen, end of it]
  // and [first half of Services, second half]. Between them scrolling is free. The Services
  // group leaves out the end of the section, so the way down to the FAQ is free scrolling too
  // (openEnd: a scroll up into the group lands on its last stop, the second half).
  function groups() {
    var sg = window.__svcH && window.__svcH.group();
    if (!sg) return [];
    var s = sg.slice(0, 2); s.openEnd = true;
    return [s];
  }
  // Where one step in direction dir goes from here, or null when scrolling is free.
  var lastDir = 0;
  function decide(dir) {
    lastDir = dir;
    var y = here(), G = groups(), fv = frameV(), zone = C.entry * fv, i, j, s, last;
    var l = lenis(), aim = moving(performance.now()) ? mag.target : (l && typeof l.targetScroll === 'number' ? l.targetScroll : y);
    for (i = 0; i < G.length; i++) {
      s = G[i]; last = s[s.length - 1];
      if (y < s[0] - 2 || y > last + 2) continue;
      if (dir > 0 && y >= last - 2) continue;      // leaving the group downwards: free
      if (dir < 0 && y <= s[0] + 2) {
        // Leaving upwards is free, unless the text above fits the window: then it is one stop.
        if (i > 0 && s[0] - G[i - 1][G[i - 1].length - 1] <= fv) return G[i - 1][G[i - 1].length - 1];
        continue;
      }
      if (dir > 0) { for (j = 0; j < s.length; j++) if (s[j] > y + 2) return s[j]; }
      else { for (j = s.length - 1; j >= 0; j--) if (s[j] < y - 2) return s[j]; }
    }
    // Free area. Going down, a group close enough (C.entry) pulls the page onto its first stop.
    // Going up, a scroll that would cross into a group lands on its last screen.
    for (i = 0; i < G.length; i++) {
      s = G[i]; last = s[s.length - 1];
      if (dir > 0 && y < s[0] - 2 && (s[0] - y <= zone || aim > s[0])) return s[0];
      if (dir < 0 && y > last + 2 && aim < last) return s.openEnd ? last : s[s.length - 2];
    }
    return null;
  }
  function magGo(next) {
    if (next === null) return false;
    var now = performance.now(), G = groups(), dur = G[0] && G[0].indexOf(next) >= 0 ? C.magDurSvc : C.magDur;
    mag.target = next; mag.start = now; mag.end = now + dur * 1000; mag.dur = dur;
    lenis().scrollTo(next, { duration: dur, lock: true, force: true });
    // A new move hands the Services line back to the scroll (a rubber band switch then holds it again).
    if (window.__svcH && window.__svcH.band) window.__svcH.band(null);
    return true;
  }
  // A free scroll that comes to rest inside a group (scroll bar, a long fling) moves on to the
  // next stop in the direction it was going.
  var settleT = null, mouseDown = false;
  addEventListener('mousedown', function () { mouseDown = true; });
  addEventListener('mouseup', function () { mouseDown = false; settle(); });
  function settle() {
    clearTimeout(settleT);
    settleT = setTimeout(function () {
      if (!magActive() || moving(performance.now()) || mouseDown) return;
      var y = scrollY, best = null;
      groups().forEach(function (s) {
        if (y <= s[0] + 2 || y >= s[s.length - 1] - 2) return;
        s.forEach(function (p) {
          // scrollY lands on device pixels, a fraction past the stop a move just reached
          // (2958.18 for 2958), so that stop still counts as being in the direction of travel.
          if (lastDir > 0 && p < y - 2) return;
          if (lastDir < 0 && p > y + 2) return;
          if (best === null || Math.abs(p - y) < Math.abs(best - y)) best = p;
        });
      });
      if (best !== null && Math.abs(best - y) > 2) magGo(best);
    }, 220);
  }
  addEventListener('scroll', function () {
    // The page moved some other way (keys, a title, the scroll bar): the rubber band lets go.
    if (band.dir && Math.abs(scrollY - band.at) > 2) bandRelease();
    settle();
  }, { passive: true });
  // Tells a new wheel gesture from the rest of the one under way. A pause ends a gesture, and a
  // reversed direction always starts a new one. A swipe that starts while the last one's momentum
  // is still arriving shows as |deltaY| growing again after it had decayed (see C.magFloor and
  // the rest); a rise while the finger is still on the pad, before the decay, never counts.
  // Events under 2px (the very end of momentum, sensor noise) never turn a gesture around.
  function newGesture(dy, now) {
    var g = mag.g, a = Math.abs(dy), sign = dy > 0 ? 1 : -1;
    var fresh = now - g.last >= C.magQuiet;
    if (!fresh && a >= 2) fresh = sign !== g.sign ||
      (a >= C.magFloor && a >= C.magRise * g.low && g.prev < C.magTail * g.peak &&
       g.decayed && now - mag.start >= C.magHold);
    g.last = now;
    if (fresh) { g.held = g.decayed = false; g.prev = g.peak = g.low = g.fall = 0; }
    if (a >= 2) {
      // Decayed stays set once magFall events in a row have not grown, so the first small
      // events of a new swipe cannot clear it; only a new peak does.
      g.fall = a <= g.prev ? g.fall + 1 : 0;
      if (a > g.peak) { g.peak = g.low = a; g.decayed = false; }
      else { g.low = Math.min(g.low, a); if (g.fall >= C.magFall) g.decayed = true; }
      g.prev = a; g.sign = sign;
    }
    return fresh;
  }
  // Rubber band (see 5. above). band.dir is the way it pulls (1 to the second half, -1 back to
  // the first), band.step the gestures so far, band.at the scroll position it started from.
  // Only the line moves: the page does not scroll and the cards stay put until the switch.
  var band = { dir: 0, step: 0, at: 0 };
  // Returns the line, or on a switch (slide) leaves it to the slide.
  function bandRelease(slide) {
    band.dir = 0; band.step = 0;
    var S = window.__svcH;
    if (!slide && S && S.band) S.band(null);
  }
  // Whether a wheel event in direction dir goes to the rubber band: one already pulling, or the
  // page at rest on a half of Services with the wheel heading for the other half.
  function inBand(dir, now) {
    var S = window.__svcH;
    if (!S || !S.band) return false;
    if (band.dir) return true;
    var G = groups();
    if (!G[0] || moving(now)) return false;
    return Math.abs(scrollY - (dir > 0 ? G[0][0] : G[0][1])) <= 2;
  }
  function onVirtual(d) {
    if (!magActive()) return true;
    var e = d.event;
    if (!e || e.type !== 'wheel' || e.ctrlKey) return true;      // touch and pinch-zoom pass through
    var dy = d.deltaY;
    if (!dy) return true;
    var now = performance.now(), dir = dy > 0 ? 1 : -1;
    // The rest of a gesture that already moved a screen is swallowed, wherever it lands,
    // so trackpad momentum never carries on into Services.
    if (!newGesture(dy, now) && mag.g.held) { e.preventDefault(); return false; }
    // On a half of Services, the wheel towards the other half goes to the rubber band, one
    // step per gesture (the rest of the gesture is swallowed as its tail). A gesture the other
    // way takes a step back; the last step slides on to the other half.
    if (inBand(dir, now)) {
      e.preventDefault();
      if (Math.abs(dy) < 2) return false;
      mag.g.held = true;
      if (!band.dir) { band.dir = dir; band.at = scrollY; }
      band.step += dir === band.dir ? 1 : -1;
      if (band.step <= 0) { bandRelease(); return false; }
      var S = window.__svcH, bd = band.dir;
      if (band.step >= C.bandSteps) {
        // The line shows the switch done and stays so through the slide.
        bandRelease(true);
        if (magGo(decide(bd))) S.band(1, bd); else S.band(null);
        return false;
      }
      S.band(band.step / C.bandSteps, bd);
      return false;
    }
    // A new gesture moves on from the stop the page is heading to. Until the move is nearly
    // done, one that has nowhere to go is swallowed too, since the page is still travelling.
    var next = decide(dir);
    if (next === null && !busy(now)) return true;
    e.preventDefault();
    if (Math.abs(dy) >= 2 && magGo(next)) mag.g.held = true;
    return false;
  }
  addEventListener('keydown', function (e) {
    if (!magActive() || e.altKey || e.ctrlKey || e.metaKey) return;
    var t = e.target;
    if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test(t.tagName))) return;
    var dir = ({ ArrowDown: 1, PageDown: 1, ' ': e.shiftKey ? -1 : 1, ArrowUp: -1, PageUp: -1 })[e.key];
    if (!dir) return;
    var now = performance.now();
    // During a move a key press moves on from the stop the page is heading to, and the browser's
    // own key scroll is always cancelled, so it cannot nudge the page off the stop. A held key
    // repeats only once the move is nearly done.
    var next = decide(dir);
    if (moving(now)) {
      e.preventDefault();
      if (!(e.repeat && busy(now))) magGo(next);
      return;
    }
    if (magGo(next)) e.preventDefault();
  });
  function hookLenis() {
    var l = lenis();
    if (l && l.options) { l.options.virtualScroll = onVirtual; return true; }
    return false;
  }
  if (!hookLenis()) { var tries = 0, t = setInterval(function () { if (hookLenis() || ++tries > 40) clearInterval(t); }, 100); }
})();
