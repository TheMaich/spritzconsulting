// Run with: node --test shared/calc/planners.test.mjs
// Expected dates were read off the live pages on 5 Dec 2026 with the same inputs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { simshipSchedule } from './simship.mjs';
import { launchWeekPlan } from './launch-week.mjs';
import SM from '../../assets/js/steam-models.js';
import { launchOutlook, salesForecast } from './steam.mjs';
import { parseISODate } from './dates.mjs';

const T = new Date(Date.UTC(2026, 11, 5));
const page = (name) => readFileSync(new URL('../../resources/tools/' + name, import.meta.url), 'utf8');
const rows = (r, key = 'label') => r.milestones.map((m) => m.dateText + ' | ' + m[key]);

test('dates: rejects impossible dates', () => {
  assert.equal(parseISODate('2027-02-30'), null);
  assert.equal(parseISODate('27-02-03'), null);
  assert.ok(parseISODate('2028-02-29'));
});

test('simship: four platforms, external QA, 7-8 languages match the page', () => {
  const r = simshipSchedule({ releaseDate: '2027-10-14', platforms: ['pc', 'switch', 'ps', 'xbox'], externalQA: true, locTier: '7-8' }, T);
  assert.deepEqual(r.milestones.map((m) => m.dateText.split(' to ')[0] + ' | ' + m.label + ' | ' + m.platform), [
    'Jun 17, 2027 | Localization delivery | All platforms',
    'Jul 1, 2027 | External QA start | All platforms',
    'Jul 8, 2027 | Content lock / feature complete | All platforms',
    'Jul 9, 2027 | Final internal QA | All platforms',
    'Jul 22, 2027 | Submission 1 | Nintendo Switch',
    'Jul 22, 2027 | External QA end | All platforms',
    'Jul 26, 2027 | Submission 1 | Xbox',
    'Jul 27, 2027 | Submission 1 | PlayStation',
    'Aug 18, 2027 | Submission 2 | PlayStation',
    'Aug 19, 2027 | Submission 2 | Xbox',
    'Aug 24, 2027 | Submission 2 | Nintendo Switch',
    'Sep 2, 2027 | Submission 3 (final) | PlayStation',
    'Sep 7, 2027 | Submission 3 (final) | Xbox',
    'Sep 11, 2027 | Store page submission | PlayStation',
    'Sep 16, 2027 | Submission 3 (final) | Nintendo Switch',
    'Sep 16, 2027 | Store page submission | Xbox',
    'Sep 21, 2027 | Store page submission | Nintendo Switch',
    'Sep 27, 2027 | Store page submission | PC / Steam',
    'Sep 28, 2027 | Build submission | PC / Steam',
    'Oct 5, 2027 | eShop approval deadline | Nintendo Switch',
    'Oct 12, 2027 | Full content approval deadline | All platforms',
    'Oct 14, 2027 | Release date | All platforms',
  ]);
  assert.deepEqual(r.warnings, { endOfYearFreeze: false, summerSlowdown: true, switchStoreTight: false, switchNotThursday: null });
  const tue = simshipSchedule({ releaseDate: '2027-04-20', platforms: ['switch'] }, T);
  assert.deepEqual(tue.warnings.switchNotThursday, { nearestThursdays: ['2027-04-15', '2027-04-22'] });
  assert.equal(simshipSchedule({ releaseDate: '2027-04-20', platforms: ['pc'] }, T).warnings.switchNotThursday, null);
});

test('simship: refuses past dates and an empty platform list', () => {
  assert.equal(simshipSchedule({ releaseDate: '2026-01-01', platforms: ['pc'] }, T).valid, false);
  assert.equal(simshipSchedule({ releaseDate: '2027-10-14', platforms: [] }, T).valid, false);
});

test('launch week: Steam + Switch, publisher, embargo, trailer not ready match the page', () => {
  const r = launchWeekPlan({ releaseDate: '2027-03-10', platforms: ['steam', 'switch'], publisher: true, embargoDate: '2027-03-08', trailerReady: false });
  assert.deepEqual(r.actions.map((a) => a.dateText.replace(' (morning)', '') + ' | ' + a.action + ' | ' + a.owner), [
    'Feb 15, 2027 | Latest date to submit the Steam store page for review | Publisher',
    'Feb 22, 2027 | Latest date to submit the Steam build for review | Developer / Publisher',
    'Feb 24, 2027 | Finish the launch trailer | Developer',
    'Feb 24, 2027 | Store page updated: copy, screenshots, and launch trailer | Publisher',
    'Feb 24, 2027 | Pricing and launch discount set | Developer / Publisher',
    'Mar 3, 2027 | Send the first wave of press review keys | Publisher',
    'Mar 3, 2027 | Start the social content calendar | Developer / Publisher',
    'Mar 5, 2027 | Send the second wave of keys to creators | Publisher',
    'Mar 7, 2027 | Turn on the Steam broadcast and widget | Publisher',
    'Mar 7, 2027 | Check the console store pages are live | Publisher',
    'Mar 8, 2027 | Review embargo lifts | Developer',
    'Mar 8, 2027 | Upload and verify the launch build | Developer / Publisher',
    'Mar 8, 2027 | Press release sent | Publisher',
    'Mar 9, 2027 | Schedule the day-zero social posts | Developer / Publisher',
    'Mar 10, 2027 | Go-live check: store pages and pricing | Developer / Publisher',
    'Mar 10, 2027 | Launch day social push | Developer / Publisher',
    'Mar 10, 2027 | Launch announcement posted (Steam news, Discord) | Developer / Publisher',
    'Mar 13, 2027 | Day-one patch window closes | Developer / Publisher',
    'Mar 17, 2027 | Round up the post-launch reviews | Publisher',
  ]);
});

