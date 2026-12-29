/* Contact card: click tracking, wobble and cursor glow. Raise the ?v= on every page that loads this file after a change. */
(function() {
  document.querySelectorAll('[data-contact-cta]').forEach(function(el) {
    el.addEventListener('click', function() {
      if (window.zaraz) { zaraz.track('cta_click', { page: location.pathname }); }
    });
  });

  /* Attention nudge: wobble ~5s after scroll-in, then idle ~60s, suppressed on hover. */
  (function () {
    var card = document.querySelector('.context-cta');
    if (!card || typeof IntersectionObserver === 'undefined' || !card.animate) return;

    var reduceMotion = !!(window.matchMedia
      && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    var hovering = false;
    var visible = false;
    var currentAnim = null;
    var startTimer = null;
    var idleTimer = null;

    function clearStartTimer() {
      if (startTimer !== null) { window.clearTimeout(startTimer); startTimer = null; }
    }
    function clearIdleTimer() {
      if (idleTimer !== null) { window.clearTimeout(idleTimer); idleTimer = null; }
    }

    function hexToRgba(hex, alpha) {
      var h = hex.replace('#', '');
      if (h.length === 3) { h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2]; }
      var r = parseInt(h.slice(0, 2), 16);
      var g = parseInt(h.slice(2, 4), 16);
      var b = parseInt(h.slice(4, 6), 16);
      return 'rgba(' + r + ', ' + g + ', ' + b + ', ' + alpha + ')';
    }

    function scheduleIdle() {
      clearIdleTimer();
      if (hovering || !visible) return;
      idleTimer = window.setTimeout(function () { idleTimer = null; play(); }, 60000);
    }

    function play() {
      startTimer = null;
      if (hovering || !visible) return;
      if (reduceMotion) {
        var clay = (getComputedStyle(document.documentElement)
          .getPropertyValue('--clay') || '#8A6600').trim();
        currentAnim = card.animate([
          { boxShadow: '0 0 0 0 ' + hexToRgba(clay, 0), borderColor: hexToRgba(clay, 0.35) },
          { boxShadow: '0 0 0 6px ' + hexToRgba(clay, 0.22), borderColor: hexToRgba(clay, 0.9), offset: 0.5 },
          { boxShadow: '0 0 0 0 ' + hexToRgba(clay, 0), borderColor: hexToRgba(clay, 0.35) }
        ], { duration: 900, easing: 'ease-out' });
      } else {
        currentAnim = card.animate([
          { transform: 'rotate(0deg)' },
          { transform: 'rotate(-1deg)', offset: 0.25 },
          { transform: 'rotate(1deg)', offset: 0.55 },
          { transform: 'rotate(-0.5deg)', offset: 0.8 },
          { transform: 'rotate(0deg)' }
        ], { duration: 450, easing: 'ease-out', composite: 'add' });
      }
      if (currentAnim) {
        currentAnim.onfinish = function () { currentAnim = null; scheduleIdle(); };
        currentAnim.oncancel = function () { currentAnim = null; };
      }
    }

    function stopWobble() {
      clearStartTimer();
      clearIdleTimer();
      if (currentAnim) { try { currentAnim.cancel(); } catch (e) {} currentAnim = null; }
      card.style.transform = '';
    }

    card.addEventListener('mouseenter', function () {
      hovering = true;
      stopWobble();
    });
    card.addEventListener('mouseleave', function () {
      hovering = false;
      scheduleIdle();
    });

    var observer = new IntersectionObserver(function (entries) {
      var entry = entries[0];
      if (entry.isIntersecting && entry.intersectionRatio >= 0.6) {
        if (!visible) {
          visible = true;
          if (!hovering) {
            clearStartTimer();
            startTimer = window.setTimeout(play, 5000);
          }
        }
      } else {
        visible = false;
        stopWobble();
      }
    }, { threshold: [0, 0.6, 1] });
    observer.observe(card);
  })();

  /* Cursor-following glow: write pointer position into --mx/--my. */
  (function () {
    var card = document.querySelector('.context-cta');
    if (!card) return;
    if (window.matchMedia
      && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    card.addEventListener('pointermove', function (e) {
      var rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', (e.clientX - rect.left) + 'px');
      card.style.setProperty('--my', (e.clientY - rect.top) + 'px');
    });
  })();
})();
