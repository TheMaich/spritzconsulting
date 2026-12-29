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
  window.zaraz.track = function (name, props) { if (name !== 'booking_click') track(name, props); };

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
  var timer = setInterval(function () {
    if (document.visibilityState === 'visible') seconds++;
    if (seconds < ENGAGED_AFTER || !acted) return;
    clearInterval(timer);
    track('engaged');
  }, 1000);
})();