test('launch week: embargo on or after release is refused, earlier month is clamped', () => {
  assert.equal(launchWeekPlan({ releaseDate: '2027-03-10', embargoDate: '2027-03-10' }).valid, false);
  const r = launchWeekPlan({ releaseDate: '2027-03-10', embargoDate: '2027-02-20' });
  assert.equal(r.inputs.embargoDate, '2027-03-01');
  assert.equal(r.warnings.embargoMovedToLaunchMonth, true);
});

test('launch outlook: straight line at the average pace, 187 days old page', () => {
  const r = launchOutlook({ followers: 5000, launchDate: '2027-05-01', pageOpenDate: '2026-06-01', followersLast30: 600, wishlistTarget: 80000 }, T);
  assert.equal(r.scenarios.base.followers, Math.round(5000 + 5000 / r.inputs.daysSinceOpen * 147));
  assert.equal(r.gap.followersNeededBase, Math.ceil(80000 / 12));
  assert.equal(r.scenarios.base.multiplier, 12);
  assert.equal(r.inputs.daysToLaunch, 147);
});

test('launch outlook: a future burst adds followers, a past launch is refused', () => {
  const base = launchOutlook({ followers: 5000, launchDate: '2027-05-01', followersLast30: 600 }, T);
  const withBurst = launchOutlook({ followers: 5000, launchDate: '2027-05-01', followersLast30: 600, bursts: [{ date: '2027-02-23', followers: 4000, type: 'next-fest' }] }, T);
  assert.equal(withBurst.scenarios.base.followers - base.scenarios.base.followers, 4000);
  assert.equal(launchOutlook({ followers: 5000, launchDate: '2026-11-01' }, T).valid, false);
});

// The same cases through scripts/scenarios.py of the Steam deck skills give these numbers.
test('launch outlook matches the deck method', () => {
  const wl = (current, measuredWishlists, daysSinceOpen, last30, daysToLaunch) => {
    const s = SM.projectLaunch({ current, measuredWishlists, daysSinceOpen, last30, daysToLaunch }).scenarios;
    return [s.low, s.base, s.high].map((x) => Math.round(x.wishlists));
  };
  assert.deepEqual(wl(4000, 0, 500, 300, 180), [60960, 65280, 80400]);
  assert.deepEqual(wl(4000, 0, 500, 120, 180), [54480, 65280, 80400]);
  assert.deepEqual(wl(5000, 40000, 500, 300, 180), [50800, 54400, 67000]);
  assert.deepEqual(wl(300, 0, 300, 15, 180), [4410, 5760, 6300]); // under 5,000 wishlists today
});

test('sales never fall when wishlists grow', () => {
  for (const price of [0, 12, 19.99]) for (const launchType of ['full', 'ea']) {
    let last = 0;
    for (let wishlists = 1; wishlists < 40000; wishlists++) {
      const w = SM.forecastSales({ wishlists, price, launchType }).week1;
      assert.ok(w >= last - 1e-9, `${wishlists} at $${price}`);
      last = w;
    }
  }
  assert.equal(Math.round(SM.forecastSales({ wishlists: 10000, price: 0 }).week1), 2000);
});

test('sales forecast: tier, price factor and both Year One methods', () => {
  const r = salesForecast({ wishlists: 30000, price: 19.99 });
  assert.equal(r.preLaunch.week1, 3000); // 30,000 x 0.15 x (0.10 / 0.15)
  assert.equal(r.preLaunch.month1.base, 3990);
  assert.equal(r.preLaunch.year1.methodA, 9480);
  assert.equal(r.preLaunch.year1.methodB, 21000);
  assert.equal(salesForecast({ wishlists: 5000, launchType: 'ea' }).preLaunch.week1, Math.round(5000 * 0.20 * 0.67));
});

test('every calculator page takes its numbers from the shared code', () => {
  for (const [name, module] of [
    ['publishing-break-even-calculator', 'break-even'], ['game-budget-calculator', 'game-budget'],
    ['steam-wishlist-target-calculator', 'wishlist-target'], ['simship-calculator', 'simship'],
    ['launch-week-planner-helper', 'launch-week'],
  ]) assert.ok(page(name + '.html').includes(`from '/shared/calc/${module}.mjs?v=`), name);
  for (const p of ['steam-launch-outlook-calculator.html', 'steam-sales-forecast-calculator.html', 'steam-wishlist-target-calculator.html']) {
    assert.ok(page(p).includes('<script src="/assets/js/steam-models.js?v='), p);
  }
});
