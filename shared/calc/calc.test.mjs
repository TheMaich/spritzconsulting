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

// Drift guard: if the page formula changes, this fails and the modules must follow.
test('pages still use the formulas these modules mirror', () => {
  const be = readFileSync(new URL('../../resources/tools/publishing-break-even-calculator.html', import.meta.url), 'utf8');
  assert.ok(be.includes('var net = srp * adj * plat * tax * ret * licMul;'));
  assert.ok(be.includes('var licMul = 1 - (lic / 100);'));
  assert.ok(be.includes('Math.ceil((budget * 2) / net)'));
  const gb = readFileSync(new URL('../../resources/tools/game-budget-calculator.html', import.meta.url), 'utf8');
  assert.ok(gb.includes('var total = dev + markupAmt + marketing + services;'));
  assert.ok(gb.includes('var markupAmt = dev * (markupPct / 100);'));
  // The estimate shares come from this sentence on the page.
  assert.ok(gb.includes('marketing lands at 20 to 50% of the development budget, most often about a third'));
  assert.ok(gb.includes('Services usually run 25 to 35%'));
});

// ---- Steam wishlist target ----
import { wishlistTarget, copiesPerWishlist, NEW_CURVE } from './wishlist-target.mjs';

test('wishlist curve hits the anchors and interpolates', () => {
  close(copiesPerWishlist(NEW_CURVE, 1), 0.22);
  close(copiesPerWishlist(NEW_CURVE, 6), 0.43);
  close(copiesPerWishlist(NEW_CURVE, 12), 0.70);
  close(copiesPerWishlist(NEW_CURVE, 5), 0.22 + 0.21 * 4 / 5);
  close(copiesPerWishlist(NEW_CURVE, 9), 0.43 + 0.27 * 3 / 6);
  close(copiesPerWishlist(NEW_CURVE, 30), 0.70);
});

test('wishlist target: page defaults, 50,000 units in 5 months', () => {
  const r = wishlistTarget({ unitsTarget: 50000 });
  const rate = 0.22 + 0.21 * 4 / 5;
  assert.equal(r.inputs.months, 5);
  assert.equal(r.wishlistsNeeded.typical, Math.ceil(50000 / rate));
  assert.equal(r.wishlistsNeeded.strong, Math.ceil(50000 / rate / 1.68));
  assert.equal(r.wishlistsNeeded.weak, Math.ceil(50000 / rate * 1.68));
  assert.equal(r.beyondCurve, false);
  assert.equal(r.gap, null);
});

test('wishlist target: gap, reached and prelaunch', () => {
  const t = wishlistTarget({ unitsTarget: 10000, months: 12 }).wishlistsNeeded.typical;
  assert.equal(t, Math.ceil(10000 / 0.70));
  assert.equal(wishlistTarget({ unitsTarget: 10000, months: 12, currentWishlists: 5000 }).gap.remaining, Math.ceil(10000 / 0.70 - 5000));
  assert.equal(wishlistTarget({ unitsTarget: 10000, months: 12, currentWishlists: 20000 }).gap.reached, true);
  const pre = wishlistTarget({ unitsTarget: 10000, months: 12, currentWishlists: 20000, prelaunch: true });
  assert.equal(pre.inputs.currentWishlists, 0);
  assert.equal(pre.gap.remaining, t);
});

test('wishlist target: months below 1 clamp to 1, beyond 12 flagged', () => {
  assert.equal(wishlistTarget({ unitsTarget: 1000, months: 0 }).inputs.months, 1);
  assert.equal(wishlistTarget({ unitsTarget: 1000, months: 24 }).beyondCurve, true);
});

test('wishlist page still uses the curves this module mirrors', () => {
  const p = readFileSync(new URL('../../resources/tools/steam-wishlist-target-calculator.html', import.meta.url), 'utf8');
  assert.ok(p.includes('var NEW_CURVE = { 1: 0.22, 6: 0.43, 12: 0.70 };'));
  assert.ok(p.includes('var OLD_CURVE = { 1: 0.45, 6: 0.82, 12: 0.99 };'));
  assert.ok(p.includes('var QUALITY_GAP = 1.68;'));
  assert.ok(p.includes('if (months <= 6) return c[1] + (c[6] - c[1]) * (months - 1) / 5;'));
  assert.ok(p.includes('var months = Math.max(1, num(monthsInput, 5));'));
});
