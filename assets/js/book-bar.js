/* Phone bottom bar (assets/css/book-bar.css): on once the data-after element (default: the hero, #top) has
   scrolled away. If the data-until element (default: #contact) exists, the bar goes off as soon as it comes
   into view and stays off below it. */
(function () {
  'use strict';
  var bar = document.querySelector('.book-bar');
  if (!bar) return;
  var after = document.querySelector(bar.dataset.after || '#top');
  var until = document.querySelector(bar.dataset.until || '#contact');
  if (!after) return;
  var frame = 0;
  function update() {
    frame = 0;
    var on = after.getBoundingClientRect().bottom <= 0 && (!until || until.getBoundingClientRect().top >= window.innerHeight);
    bar.classList.toggle('is-on', on);
  }
  function queue() { if (!frame) frame = requestAnimationFrame(update); }
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  update();
})();
