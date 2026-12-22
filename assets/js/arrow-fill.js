// Arrow fill button (decision 12 Dec 2026). See assets/css/arrow-fill.css.
// Adds the fill circle, the clay label copy, the arrow circle and the ring to every yellow button.
// The button's own children stay where they are, so scripts that change a label
// (querySelector('span').textContent = ...) keep working; a MutationObserver copies the change.
// Left out on purpose: the Steam order modal (checkout is frozen), copy buttons and back links.
(function () {
  var SELECTOR = [
    '.btn-primary',
    '.sa-tier .sa-buy',
    '.nav a.book-call-cta',
    '.context-cta-btn',
    '.cta-card-btn',
    '.calc-nav-btn:not(.calc-nav-back)',
    '.recoup-calc-wrap > a'
  ].join(',');
  var SKIP = '.om-submit, #om, [id^="om-"], .om';
  var ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>';

  // The words a reader sees: no aria-hidden copies (nav text roll), no icons, no typed arrows.
  function labelText(btn) {
    var out = '';
    (function walk(node) {
      node.childNodes.forEach(function (n) {
        if (n.nodeType === 3) { out += n.nodeValue; return; }
        if (n.nodeType !== 1) return;
        if (n.tagName === 'I' && /\baf-/.test(n.className)) return;
        if (n.tagName === 'svg' || n.getAttribute('aria-hidden') === 'true' || n.classList.contains('arrow')) return;
        // Words left out on phones (.wide-only) stay out of the copy too.
        if (n.classList.contains('wide-only') && getComputedStyle(n).display === 'none') return;
        walk(n);
      });
    })(btn);
    return out.replace(/[→↗]/g, '').replace(/\s+/g, ' ').trim();
  }

  function size(btn) {
    var h = btn.offsetHeight;
    if (!h) return;
    var c = Math.round(h * 0.72);
    var r = Math.max(3, Math.round((h - c) / 2));
    var base = parseFloat(btn.dataset.afPad);
    btn.style.setProperty('--af-c', c + 'px');
    btn.style.setProperty('--af-r', r + 'px');
    btn.style.paddingRight = (base + c + r + 2) + 'px';
  }

  function enhance(btn) {
    if (btn.classList.contains('af') || btn.closest(SKIP)) return;
    var text = labelText(btn);
    if (!text) return;
    btn.dataset.afPad = parseFloat(getComputedStyle(btn).paddingLeft) || 16;
    // Typed arrows in the label ("Next tool ->") give way to the circle arrow.
    btn.childNodes.forEach(function (n) {
      if (n.nodeType === 3 && /[→↗]/.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace(/\s*[→↗]\s*/g, ' ');
    });
    btn.classList.add('af');
    var fill = document.createElement('i'); fill.className = 'af-fill'; fill.setAttribute('aria-hidden', 'true');
    var clone = document.createElement('i'); clone.className = 'af-clone'; clone.setAttribute('aria-hidden', 'true'); clone.textContent = text;
    var icon = document.createElement('i'); icon.className = 'af-icon'; icon.setAttribute('aria-hidden', 'true'); icon.innerHTML = ARROW + ARROW;
    var ring = document.createElement('i'); ring.className = 'af-ring'; ring.setAttribute('aria-hidden', 'true');
    btn.append(fill, clone, icon, ring);
    size(btn);
    if (ro) ro.observe(btn);

    var relabel = function () {
      var t = labelText(btn);
      if (t && clone.textContent !== t) clone.textContent = t;
    };
    new MutationObserver(relabel).observe(btn, { childList: true, subtree: true, characterData: true });
    if (btn.querySelector('.wide-only')) window.matchMedia('(max-width: 767px)').addEventListener('change', relabel);

    // Touch: hold the fill for the length of the animation after a tap, as the original does.
    var timer = 0;
    btn.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse') return;
      clearTimeout(timer);
      btn.setAttribute('data-af-pressed', '');
    });
    ['pointerup', 'pointercancel'].forEach(function (ev) {
      btn.addEventListener(ev, function (e) {
        if (e.pointerType === 'mouse') return;
        clearTimeout(timer);
        timer = setTimeout(function () { btn.removeAttribute('data-af-pressed'); }, 450);
      });
    });
  }

  // Re-size when a button's height changes: fonts, breakpoints, or a hidden header button that appears.
  var ro = 'ResizeObserver' in window ? new ResizeObserver(function (entries) {
    entries.forEach(function (e) { var h = e.target.offsetHeight; if (h && String(h) !== e.target.dataset.afH) { e.target.dataset.afH = h; size(e.target); } });
  }) : null;

  function run() {
    document.querySelectorAll(SELECTOR).forEach(enhance);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
  // Buttons that get a class later (the picked Steam tier) or change size (fonts, breakpoints).
  window.addEventListener('load', run);
  if (!ro) window.addEventListener('resize', function () { document.querySelectorAll('.af').forEach(size); });
})();
