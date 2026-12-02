/* Header dropdown ("About" > "My experience"), shared by every page.
   CSS (assets/css/nav-sub.css) opens it on hover and keyboard focus. This script adds what CSS cannot:
   - aria-expanded and aria-controls on the trigger, kept in sync with what is on screen;
   - Escape closes it (and puts focus back on the trigger); it stays closed until the pointer or focus
     leaves and comes back, so the user is never stuck with it open;
   - touch screens (no hover): the first tap opens the menu, a second tap follows the link; a tap
     elsewhere closes it. */
(function () {
  'use strict';
  var item = document.querySelector('.nav-item');
  if (!item) return;
  var trigger = item.querySelector(':scope > a');
  var sub = item.querySelector('.nav-sub');
  if (!trigger || !sub) return;

  var noHover = matchMedia('(hover: none)');
  if (!sub.id) sub.id = 'nav-sub';
  trigger.setAttribute('aria-controls', sub.id);
  trigger.setAttribute('aria-expanded', 'false');

  function shown() {
    if (item.classList.contains('is-dismissed')) return false;
    return item.classList.contains('is-open') || item.matches(':hover') || item.matches(':focus-within');
  }
  function sync() { trigger.setAttribute('aria-expanded', shown() ? 'true' : 'false'); }
  function later() { setTimeout(sync, 0); }

  item.addEventListener('mouseenter', later);
  item.addEventListener('mouseleave', function () { item.classList.remove('is-dismissed'); later(); });
  item.addEventListener('focusin', later);
  item.addEventListener('focusout', function (e) {
    if (e.relatedTarget && !item.contains(e.relatedTarget)) { item.classList.remove('is-dismissed'); item.classList.remove('is-open'); }
    later();
  });

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape' || !shown()) return;
    item.classList.add('is-dismissed');
    item.classList.remove('is-open');
    if (item.contains(document.activeElement)) trigger.focus();
    sync();
  });

  // Capture phase on document, registered before the page scripts: the homepage (frame-fit.js) takes clicks on
  // links to #consultancy in the capture phase too and would scroll before this handler ran.
  document.addEventListener('click', function (e) {
    var hit = e.target.closest && e.target.closest('.nav-item > a');
    if (hit !== trigger) return;
    if (noHover.matches && !item.classList.contains('is-open')) {
      e.preventDefault();
      e.stopImmediatePropagation();       // first tap only opens the menu
      item.classList.remove('is-dismissed');
      item.classList.add('is-open');
      sync();
    } else if (item.classList.contains('is-open')) {
      item.classList.remove('is-open');   // second tap: the link goes ahead, the menu closes
      item.classList.add('is-dismissed'); // touch keeps :hover and focus on the link, which would keep it open
      trigger.blur();
      later();
    }
  }, true);
  document.addEventListener('click', function (e) {
    if (!item.contains(e.target) && item.classList.contains('is-open')) {
      item.classList.remove('is-open');
      sync();
    }
  });
})();
