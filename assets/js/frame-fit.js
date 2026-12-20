/*!
 * frame-fit.js: fits the first two screens of the homepage to the window (desktop).
 *
 * 1. Page scale. Header, main and footer get one zoom factor, the largest (85% to 160%)
 *    at which the header plus the hero, at its natural height, fill the window.
 *    Everything keeps its proportions and every left edge still lines up.
 * 2. Frames. The hero fills the first screen (content centred). The studios strip,
 *    My Experience and the games strip share the second screen: their top and bottom
 *    padding stretches or tightens by the same proportion until the three fill it.
 *    If they cannot fit even with tight padding, the My Experience content shrinks
 *    (down to 85%) to make room; only if that is not enough the strips stay outside and
 *    My Experience is framed on its own.
 * 3. Short windows. The hero card shrinks as a picture and the headline steps down
 *    until the hero copy fits; My Experience gives up padding. Tall windows do the reverse:
 *    when the hero copy is shorter than the badge, the headline grows until the two columns
 *    end together.
 * 4. Services: services-h.js lays the section out on desktop. This script only adds its
 *    stops (window.__svcH.group()) to the magnetic scroll.
 * 5. Magnetic scroll. Two groups of stops: hero, second screen, then (13 Dec 2026) Services, Steam
 *    Analysis (framed down to its deck strip's lower labels), Testimonials, FAQ and Contact, each framed
 *    whole when it fits the window and by its title and its end when it does not;
 *    then the two halves of Services. Inside a group one wheel gesture or key press moves
 *    one stop (Lenis). Between the groups, and from the second half of Services down to the
 *    FAQ, scrolling is free; going down, a scroll that brings the Services cards close
 *    (C.entry) lands on their first half, and going up, a scroll into the cards lands on
 *    their second half.
 *    A free scroll that comes to rest inside a group (scroll bar, a long fling) moves on to
 *    the nearest stop in its direction. Once a gesture has moved a stop, the rest of it
 *    (trackpad momentum) is its tail and is ignored wherever it lands, so it never carries
 *    on past a stop. A new gesture is not ignored: one that starts after a pause of 160 ms,
 *    one that reverses direction, and a fresh swipe on top of the momentum, which shows as
 *    |deltaY| jumping well above its lowest point after the momentum has decayed. A new
 *    gesture, or a key press, during a move moves on at once from the stop the page is
 *    heading to, not from wherever the animation happens to be.
 *    Rubber band: the wheel switches the halves of Services in C.bandSteps gestures, either
 *    way, with no time limit between them. The first fills the line between the titles half
 *    way (from the left going on, from the right going back) and leaves the cards still; the second slides
 *    on. A gesture the other way takes the step back. Keys, the titles and the router links
 *    still switch at once, and any other move lets the band go.
 *    ?mag=floor,factor,tail,hold overrides the fresh-swipe thresholds (C.magFloor, magRise,
 *    magTail, magHold) for tuning on a real trackpad.
 *
 * First paint: on desktop an inline script in <head> sets html.ff-wait, which keeps the page
 * hidden (frame-fit.css). The first layout pass removes it and fades the page in, so the page
 * never shows at the wrong scale.
 * Off: below 901px wide or 560px tall, on touch-only devices for the magnetic part,
 * with prefers-reduced-motion for the magnetic part, and with ?fit=off.
 * Announces every layout pass with a 'framefit' event; window.__frameFit.k is the page scale.
 * Prototype: Framing lab artifact (claude.ai), 2026-10-08.
 */
