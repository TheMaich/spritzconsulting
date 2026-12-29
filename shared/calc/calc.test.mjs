import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { breakEven } from './break-even.mjs';
import { gameBudget } from './game-budget.mjs';

const close = (a, b, e = 1e-9) => assert.ok(Math.abs(a - b) < e, `${a} vs ${b}`);

test('break-even: page defaults, 29.99 SRP', () => {
  const r = breakEven({ srp: 29.99, budget: 150000 });
  close(r.netPerUnit, 29.99 * 0.70 * 0.80 * 0.90 * 0.95);
  assert.equal(r.netPerUnitRounded, 14.36);
  assert.equal(r.unitsToRecoup.x1, Math.ceil(150000 / r.netPerUnit));
  assert.equal(r.unitsToRecoup.x2, Math.ceil(300000 / r.netPerUnit));
  assert.equal(r.unitsToRecoup.x3, Math.ceil(450000 / r.netPerUnit));
  assert.equal(r.steps.length, 6);
  close(r.steps.at(-1).value, r.netPerUnit);
});

test('break-even: license fee applies as a multiplier', () => {
  const base = breakEven({ srp: 20 }).netPerUnit;
  close(breakEven({ srp: 20, licenseFeePct: 20 }).netPerUnit, base * 0.8);
});

test('break-even: clamps like the page', () => {
  const r = breakEven({ srp: 10, platformShare: 5, licenseFeePct: 500 });
  assert.equal(r.inputs.platformShare, 1);
  assert.equal(r.inputs.licenseFeePct, 100);
  assert.equal(r.netPerUnit, 0);
  assert.equal(r.unitsToRecoup, null);
});

test('break-even: no budget or no SRP gives no unit counts', () => {
  assert.equal(breakEven({ srp: 29.99 }).unitsToRecoup, null);
  assert.equal(breakEven({ budget: 1000 }).unitsToRecoup, null);
});

test('break-even: strings with $ and commas parse like the page', () => {
  assert.equal(breakEven({ srp: '$29.99', budget: '150,000' }).inputs.budget, 150000);
});

test('game budget: total and link', () => {
  const r = gameBudget({ devBudget: 250000, markupPct: 10, marketing: 100000, services: 75000 });
  assert.equal(r.markupAmount, 25000);
  assert.equal(r.total, 450000);
  assert.equal(r.breakEvenLink, '/resources/tools/publishing-break-even-calculator.html?budget=450000');
});

test('game budget: empty is zero, no link', () => {
  const r = gameBudget({});
  assert.equal(r.total, 0);
  assert.equal(r.breakEvenLink, null);
});

test('game budget: "$150,000" strings', () => {
  assert.equal(gameBudget({ devBudget: '$150,000' }).total, 150000);
});

test('game budget: no estimates when marketing and services are given (0 counts as given)', () => {
  assert.equal(gameBudget({ devBudget: 250000, marketing: 100000, services: 75000 }).estimates, undefined);
  assert.equal(gameBudget({ devBudget: 250000, marketing: 0, services: 0 }).estimates, undefined);
});

test('game budget: estimates marketing and services when left out', () => {
  const r = gameBudget({ devBudget: 400000, markupPct: 10 });
  assert.equal(r.total, 440000);
  assert.deepEqual(
    { low: r.estimates.marketing.low, typical: r.estimates.marketing.typical, high: r.estimates.marketing.high },
    { low: 80000, typical: 133000, high: 200000 });
  assert.deepEqual(
    { low: r.estimates.services.low, typical: r.estimates.services.typical, high: r.estimates.services.high },
    { low: 100000, typical: 120000, high: 140000 });
  assert.deepEqual(r.estimates.totalWithEstimates, { low: 620000, typical: 693000, high: 780000 });
  assert.match(r.estimates.note, /not an offer/);
});

