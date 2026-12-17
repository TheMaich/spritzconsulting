// Live health check of the Steam Analysis checkout. Run: node workers/checkout/health.mjs
// Run it after every deploy and after any change in Stripe or in the dashboard variables (README, "Health check").
// It checks what a buyer needs and nothing else:
//   1. /api/order/config answers, ordering is on, every tier and Express amount is there.
//   2. Two real Checkout sessions open in Stripe: Indie + Express and Publisher + Express. Together they use
//      all four live price ids, so a sandbox or archived id fails here ("checkout_failed") within a day.
// The sessions are never paid and expire on their own. Nothing is emailed: emails go out only for paid orders.
const BASE = process.env.CHECKOUT_BASE || 'https://spritzconsulting.com';
const ORIGIN = 'https://spritzconsulting.com';
const CURRENCIES = ['eur', 'usd', 'gbp'];
const TIERS = ['standard', 'premium'];
const problems = [];

function complete(map) {
  return map && CURRENCIES.every((c) => Number.isFinite(Number(map[c])) && Number(map[c]) > 0);
}

const res = await fetch(BASE + '/api/order/config', { headers: { Accept: 'application/json', Origin: ORIGIN } });
let cfg = {};
if (!res.ok) problems.push('config: HTTP ' + res.status);
else cfg = await res.json();
if (cfg.enabled !== true) problems.push('config: enabled is not true (EXPRESS_ENABLED off?)');
for (const t of TIERS) {
  if (!complete(cfg.amounts && cfg.amounts[t])) problems.push('config: amounts missing for ' + t);
  if (!complete(cfg.express && cfg.express[t])) problems.push('config: Express amounts missing for ' + t);
}

for (const version of TIERS) {
  const r = await fetch(BASE + '/api/order', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json', Origin: ORIGIN },
    body: JSON.stringify({
      version,
      steam: 'https://store.steampowered.com/app/70/HalfLife/',
      email: 'checkout-health@example.com',
      wishlists: '',
      notes: 'Automated daily checkout check, never paid.',
      news: false,
      express: true,
      promo: '',
      page: '/steam-analysis/',
      referrer: '',
      source: 'health-check',
    }),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !String(j.url || '').startsWith('https://checkout.stripe.com/')) {
    problems.push('order ' + version + ' + Express: HTTP ' + r.status + ' ' + (j.error || 'no checkout url'));
  } else {
    console.log('ok   ' + version + ' + Express opens Stripe Checkout');
  }
}

if (problems.length) {
  for (const p of problems) console.error('FAIL ' + p);
  console.error('\nBuyers cannot order. See workers/checkout/README.md, "Health check".');
  process.exit(1);
}
console.log('ok   config: ordering on, all amounts present\nall passed');