(function () {
  'use strict';
  if (new URLSearchParams(location.search).get('fit') === 'off') return;
  var root = document.documentElement;
  var $ = function (s) { return document.querySelector(s); };

  // Shows the page after the first layout pass (see html.ff-wait above), with a short fade.
  function release() {
    if (!root.classList.contains('ff-wait')) return;
    requestAnimationFrame(function () {
      root.classList.remove('ff-wait');
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      [$('main'), $('.site-footer')].forEach(function (el) {
        if (el && el.animate) el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' });
      });
    });
  }

  var C = {
    minW: 901, minH: 560,
    fontWait: 300,                      // first paint: longest wait for the fonts (ms)
    kMin: 0.85, kMax: 1.6,              // page scale range
    padMin: 0.15, padMax: 2.5,          // second screen: padding range, as a share of the natural padding
    stripGap: 20, stripGapMin: 14, stripGapLow: 10,      // logo strips: largest gap around the label and the tiles (px), and the least when My Experience is tight
    expText: 560, expRoom: 30,          // tall windows: least text column width, least room above and below My Experience (px)
    eMax: 1.3,                          // My Experience alone: largest growth of its content
    expTight: 0.89,                     // smallest My Experience content scale used to win that room (the button label keeps its step)
    eMin: 0.85,                         // short windows: smallest My Experience content scale that lets the two strips in
    cardMin: 0.6,                       // short windows: smallest hero card scale
    headMin: 40,                        // short windows: smallest headline size (px)
    headMax: 112,                       // tall left column: largest headline size (px), as the CSS clamp
    leftFill: 0.97,                     // the left column grows to this share of the badge height
    expPadMin: 24,                      // short windows: least My Experience padding (px, both together)
    secMin: 0.6, secPad: 28,            // framed sections: smallest zoom, least room above and below (px)
    secTitle: 40,                       // every framed section: gap from the header to its title (px)
    magDur: 0.75,                       // magnetic move duration (s)
    magDurSvc: 0.55,                    // the same for moves onto a Services stop (the sideways slide)
    magBusy: 0.85,                      // share of a move after which the page counts as arrived
    magQuiet: 160,                      // a pause this long (ms) between wheel events ends a gesture
    // A fresh swipe on top of momentum: |deltaY| at least magFloor (px) and magRise times the
    // lowest event since the gesture's peak, once the previous event is below magTail of that
    // peak and the gesture has decayed (magFall events in a row that did not grow), and no
    // sooner than magHold (ms) after the move began. Chrome can merge up to three momentum
    // events into one, which stays under 3 times the lowest, so magRise is at least 3.
    magFloor: 8, magRise: 3, magTail: 0.4, magFall: 3, magHold: 200,
    entry: 0.5,                         // free area: snap into the next group once it is this close (share of the window)
    // Rubber band on every Services switch, both ways: a switch takes bandSteps scroll gestures.
    // Each one before the last fills the line between the titles by one share (half, with two);
    // the last one slides on.
    bandSteps: 2
  };
  // Tuning hook: a page may preset values (window.__frameFitConfig) before this script runs.
  if (window.__frameFitConfig) Object.assign(C, window.__frameFitConfig);
  window.__frameFitConfig = C;
  // ?mag=floor,factor,tail,hold overrides those thresholds, to tune them on a real trackpad.
  (new URLSearchParams(location.search).get('mag') || '').split(',').forEach(function (v, i) {
    var key = ['magFloor', 'magRise', 'magTail', 'magHold'][i], n = parseFloat(v);
    if (key && n >= 0) C[key] = n;
  });

  var header = $('#site-header'), main = $('main'), footer = $('.site-footer');
  var hero = $('.hero'), heroLeft = $('.hero-left'), deck = $('.hero-deck'), h1 = $('.hero-h1');
  var studios = $('.marquee:not(.marquee--games)'), games = $('.marquee--games');
  var exp = $('#consultancy'), aboutGrid = exp && exp.querySelector('.about-grid'), aboutPhoto = exp && exp.querySelector('.about-photo');
  if (!header || !main || !hero || !heroLeft || !deck || !h1 || !studios || !exp || !aboutGrid) { release(); return; }
  var zoomed = [header, main, footer].filter(Boolean);
  // Sections framed like the first two screens (decision 13 Dec 2026): each is zoomed as a picture
  // of itself until it fits the window under the header, keeping its width and left edge on screen.
  // end(): the lowest thing that must show (the service cards with the links their hover slides
  // out; the deck strip's lower labels, shown on hover).
  var fitSecs = [
    { el: $('#services'), title: $('#services-h'), end: function () { return [$('.svc-viewport'), $('#services')]; } },
    { el: $('#steam-analysis'), title: $('#sas-h'), end: function () { return [].slice.call(document.querySelectorAll('.sas-deck-low')).concat([$('#steam-analysis')]); },
      // The band keeps its proportions from its width (aspect-ratio), which would grow as the width is
      // divided by z; it keeps its natural height instead, so it shrinks with the rest.
      part: $('#steam-analysis .sas-grid') }
  ].filter(function (f) { return f.el; });

  var K = 1, state = { on: false, pair: false };
  var vis = function (el) { return el ? el.getBoundingClientRect().height : 0; };
  var px = function (n) { return n.toFixed(1) + 'px'; };

  function setK(k) { K = k; zoomed.forEach(function (el) { el.style.zoom = k === 1 ? '' : String(k); }); }

  function clearInline() {
    deck.style.transform = ''; deck.style.marginTop = ''; deck.style.transformOrigin = '';
    h1.style.fontSize = '';
    hero.style.minHeight = ''; exp.style.minHeight = ''; hero.style.paddingTop = ''; hero.style.paddingBottom = '';
    exp.style.paddingTop = ''; exp.style.paddingBottom = '';
    studios.style.paddingTop = ''; studios.style.paddingBottom = '';
    if (games) { games.style.paddingTop = ''; games.style.paddingBottom = ''; }
    [studios, games].forEach(function (s) { var k = s && s.querySelector('.marquee-kicker'); if (k) k.style.paddingBottom = ''; });
    aboutGrid.style.zoom = ''; aboutGrid.style.gridTemplateColumns = ''; exp.classList.remove('is-tight');
    if (aboutPhoto) aboutPhoto.style.maxWidth = '';
    fitSecs.forEach(function (f) { if (f.part) { f.part.style.aspectRatio = ''; f.part.style.height = ''; f.part.style.alignItems = ''; } ['zoom', 'width', 'maxWidth', 'marginLeft', 'marginRight', 'paddingLeft', 'paddingRight', 'paddingTop', 'paddingBottom', 'minHeight'].forEach(function (p) { f.el.style[p] = ''; }); });
  }

  // Page scale: the largest K at which header + hero (natural height) fit the window.
  // At the top of the page the search lays out only the header and the hero (html.frame-k,
  // frame-fit.css), so each try costs a hero layout instead of a whole-page one. Further down
  // it lays out the whole page, since dropping the sections above would move the scroll.
  function findK(vh) {
    function fits(z) {
      setK(z);
      var need = vis(header) + vis(hero);
      return need <= vh + 0.5;
    }
    root.classList.add('frame-measure');
    if (scrollY < 1) root.classList.add('frame-k');
    var k;
    if (fits(C.kMax)) k = C.kMax;
    else if (!fits(C.kMin)) k = C.kMin;
    else {
      var lo = C.kMin, hi = C.kMax;
      for (var i = 0; i < 12; i++) { var mid = (lo + hi) / 2; if (fits(mid)) lo = mid; else hi = mid; }
      k = Math.floor(lo * 1000) / 1000;
    }
    root.classList.remove('frame-k', 'frame-measure');
    return k;
  }

  // Logo strips: the same visible gap above the label, between the label and the tiles, and below
  // the tiles. The three share the space the strip already has, up to C.stripGap each; My Experience
  // takes what is left over, so the second screen still fills the window. The label is measured by
  // its capitals, not its line box.
  function evenStrip(strip, most) {
    var kicker = strip && strip.querySelector('.marquee-kicker'), label = kicker && kicker.firstElementChild;
    if (!label) return;
    var cs = getComputedStyle(label), ctx = document.createElement('canvas').getContext('2d');
    ctx.font = cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
    var m = ctx.measureText('H'), lead = (label.offsetHeight - m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2;
    var over = lead + m.fontBoundingBoxAscent - m.actualBoundingBoxAscent, under = lead + m.fontBoundingBoxDescent;
    if (!(over >= 0 && under >= 0)) return;
    var ss = getComputedStyle(strip), ks = getComputedStyle(kicker);
    var total = parseFloat(ss.paddingTop) + parseFloat(ks.paddingBottom) + parseFloat(ss.paddingBottom);
    var gap = Math.min(most || C.stripGap, (total + over + under) / 3);
    if (gap < over || gap < under) return;
    strip.style.paddingTop = px(gap - over); kicker.style.paddingBottom = px(gap - under);
    strip.style.paddingBottom = px(gap);
    return gap;
  }

  // My Experience uses the height it has. The text keeps its size (five steps), so the photo takes
  // the room: it fills its column, then the column widens, while the text column keeps C.expText on
  // screen and the section keeps C.expRoom above and below (or the photo is no taller than the text).
  function growExp(frame) {
    if (!aboutPhoto) return;
    var z = parseFloat(aboutGrid.style.zoom) || 1;
    var room = Math.max(vis(aboutGrid.children[0]) / K, frame - 2 * C.expRoom) + 0.5;   // the photo and its caption never push past the text column
    var most = Math.floor(aboutGrid.clientWidth - parseFloat(getComputedStyle(aboutGrid).columnGap) - C.expText / z);
    var fits = function () { return vis(aboutGrid) / K <= room; };
    // The largest width from lo (which fits) to hi that still fits.
    var widest = function (set, lo, hi) {
      set(hi); if (fits()) return;
      for (var i = 0; i < 9; i++) { var m = (lo + hi) / 2; set(m); if (fits()) lo = m; else hi = m; }
      set(Math.floor(lo));
    };
    var w0 = aboutPhoto.offsetWidth;
    aboutPhoto.style.maxWidth = '';                      // the cap from natural() was set before the text took its steps
    var w1 = aboutPhoto.offsetWidth;
    if (!fits()) widest(function (w) { aboutPhoto.style.maxWidth = w + 'px'; }, w0 * 0.75, w1);
    else if (most > w1) widest(function (w) { aboutGrid.style.gridTemplateColumns = 'minmax(0, 1fr) ' + w + 'px'; }, w1, most);
    exp.style.paddingTop = exp.style.paddingBottom = px(Math.max(0, Math.min(C.expRoom, (frame - vis(aboutGrid) / K) / 2)));
  }

  function natural() {
    root.classList.add('frame-measure');
    var hcs = getComputedStyle(hero);
    var N = {
      pads: parseFloat(hcs.paddingTop) + parseFloat(hcs.paddingBottom),
      leftH: heroLeft.offsetHeight, cardH: deck.offsetHeight
    };
    // The photo is never taller than the text beside it, so My Experience is as short as its copy.
    if (aboutPhoto && aboutGrid.children.length > 1) {
      var textH = aboutGrid.children[0].offsetHeight, ph = aboutPhoto.offsetHeight;
      if (ph > textH + 1) aboutPhoto.style.maxWidth = Math.floor(aboutPhoto.offsetWidth * textH / ph) + 'px';
    }
    var ecs = getComputedStyle(exp), scs = getComputedStyle(studios), gcs = games ? getComputedStyle(games) : null;
    N.expH = exp.offsetHeight; N.expPadT = parseFloat(ecs.paddingTop); N.expPadB = parseFloat(ecs.paddingBottom);
    N.stH = studios.offsetHeight; N.stPadT = parseFloat(scs.paddingTop); N.stPadB = parseFloat(scs.paddingBottom);
    N.gaH = games ? games.offsetHeight : 0; N.gaPadT = gcs ? parseFloat(gcs.paddingTop) : 0; N.gaPadB = gcs ? parseFloat(gcs.paddingBottom) : 0;
    root.classList.remove('frame-measure');
    return N;
  }

  function apply() {
    root.classList.remove('frame-fit', 'frame-pair');
    h1.removeAttribute('data-ts-hold');
    clearInline(); setK(1);
    var TS = window.__typeSteps;
    if (TS) TS.reset(document.body);                     // natural sizes first; the five steps are applied once the layout is set
    var vw = root.clientWidth, vh = innerHeight;
    var on = vw >= C.minW && vh >= C.minH;
    state = { on: on, pair: false };
    if (!on) { if (TS) TS.snap(document.body);            // the reset above must not outlast this pass: a late font left phones without the five steps
      root.style.scrollPaddingTop = ''; window.__frameFit = { k: 1, on: false, apply: apply, stops: namedStops, groups: function () { return groups(); } }; dispatchEvent(new Event('framefit')); return; }

    // Fixed page scale (decision 12 Dec 2026): the page is never zoomed, so the header is the same size on every
    // page and never changes as you move between them. The hero still fits the window with the steps below.
    setK(1);
    var hdr = header.offsetHeight;                 // page units (on screen: x K)
    var avail = vh / K - hdr;
    var N = natural();
    root.classList.add('frame-fit');

    // Second screen: studios + My Experience + games together, when they fit with tight padding.
    var pads = N.stPadT + N.stPadB + N.expPadT + N.expPadB + N.gaPadT + N.gaPadB;
    var content = N.stH + N.expH + N.gaH - pads;
    // Short windows: if the three miss the frame by a little, shrink the My Experience content
    // (zoom, as a picture of itself) down to C.eMin so the strips still come in.
    var gridH = aboutGrid.offsetHeight, eFit = 1;
    var pair = content + pads * C.padMin <= avail;
    if (!pair && gridH > 0) {
      var eNeed = 1 - (content + pads * C.padMin - avail) / gridH;
      if (eNeed >= C.eMin) { pair = true; eFit = Math.floor(eNeed * 1000) / 1000; content -= gridH * (1 - eFit); }
    }
    state.pair = pair;
    root.classList.toggle('frame-pair', pair);

    // Hero: the headline steps down, then the card shrinks, until the hero fits its frame.
    var heroFrame = avail;
    if (N.leftH + N.pads > heroFrame) {
      root.classList.add('frame-measure');
      var fs = parseFloat(getComputedStyle(h1).fontSize), leftH = N.leftH;
      for (var i = 0; i < 6 && leftH + N.pads > heroFrame && fs > C.headMin; i++) {
        var h1H = h1.offsetHeight, excess = leftH + N.pads - heroFrame;
        fs = Math.max(C.headMin, fs * Math.max(0.6, (h1H - excess) / h1H) - 0.5);
        h1.style.fontSize = px(fs); leftH = heroLeft.offsetHeight;
      }
      root.classList.remove('frame-measure');
    }
    var cardK = Math.max(C.cardMin, Math.min(1, (heroFrame - N.pads) / N.cardH));
    if (cardK < 1) {
      // Scaled as a picture (no reflow), and the space it no longer uses is given back.
      deck.style.transformOrigin = '50% 100%';
      deck.style.transform = 'scale(' + cardK.toFixed(4) + ')';
      deck.style.marginTop = px(-(1 - cardK) * N.cardH);
    }
    // Balance: when the left column is shorter than the badge beside it, the headline grows
    // (up to C.headMax) until the column reaches C.leftFill of the badge height, so the hero
    // does not sit at the top with the lower left empty.
    root.classList.add('frame-measure');
    var deckH = deck.getBoundingClientRect().height / K;              // page units, after any card scale
    var targetH = Math.min(heroFrame - N.pads, deckH) * C.leftFill;
    if (heroLeft.offsetHeight < targetH) {
      var fs0 = parseFloat(getComputedStyle(h1).fontSize), lo2 = fs0, hi2 = Math.max(fs0, C.headMax);
      for (var g = 0; g < 10; g++) {
        var mid2 = (lo2 + hi2) / 2;
        h1.style.fontSize = px(mid2);
        if (heroLeft.offsetHeight <= targetH) lo2 = mid2; else hi2 = mid2;
      }
      h1.style.fontSize = lo2 > fs0 + 0.5 ? px(lo2) : '';
    }
    root.classList.remove('frame-measure');
    if (TS) TS.fitTop(h1);                               // 96px where it fits; otherwise the fitted size becomes the page's top step
    hero.style.minHeight = px(heroFrame);

    var expFrame = avail;
    if (pair) {
      if (eFit < 1) aboutGrid.style.zoom = String(eFit);
      var f = Math.max(C.padMin, Math.min(C.padMax, (avail - content) / pads));
      studios.style.paddingTop = px(N.stPadT * f); studios.style.paddingBottom = px(N.stPadB * f);
      exp.style.paddingTop = px(N.expPadT * f); exp.style.paddingBottom = px(N.expPadB * f);
      if (games) { games.style.paddingTop = px(N.gaPadT * f); games.style.paddingBottom = px(N.gaPadB * f); }
      expFrame = avail - studios.offsetHeight - (games ? games.offsetHeight : 0);
    } else {
      var expPads = N.expPadT + N.expPadB, need = N.expH;
      if (need < expFrame) {
        var fitsE = function (z) { aboutGrid.style.zoom = z; return expPads + vis(aboutGrid) / K <= expFrame; };
        var e = 1;
        if (fitsE(C.eMax)) e = C.eMax;
        else { var lo = 1, hi = C.eMax; for (var j = 0; j < 10; j++) { var m = (lo + hi) / 2; if (fitsE(m)) lo = m; else hi = m; } e = lo; }
        aboutGrid.style.zoom = e > 1.001 ? String(Math.floor(e * 1000) / 1000) : '';
      } else if (need > expFrame) {
        var keep = Math.max(C.expPadMin, expPads - (need - expFrame)), kk = keep / expPads;
        exp.style.paddingTop = px(N.expPadT * kk); exp.style.paddingBottom = px(N.expPadB * kk);
      }
    }
    // Five text sizes (type-steps.js), now that the zooms are set. Snapping moves each text to its
    // nearest step, so the second screen is fitted again with the text at its final size: the
    // My Experience zoom (photo and gaps; the text keeps its step) goes down until the three
    // blocks fit at the least padding, then the padding takes what is left.
    if (TS) {
      TS.snap(document.body);
      // A step can sit a few px over the fitted size: the hero's top and bottom padding give that back.
      var over = heroLeft.parentElement.offsetHeight + N.pads - heroFrame;   // the hero grid, as laid out
      if (over > 0 && N.pads > 0) {
        var hc = getComputedStyle(hero), hk = Math.max(0, (N.pads - over) / N.pads);
        hero.style.paddingTop = px(parseFloat(hc.paddingTop) * hk);
        hero.style.paddingBottom = px(parseFloat(hc.paddingBottom) * hk);
      }
      if (pair) {
        var setPads = function (k) {
          studios.style.paddingTop = px(N.stPadT * k); studios.style.paddingBottom = px(N.stPadB * k);
          exp.style.paddingTop = px(N.expPadT * k); exp.style.paddingBottom = px(N.expPadB * k);
          if (games) { games.style.paddingTop = px(N.gaPadT * k); games.style.paddingBottom = px(N.gaPadB * k); }
        };
        var blocks = function () { return studios.offsetHeight + exp.offsetHeight + (games ? games.offsetHeight : 0); };
        setPads(C.padMin);
        var z0 = parseFloat(aboutGrid.style.zoom) || 1;
        // At body size the copy would push the title against the strip here: it takes the label step instead.
        TS.snap(aboutGrid);
        if (blocks() > avail - C.expRoom) { exp.classList.add('is-tight'); TS.snap(aboutGrid); }
        if (blocks() > avail) {
          var fitsZ = function (z) { aboutGrid.style.zoom = String(z); TS.snap(aboutGrid); return blocks() <= avail; };
          var lo4 = 0.5, hi4 = z0;
          for (var w = 0; w < 10; w++) { var m4 = (lo4 + hi4) / 2; if (fitsZ(m4)) lo4 = m4; else hi4 = m4; }
          fitsZ(Math.floor(lo4 * 1000) / 1000);
        }
        var bare = blocks() - pads * C.padMin;
        setPads(Math.max(C.padMin, Math.min(C.padMax, (avail - bare) / pads)));
        expFrame = avail - studios.offsetHeight - (games ? games.offsetHeight : 0);
      }
    }
    var sGap = evenStrip(studios); evenStrip(games);
    // My Experience tight against the strips: the strips' six gaps give it room, down to C.stripGapMin.
    // Where that is not enough, the content shrinks a little too (C.expTight), and its paragraph takes the smaller step.
    if (pair) {
      var lackAt = function () { return vis(aboutGrid.children[0]) / K + 2 * C.expRoom - (avail - (vis(studios) + vis(games)) / K); };
      var give = 6 * Math.max(0, sGap - C.stripGapMin), zE = parseFloat(aboutGrid.style.zoom) || 1;
      if (TS && zE > C.expTight && lackAt() > give) {
        var roomy = function (z) { aboutGrid.style.zoom = String(z); TS.snap(aboutGrid); return lackAt() <= give; };
        // Step by step from the largest: the text height jumps where a text changes step, so halving would skip sizes.
        for (var z5 = Math.floor(zE * 200) / 200; z5 > C.expTight && !roomy(z5); z5 = Math.round(z5 * 200 - 1) / 200) {}
        if (z5 <= C.expTight) roomy(C.expTight);
      }
      var lack = lackAt();
      if (lack > 0 && sGap > C.stripGapLow) {
        // Shortest windows that still hold all three: the gaps go lower, only until the text has 20px above and below.
        var tight = Math.max(Math.min(sGap, C.stripGapMin), sGap - lack / 6), still = lack - 6 * (sGap - tight) - 20;
        if (still > 0) tight = Math.max(C.stripGapLow, tight - still / 6);
        evenStrip(studios, tight); evenStrip(games, tight);
      }
    }
    if (pair) expFrame = avail - (vis(studios) + vis(games)) / K;
    if (pair) growExp(expFrame);
    exp.style.minHeight = px(expFrame);
    fitSecs.forEach(function (f) { fitSection(f, avail); });
    // Anchor jumps (nav links, Lenis anchors) stop under the scaled header.
    root.style.scrollPaddingTop = vis(header) + 'px';
    window.__frameFit = { k: K, on: true, pair: pair, apply: apply, stops: namedStops, groups: function () { return groups(); } };
    dispatchEvent(new Event('framefit'));
  }

  // Zoom z (C.secMin to 1) and padding so the section, from its top to the lowest thing in
  // f.end(), fills the frame exactly. The width is divided by z, so on screen the section keeps
  // its width and left edge and its text reflows a little wider.
  function fitSection(f, frame) {
    var el = f.el, st = el.style, r = el.getBoundingClientRect(), cs = getComputedStyle(el);
    var L = r.left + parseFloat(cs.paddingLeft), W = r.width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    var pad = C.secPad;                                  // screen px above and below the content
    // Text: type-steps.js keeps every text on one of the five sizes on screen (12px the smallest),
    // re-snapped at each zoom before the fit is measured, so the frame still fits.
    var TS = window.__typeSteps;
    // The band's copy sits at the top of the band (not centred in it), so its title can take the common place under the header.
    if (f.part) { var ph = f.part.offsetHeight; f.part.style.aspectRatio = 'auto'; f.part.style.height = px(ph); f.part.style.alignItems = 'start'; }
    function set(z) {
      st.zoom = z === 1 ? '' : String(z);
      st.maxWidth = 'none'; st.marginRight = '0';
      st.paddingLeft = st.paddingRight = '0';
      st.marginLeft = px(L / z); st.width = px(W / z);
      st.paddingTop = px(pad / z); st.paddingBottom = '0'; st.minHeight = '';
      if (TS) TS.snap(el);
    }
    // Screen distance from the section's top edge to its title, from layout offsets (a reveal
    // transform may still shift the title), in the section's zoomed units times z.
    function titleOff(z) {
      var y = 0, e = f.title;
      while (e && e !== el) { y += e.offsetTop; e = e.offsetParent; }
      return e === el ? y * z : 0;
    }
    function need() {                                    // screen px the frame must hold: title place, title down to the lowest part, room below
      var z = parseFloat(st.zoom) || 1, top = el.getBoundingClientRect().top + titleOff(z), low = 0;
      f.end().forEach(function (e) { if (e && e.offsetParent !== null) low = Math.max(low, e.getBoundingClientRect().bottom); });
      return C.secTitle + (low - top) + pad;
    }
    var z = 1;
    set(1);
    if (need() > frame) {
      var lo = C.secMin, hi = 1;
      set(lo);
      if (need() <= frame) { for (var i = 0; i < 10; i++) { var m = (lo + hi) / 2; set(m); if (need() <= frame) lo = m; else hi = m; } }
      z = Math.floor(lo * 1000) / 1000;
      set(z);
    }
    // The title sits C.secTitle px under the header, as in every framed section (Michele, 13 Dec 2026);
    // any space left over stays below the content.
    var above = titleOff(z) - pad;                       // content above the title, screen px
    st.paddingTop = px(Math.max(0, C.secTitle - above) / z);
    st.minHeight = px(frame / z);
    f.z = z;
  }

  /* ---------- Magnetic scroll ---------- */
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
  function topOf(el) { return Math.round(el.getBoundingClientRect().top + scrollY - vis(header)); }
  function frameV() { return Math.round(innerHeight - vis(header)); }
  function groups() {
    var p1 = topOf(state.pair ? studios : exp), G = [[0, p1, p1 + frameV()]];
    var sg = window.__svcH && window.__svcH.group();
    if (sg) { var s = sg.slice(0, 2); s.openEnd = true; G.push(s); }
    // Sections below the second screen (decision 13 Dec 2026): Services, Steam Analysis, Testimonials,
    // FAQ and Contact each get their own framing in the same chain, so one gesture moves one section.
    // A section that fits the window gets one stop; a taller one gets a stop on its title and one on its end.
    if (!sg) {
      var g0 = G[0], rest = sectionStops();
      if (rest.length) {
        g0.length = 2;                                   // the end of the second screen is the top of Services: framed below instead
        rest.forEach(function (p) { if (p > g0[g0.length - 1] + 8) g0.push(p); });
        g0.openEnd = true;
      }
    }
    return G;
  }
  // Page position of an element's top or bottom from layout offsets, so reveal transforms
  // (a heading still shifted down before it blurs in) do not move the stops.
  function pageY(el, edge) {
    var y = edge === 'bottom' ? el.offsetHeight : 0, e = el;
    while (e) { y += e.offsetTop; e = e.offsetParent; }
    return y;
  }
  // Stops that frame content running from page position a to b. align: 'center' (default) or 'bottom':
  // one stop only, b 32px above the window bottom, so the cards or the strip and what their hover
  // shows are always whole, even when the title above them is cut (Michele, 13 Dec 2026).
  function frameStops(a, b, align) {
    var hv = vis(header), fv = frameV(), top = Math.round(a - hv - C.secTitle), end = Math.round(b + 32 - innerHeight);
    if (align === 'bottom') return [end];
    // The first stop always puts the title C.secTitle px under the header, like every framed section.
    if (end <= top + 48) return [top];                    // within 48px (the padding under the cards): no extra stop for a nudge
    // Taller than about two windows: evenly spaced stops between, so no move skips content.
    var n = Math.ceil((end - top) / (fv * 0.9)), out = [], k;
    for (k = 0; k <= n; k++) out.push(Math.round(top + (end - top) * k / n));
    return out;
  }
  function sectionStops() {
    var out = [], max = document.documentElement.scrollHeight - innerHeight;
    function add(stops) { stops.forEach(function (p) { out.push(Math.max(0, Math.min(max, p))); }); }
    var el;
    // Services and Steam Analysis fill the frame exactly (fitSection): one stop at the section top.
    // On a window too short for the 12px text floor the section stays taller than the frame: a second stop shows its end.
    fitSecs.forEach(function (f) {
      if (!f.el.offsetParent) return;
      var r = f.el.getBoundingClientRect(), top = Math.round(r.top + scrollY - vis(header));   /* a zoomed element reports offsetTop in its own units, so not pageY() */
      var low = r.bottom; f.end().forEach(function (e) { if (e && e.offsetParent !== null) low = Math.max(low, e.getBoundingClientRect().bottom); });
      add([top]);
      if (low - r.top > frameV() + 2) add([Math.round(low + scrollY + C.secPad - innerHeight)]);
    });
    // Testimonials: title down to the cards.
    var th = $('#testimonials-h'), tw = $('.tc-wrap') || $('#testimonials');
    if (th && th.offsetParent) add(frameStops(pageY(th), pageY(tw, 'bottom')));
    // FAQ: title down to the last question (answers open and close, so this is measured on every move).
    var fq = $('#faq');
    if (fq && (el = fq.querySelector('h2'))) add(frameStops(pageY(el), pageY(fq, 'bottom') - 40));
    // Contact: the last section; its stop is clamped to the end of the page.
    var ct = $('#contact');
    if (ct && (el = ct.querySelector('h2'))) add(frameStops(pageY(el), pageY(ct, 'bottom') - 40));
    out.sort(function (x, y) { return x - y; });
    return out;
  }
  function namedStops() {
    var G = groups(), S = window.__svcH, out = [['hero', G[0][0]], ['exp', G[0][1]], ['lead', G[0][2]]];
    if (G[1]) out.push(['svc-dev', S.stopOf('dev')], ['svc-pub', S.stopOf('pub')], ['after', S.group()[2]]);
    return out;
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
    var now = performance.now(), G = groups(), dur = G[1] && G[1].indexOf(next) >= 0 ? C.magDurSvc : C.magDur;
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
    if (!G[1] || moving(now)) return false;
    return Math.abs(scrollY - (dir > 0 ? G[1][0] : G[1][1])) <= 2;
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
  // Links to #consultancy (nav, mobile menu) land on the second screen's first stop,
  // which is the studios strip when the three share the screen.
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href="#consultancy"]');
    if (!a || !state.on || e.button > 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault(); e.stopPropagation();
    var t = groups()[0][1], l = lenis();
    if (l && !reduce.matches) l.scrollTo(t, { duration: 1.2 }); else scrollTo({ top: t, behavior: reduce.matches ? 'auto' : 'smooth' });
  }, true);

  function hookLenis() {
    // smooth-scroll.js creates window.__lenis; Lenis reads options.virtualScroll on every wheel event.
    var l = lenis();
    if (l && l.options) { l.options.virtualScroll = onVirtual; return true; }
    return false;
  }

  /* ---------- Run ---------- */
  var rz, lastW = 0, lastH = 0;
  function onResize() {
    if (innerWidth === lastW && (innerHeight === lastH || touchOnly.matches)) return;   // touch: a new height is only the address bar
    lastW = innerWidth; lastH = innerHeight;
    clearTimeout(rz); rz = setTimeout(apply, 100);
  }
  function start() {
    lastW = innerWidth; lastH = innerHeight;
    apply();
    release();
    if (!hookLenis()) { var tries = 0, t = setInterval(function () { if (hookLenis() || ++tries > 40) clearInterval(t); }, 100); }
    addEventListener('resize', onResize);
  }
  // The first pass waits for the fonts (they change the hero's height), but at most C.fontWait ms,
  // so a slow font never keeps the page hidden. If the fonts land later, the page is fitted again.
  var started = false;
  function begin() { if (!started) { started = true; start(); } }
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () { if (started) apply(); else begin(); });
    setTimeout(begin, C.fontWait);
  } else addEventListener('load', begin);
})();