test('game budget: only the missing part is estimated', () => {
  const r = gameBudget({ devBudget: 400000, marketing: 150000 });
  assert.equal(r.estimates.marketing, undefined);
  assert.equal(r.estimates.services.typical, 120000);
  assert.equal(r.estimates.totalWithEstimates.typical, 670000);
});

test('game budget: no development budget, no estimates', () => {
  assert.equal(gameBudget({}).estimates, undefined);
});

test('the estimate shares match what the game budget page says', () => {
  const gb = readFileSync(new URL('../../resources/tools/game-budget-calculator.html', import.meta.url), 'utf8');
  assert.ok(gb.includes('marketing lands at 20 to 50% of the development budget, most often about a third'));
  assert.ok(gb.includes('Services usually run 25 to 35%'));
});

// ---- Steam wishlist target ----
import SM from '../../assets/js/steam-models.js';
import { wishlistTarget as target, copiesByMonth, copiesPerWishlist, NEW_CURVE } from './wishlist-target.mjs';
const wishlistTarget = (i) => target(i, SM);

test('wishlist curve hits the anchors and interpolates', () => {
  close(copiesPerWishlist(NEW_CURVE, 1), 0.22);
  close(copiesPerWishlist(NEW_CURVE, 6), 0.43);
  close(copiesPerWishlist(NEW_CURVE, 12), 0.70);
  close(copiesPerWishlist(NEW_CURVE, 5), 0.22 + 0.21 * 4 / 5);
  close(copiesPerWishlist(NEW_CURVE, 9), 0.43 + 0.27 * 3 / 6);
  close(copiesPerWishlist(NEW_CURVE, 30), 0.70);
});

test('wishlist target is the sales forecast in reverse', () => {
  for (const price of [0, 9.99, 12.5, 19.99]) for (const months of [1, 5, 12]) for (const unitsTarget of [1, 1900, 10000, 250000]) {
    const { typical, strong, weak } = wishlistTarget({ unitsTarget, price, months }).wishlistsNeeded;
    assert.ok(copiesByMonth(SM, typical, price, months) >= unitsTarget - 1e-6);
    assert.ok(copiesByMonth(SM, typical - 1, price, months) < unitsTarget);
    assert.equal(strong, Math.ceil(typical / 1.68));
    assert.equal(weak, Math.ceil(typical * 1.68));
  }
  const year = SM.forecastSales({ wishlists: wishlistTarget({ unitsTarget: 10000, price: 19.99, months: 12 }).wishlistsNeeded.typical, price: 19.99 }).year1.base;
  assert.equal(Math.round(year), 10000);
  const ea = wishlistTarget({ unitsTarget: 10000, price: 19.99, months: 12, launchType: 'ea' }).wishlistsNeeded.typical;
  assert.equal(Math.round(SM.forecastSales({ wishlists: ea, price: 19.99, launchType: 'ea' }).year1.base), 10000);
  assert.equal(wishlistTarget({ unitsTarget: 0 }).wishlistsNeeded.typical, 0);
  assert.equal(wishlistTarget({ unitsTarget: 50000 }).inputs.months, 5);
});

test('wishlist target: gap, reached and prelaunch', () => {
  const t = wishlistTarget({ unitsTarget: 10000, months: 12 }).wishlistsNeeded.typical;
  assert.equal(wishlistTarget({ unitsTarget: 10000, months: 12, currentWishlists: 5000 }).gap.remaining, t - 5000);
  assert.equal(wishlistTarget({ unitsTarget: 10000, months: 12, currentWishlists: 20000 }).gap.reached, true);
  const pre = wishlistTarget({ unitsTarget: 10000, months: 12, currentWishlists: 20000, prelaunch: true });
  assert.equal(pre.inputs.currentWishlists, 0);
  assert.equal(pre.gap.remaining, t);
});

test('wishlist target: months below 1 clamp to 1, beyond 12 flagged', () => {
  assert.equal(wishlistTarget({ unitsTarget: 1000, months: 0 }).inputs.months, 1);
  assert.equal(wishlistTarget({ unitsTarget: 1000, months: 24 }).beyondCurve, true);
});
