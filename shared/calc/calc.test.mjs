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

// Drift guard: if the page formula changes, this fails and the modules must follow.
test('pages still use the formulas these modules mirror', () => {
  const be = readFileSync(new URL('../../resources/tools/publishing-break-even-calculator.html', import.meta.url), 'utf8');
  assert.ok(be.includes('var net = srp * adj * plat * tax * ret * licMul;'));
  assert.ok(be.includes('var licMul = 1 - (lic / 100);'));
  assert.ok(be.includes('Math.ceil((budget * 2) / net)'));
  const gb = readFileSync(new URL('../../resources/tools/game-budget-calculator.html', import.meta.url), 'utf8');
  assert.ok(gb.includes('var total = dev + markupAmt + marketing + services;'));
  assert.ok(gb.includes('var markupAmt = dev * (markupPct / 100);'));
});
