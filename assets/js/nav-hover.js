// Nav hover (decision 12 Dec 2026). See assets/css/nav-hover.css.
(function () {
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!fine.matches || reduce.matches) return;

  function init() {
    var nav = document.querySelector('.site-header .nav');
    if (!nav) return;
    var links = Array.prototype.slice.call(nav.querySelectorAll('a'));
    var NS = 'http://www.w3.org/2000/svg', n = 0, rings = [];

    // 1. Text roll: wrap the label, add an aria-hidden copy under it.
    links.forEach(function (a) {
      var label = a.querySelector(':scope > span');
      if (!label || label.querySelector('.nh-roll')) return;
      var roll = document.createElement('span');
      roll.className = 'nh-roll';
      var line = document.createElement('span');
      line.className = 'nh-line';
      while (label.firstChild) line.appendChild(label.firstChild);
      var alt = line.cloneNode(true);
      alt.className = 'nh-line nh-alt';
      alt.setAttribute('aria-hidden', 'true');
      roll.appendChild(line);
      roll.appendChild(alt);
      label.appendChild(roll);

      // 2. Edge light ring on the pill: an SVG rect stroke lit by a radial
      // gradient, so the curves are vector and antialiased.
      var id = 'nh-g' + (n++);
      var svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('class', 'nh-ring');
      svg.setAttribute('aria-hidden', 'true');
      svg.setAttribute('focusable', 'false');
      svg.innerHTML =
        '<defs><radialGradient id="' + id + '" gradientUnits="userSpaceOnUse" cx="-200" cy="-200" r="70">' +
          '<stop offset="0" style="stop-color:var(--clay);stop-opacity:.9"/>' +
          '<stop offset=".55" style="stop-color:var(--clay);stop-opacity:.3"/>' +
          '<stop offset="1" style="stop-color:var(--clay);stop-opacity:0"/>' +
        '</radialGradient></defs><rect stroke="url(#' + id + ')"/>';
      a.appendChild(svg);
      rings.push({ a: a, grad: svg.querySelector('radialGradient'), rect: svg.querySelector('rect') });
    });

    // Size each rect to its link (CSS px, so the header zoom does not matter).
    function size() {
      rings.forEach(function (r) {
        var w = r.a.offsetWidth, h = r.a.offsetHeight;
        r.rect.setAttribute('x', .5); r.rect.setAttribute('y', .5);
        r.rect.setAttribute('width', Math.max(w - 1, 0));
        r.rect.setAttribute('height', Math.max(h - 1, 0));
        r.rect.setAttribute('rx', Math.max(0, (h - 1) / 2));
        r.w = w; r.h = h;
      });
    }
    size();
    window.addEventListener('resize', size);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(size);

    // The light trails the pointer: each frame it closes 10% of the gap.
    // Each ring's strength comes from the light's distance to its link:
    // full on the link, gone at FADE px, smoothstep in between, then eased in time.
    var target = { x: -9999, y: -9999 }, pos = { x: -9999, y: -9999 };
    var raf = 0;
    var NEAR = 240;   // px around the nav where the pointer is tracked
    var FADE = 80;
    var cur = links.map(function () { return 0; });   // shown strength per ring

    function smooth(t) { t = Math.min(Math.max(t, 0), 1); return t * t * (3 - 2 * t); }

    function frame() {
      var busy = false;
      pos.x += (target.x - pos.x) * 0.1;
      pos.y += (target.y - pos.y) * 0.1;
      for (var i = 0; i < links.length; i++) {
        var r = links[i].getBoundingClientRect();
        var dx = Math.max(r.left - pos.x, 0, pos.x - r.right);
        var dy = Math.max(r.top - pos.y, 0, pos.y - r.bottom);
        var g = 1 - smooth(Math.sqrt(dx * dx + dy * dy) / FADE);
        // ease the shown strength toward the goal, so a ring takes about
        // 0.4s to light or dim however fast the pointer moves
        cur[i] += (g - cur[i]) * 0.09;
        if (Math.abs(g - cur[i]) < 0.002) cur[i] = g;
        if (cur[i] !== g) busy = true;
        // light centre in the link's own CSS px (screen px / header zoom)
        var ring = rings[i];
        if (!ring) continue;
        var k = ring.w ? r.width / ring.w : 1;
        ring.grad.setAttribute('cx', ((pos.x - r.left) / k).toFixed(1));
        ring.grad.setAttribute('cy', ((pos.y - r.top) / k).toFixed(1));
        links[i].style.setProperty('--go', cur[i].toFixed(3));
      }
      if (busy || Math.abs(target.x - pos.x) > 0.3 || Math.abs(target.y - pos.y) > 0.3) {
        raf = requestAnimationFrame(frame);
      } else {
        raf = 0;
      }
    }
    function kick() { if (!raf) raf = requestAnimationFrame(frame); }

    document.addEventListener('pointermove', function (e) {
      var b = nav.getBoundingClientRect();
      var isNear = e.clientX > b.left - NEAR && e.clientX < b.right + NEAR &&
                   e.clientY > b.top - NEAR && e.clientY < b.bottom + NEAR;
      if (!isNear) {
        // send the light away just past the fade, so the rings fade out
        if (target.y > -999 && target.y < b.bottom + NEAR) { target.y = b.bottom + FADE * 2; kick(); }
        return;
      }
      // coming back after a while: start the light at the pointer, so it
      // does not sweep across the whole nav
      if (Math.abs(pos.x - e.clientX) > NEAR || Math.abs(pos.y - e.clientY) > NEAR) {
        pos.x = e.clientX; pos.y = b.bottom + FADE * 2;
      }
      target.x = e.clientX; target.y = e.clientY;
      kick();
    }, { passive: true });

    // pointer leaves the window: fade the rings out
    document.documentElement.addEventListener('mouseleave', function () {
      var b = nav.getBoundingClientRect();
      target.y = b.bottom + FADE * 2;
      kick();
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
