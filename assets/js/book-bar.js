/* Phone booking bar (assets/css/book-bar.css): on once the hero has scrolled away, off again as soon as the
   contact section comes into view, and it stays off below it. */
(function () {
  'use strict';
  var bar = document.querySelector('.book-bar');
  var hero = document.getElementById('top');
  var contact = document.getElementById('contact');
  if (!bar || !hero || !contact) return;
  var frame = 0;
  function update() {
    frame = 0;
    var on = hero.getBoundingClientRect().bottom <= 0 && contact.getBoundingClientRect().top >= window.innerHeight;
    bar.classList.toggle('is-on', on);
  }
  function queue() { if (!frame) frame = requestAnimationFrame(update); }
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  update();
})();
