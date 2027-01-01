/* Visit statistics: Umami Cloud, EU data region, no cookies (Michele, 28 Dec 2026).
   - The visitor code changes every day (data-salt-rotation).
   - Of an address, only the path and the utm_ tags are sent. Click codes, order codes and typed values never are.
   - The pages and the order form already call window.zaraz.track(). Zaraz is off, so this file receives those calls.
   - ?stats=off on any page stops counting this browser, ?stats=on starts again. The privacy page has a link for it.
   What is measured and why: docs/funnel-instrumentation.md. Any change here must be checked against /privacy/. */
(function () {
  'use strict';
  var SITE_ID = '9f864b08-a3cc-400a-8956-70b5b4e30430';    /* Umami > Websites > Edit > Tracking code. Empty: nothing loads. */
  var SRC = 'https://cloud.umami.is/script.js';
  var HOSTS = 'spritzconsulting.com,www.spritzconsulting.com';
  var OFF = 'umami.disabled';                              /* the name Umami's own script checks */
  var UTM = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'];

  function isOff() { try { return !!localStorage.getItem(OFF); } catch (e) { return false; } }
  var ask = new URLSearchParams(location.search).get('stats');
  try {
    if (ask === 'off') localStorage.setItem(OFF, '1');
    if (ask === 'on') localStorage.removeItem(OFF);
  } catch (e) { /* storage blocked: the choice cannot be kept */ }

  /* Keeps the path and the utm_ tags of an address. */
  function clean(address) {
    if (!address) return address;
    try {
      var u = new URL(address, location.href), keep = new URLSearchParams();
      UTM.forEach(function (n) { var v = u.searchParams.get(n); if (v) keep.set(n, v.slice(0, 100)); });
      var q = keep.toString();
      return u.origin + u.pathname + (q ? '?' + q : '');
    } catch (e) { return ''; }
  }
  window.mdnStatsClean = function (type, payload) {
    if (!payload) return payload;
    payload.url = clean(payload.url);
    if (payload.referrer) payload.referrer = clean(payload.referrer).split('?')[0];
    return payload;
  };

  /* Events wait here until Umami's script has loaded. */
  var queue = [];
  function send(name, data) {
    if (isOff()) return;
    if (window.umami && window.umami.track) { window.umami.track(name, data); return; }
    if (queue.length < 30) queue.push([name, data]);
  }
  function track(name, props) {
    try {
      var data = {}, k;
      for (k in props) if (k !== 'page' && UTM.indexOf(k) < 0 && props[k] != null) data[k] = props[k];   /* both already in the address */
      send(String(name).slice(0, 50), data);
    } catch (e) { /* statistics must never break a page */ }
  }

  /* Calls from the pages. booking_click is left out: the listener below counts it on every page, once. */
  window.zaraz = window.zaraz || {};
  window.zaraz.track = function (name, props) {
    if (name === 'order_form_open') openTier = props && props.tier;
    if (name === 'order_form_submit') openTier = null;
    if (name !== 'booking_click') track(name, props);
  };

  /* "order_form_close": the order form was closed, or the page was left, before the order was sent. Only the tier is sent. */
  var openTier = null;
  function onOrderClose() {
    if (!openTier) return;
    track('order_form_close', { tier: openTier });
    openTier = null;
  }
  document.addEventListener('close', function (e) { if (e.target.id === 'order-modal') onOrderClose(); }, true);
  window.addEventListener('pagehide', onOrderClose);

  /* "faq_open": the question that was opened, once per page. Every way of opening one ends in a click on .faq-toggle. */
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.faq-toggle');
    if (!b || b.statsSent || b.getAttribute('aria-expanded') === 'true') return;
    var q = b.closest('.faq-item').querySelector('.faq-question');
    b.statsSent = true;
    track('faq_open', { question: q.textContent.trim().replace(/\s+/g, ' ') });
  }, true);

  function onBooking(e) {
    if (e.type === 'auxclick' && e.button !== 1) return;
    var a = e.target && e.target.closest && e.target.closest('a[href*="zcal.co/micheledinardo"]');
    if (a) track('booking_click', { placement: a.getAttribute('data-booking') || 'other' });
  }
  document.addEventListener('click', onBooking, true);
  document.addEventListener('auxclick', onBooking, true);  /* middle click */

  /* Privacy page: the link that stops or restarts counting in this browser. */
  function paintToggle() {
    var a = document.querySelector('[data-stats-toggle]');
    if (!a) return;
    a.textContent = isOff() ? 'Count my visits again' : 'Stop counting my visits in this browser';
    a.setAttribute('href', isOff() ? '?stats=on#cookies' : '?stats=off#cookies');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', paintToggle); else paintToggle();

  if (!SITE_ID || isOff()) return;
  var s = document.createElement('script');
  s.async = true;
  s.src = SRC;
  s.setAttribute('data-website-id', SITE_ID);
  s.setAttribute('data-domains', HOSTS);
  s.setAttribute('data-salt-rotation', 'daily');
  s.setAttribute('data-exclude-hash', 'true');
  s.setAttribute('data-before-send', 'mdnStatsClean');
  s.onload = function () { queue.splice(0).forEach(function (q) { send(q[0], q[1]); }); };
  document.head.appendChild(s);

  /* "slides_hover": once per page, when the mouse rests for one second on the analysis slides (home strip, sample
     gallery on /steam-analysis/). The second filters out a pointer that only passes by while the page scrolls. */
  var SLIDES = '.sas-deck-reel li, .sa-slide', hoverTimer = 0, hoverSent = false;
  function onSlides(el) { return !!(el && el.closest && el.closest(SLIDES)); }
  document.addEventListener('pointerover', function (e) {
    if (hoverSent || hoverTimer || e.pointerType !== 'mouse' || !onSlides(e.target)) return;
    hoverTimer = setTimeout(function () { hoverSent = true; track('slides_hover'); }, 1000);
  });
  document.addEventListener('pointerout', function (e) {
    if (onSlides(e.target) && !onSlides(e.relatedTarget)) { clearTimeout(hoverTimer); hoverTimer = 0; }
  });

  /* "engaged": once per page, after 15 seconds on screen and at least one scroll, tap, click or key press.
     It gives one-page visits a duration, and simple bots do not trigger it. Which key or place is not sent. */
  var ENGAGED_AFTER = 15, INPUTS = ['wheel', 'touchmove', 'pointerdown', 'keydown'];
  var seconds = 0, acted = false;
  function onInput(e) {
    if (!e.isTrusted) return;
    acted = true;
    INPUTS.forEach(function (n) { document.removeEventListener(n, onInput, true); });
  }
  INPUTS.forEach(function (n) { document.addEventListener(n, onInput, { capture: true, passive: true }); });
  /* "section_view": once per section, when it stays in the middle of the screen for two checks in a row, one second apart.
     It waits for the same first scroll, tap, click or key press, so that bots that only load a page do not trigger it. */
  var sections = [].slice.call(document.querySelectorAll('.section[id]')), before = [], engaged = false;
  function checkSections() {
    var h = window.innerHeight;
    var now = sections.filter(function (el) {
      var r = el.getBoundingClientRect();
      return r.top < h * 0.6 && r.bottom > h * 0.4;
    });
    now.forEach(function (el) {
      if (before.indexOf(el) < 0) return;
      sections.splice(sections.indexOf(el), 1);
      track('section_view', { section: el.id });
    });
    before = now;
  }
  /* "scroll_25", "scroll_50", "scroll_75", "scroll_100": how far down the page the visitor got, each once per page,
     with the heading they were at. The headings are read when the page loads, so nothing a visitor types can be in them. */
  var steps = [25, 50, 75, 100];
  var headings = [].map.call(document.querySelectorAll('main h1, main h2'), function (el) {
    return { el: el, text: el.textContent.trim().replace(/\s+/g, ' ').slice(0, 100) };
  });
  function checkScroll() {
    var room = document.documentElement.scrollHeight - window.innerHeight;
    if (!acted || room < 50) return;
    var percent = window.scrollY / room * 100 + 2;         /* 98% counts as the end */
    if (percent < steps[0]) return;
    var at = '', top = -Infinity;
    headings.forEach(function (x) {
      var r = x.el.getBoundingClientRect();
      if (r.width && r.top <= window.innerHeight * 0.6 && r.top > top) { top = r.top; at = x.text; }
    });
    while (steps.length && percent >= steps[0]) track('scroll_' + steps.shift(), { heading: at });
  }
  window.addEventListener('pagehide', checkScroll);

  var timer = setInterval(function () {
    if (document.visibilityState !== 'visible') { before = []; return; }
    seconds++;
    if (!acted) return;
    checkSections();
    checkScroll();
    if (!engaged && seconds >= ENGAGED_AFTER) { engaged = true; track('engaged'); }
    if (engaged && !sections.length && !steps.length) clearInterval(timer);
  }, 1000);
})();
