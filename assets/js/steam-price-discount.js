/* Steam Analysis tier cards: show the global discount the checkout Worker applies (PRICE_PERCENT_OFF).
   Reads GET /api/order/config. When it reports percentOff above 0, each paid card gets:
   - the list prices struck through,
   - the discounted prices underneath, from the same config Stripe charges,
   - a corner ribbon with the discount name (PRICE_DISCOUNT_LABEL, optional) and the percentage.
   With no discount, or when the Worker does not answer, the cards keep the list prices in the HTML.
   Styles: assets/css/steam-tier-card.css ("Discount"). Load it with defer. */
(function () {
  var SYMBOL = { eur: '€', usd: '$', gbp: '£' };
  var ORDER = ['eur', 'usd', 'gbp'];

  function money(c, n) {
    var v = Number(n);
    return SYMBOL[c] + (Math.round(v) === v ? String(v) : v.toFixed(2));
  }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  }
  function amounts(a) {
    var box = el('span', 'sa-amts sa-now');
    ORDER.forEach(function (c, i) {
      if (i) { var s = el('span', 'sep', '/'); s.setAttribute('aria-hidden', 'true'); box.appendChild(s); }
      box.appendChild(el('span', '', money(c, a[c])));
    });
    return box;
  }
  function complete(a) {
    return a && ORDER.every(function (c) { return isFinite(Number(a[c])); });
  }

  function apply(cfg) {
    var pct = Number(cfg && cfg.percentOff);
    if (!(pct > 0 && pct <= 100) || !cfg.amounts) return;
    var name = cfg.discountLabel ? String(cfg.discountLabel) : '';
    document.querySelectorAll('.sa-tier').forEach(function (card) {
      var buy = card.querySelector('.sa-buy[data-order]');
      var tier = buy && buy.getAttribute('data-order');
      var now = cfg.amounts[tier];
      var price = card.querySelector('.sa-price');
      var was = price && price.querySelector('.sa-amts');
      if (!complete(now) || !was || price.classList.contains('is-sale')) return;

      price.classList.add('is-sale');
      was.classList.add('sa-was');
      was.insertBefore(el('span', 'sa-vh', 'Standard price: '), was.firstChild);
      var next = amounts(now);
      next.insertBefore(el('span', 'sa-vh', (name || 'Discounted') + ' price, ' + pct + '% off: '), next.firstChild);
      price.insertBefore(next, was.nextSibling);

      var ribbon = el('div', 'sa-ribbon' + (name ? ' has-name' : '') + (name.length > 15 ? ' is-long' : ''));
      ribbon.setAttribute('aria-hidden', 'true');
      var band = el('span', 'sa-band');
      if (name) band.appendChild(el('b', '', name));
      band.appendChild(el('span', '', pct + '% off'));
      ribbon.appendChild(band);
      card.appendChild(ribbon);
      if (card.parentNode) card.parentNode.classList.add('has-sale');
    });
  }

  if (!window.fetch) return;
  fetch('/api/order/config', { headers: { Accept: 'application/json' } })
    .then(function (r) { if (!r.ok) throw new Error('http_' + r.status); return r.json(); })
    .then(apply)
    .catch(function () {});
})();
