// Run with: node --test shared/calc/planners.test.mjs
// Expected dates were read off the live pages on 5 Dec 2026 with the same inputs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { simshipSchedule } from './simship.mjs';
import { physicalReleasePlan } from './console-physical.mjs';
import { launchWeekPlan } from './launch-week.mjs';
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

test('console physical: EU/UK, NA, JP match the page', () => {
  const r = physicalReleasePlan({ releaseDate: '2027-10-14', territories: ['eu-uk', 'na', 'jp'] }, T);
  // Mar 26 is 49 calendar days before 14 May. Before PR 16 the page showed Mar 25 in
  // time zones with a 28 Mar 2027 clock change.
  assert.deepEqual(rows(r), [
    'Mar 26, 2027 | CERO submission (JP)',
    'Apr 9, 2027 | ESRB submission (NA)',
    'Apr 23, 2027 | PEGI submission (EU)',
    'Apr 30, 2027 | USK submission (DE)',
    'May 14, 2027 to Jul 9, 2027 | Platform certification window',
    'Jul 9, 2027 | Physical gold master ready',
    'Sep 16, 2027 | Manufacturing',
    'Oct 14, 2027 | Release date',
  ]);
  assert.deepEqual(r.warnings.passedDeadlines, []);
  const near = physicalReleasePlan({ releaseDate: '2027-04-20', territories: ['eu-uk', 'na', 'jp'] }, T);
  assert.deepEqual(near.warnings.passedDeadlines.map((p) => p.label + ' ' + p.date), [
    'CERO submission (JP) 2026-10-27', 'ESRB submission (NA) 2026-11-10', 'PEGI submission (EU) 2026-11-24', 'USK submission (DE) 2026-12-01',
  ]);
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

test('launch outlook: no bursts matches the page (4,969 followers needed, 7,114 base)', () => {
  const r = launchOutlook({ followers: 5000, launchDate: '2027-05-01', pageOpenDate: '2026-06-01', followersLast30: 600, wishlistTarget: 80000 }, T);
  assert.equal(r.scenarios.base.followers, 7114);
  assert.equal(r.gap.followersNeededBase, 4969);
  assert.equal(r.scenarios.base.multiplier, 16.1);
  assert.equal(r.inputs.daysToLaunch, 147);
});

test('launch outlook: a future burst adds followers, a past launch is refused', () => {
  const base = launchOutlook({ followers: 5000, launchDate: '2027-05-01', followersLast30: 600 }, T);
  const withBurst = launchOutlook({ followers: 5000, launchDate: '2027-05-01', followersLast30: 600, bursts: [{ date: '2027-02-23', followers: 4000, type: 'next-fest' }] }, T);
  assert.equal(withBurst.scenarios.base.followers - base.scenarios.base.followers, 4000);
  assert.equal(launchOutlook({ followers: 5000, launchDate: '2026-11-01' }, T).valid, false);
});

test('sales forecast: tier, price factor and both Year One methods', () => {
  const r = salesForecast({ wishlists: 30000, price: 19.99 });
  assert.equal(r.preLaunch.week1, 3000); // 30,000 x 0.15 x (0.10 / 0.15)
  assert.equal(r.preLaunch.month1.base, 3990);
  assert.equal(r.preLaunch.year1.methodA, 9480);
  assert.equal(r.preLaunch.year1.methodB, 21000);
  assert.equal(salesForecast({ wishlists: 5000, launchType: 'ea' }).preLaunch.week1, Math.round(5000 * 0.20 * 0.67));
});

test('pages still use the constants these modules mirror', () => {
  const s = page('simship-calculator.html');
  assert.ok(s.includes('var STEAM_BUILD_REVIEW = 12;'));
  assert.ok(s.includes("var LOC_LEAD = { 'efigs': 14, '7-8': 21, '10+': 35 };"));
  assert.ok(s.includes("ps:     { name: 'PlayStation',     store: 28, cert: { check: 5,  fix: 5, last: 3 } },"));
  assert.ok(s.includes('if (isSummer(d)) return 0.67;'));
  assert.ok(s.includes('var SWITCH_RELEASE_OK = 5;'));
  assert.ok(s.includes('Math.max(halfBuf, SWITCH_STORE_REVIEW + SWITCH_RELEASE_OK)'));
  const c = page('console-physical-release-planner.html');
  assert.ok(c.includes('var goldDate = subWorkdays(release, 35);'));
  assert.ok(c.includes('var CERT_BUFFER_WD = 40;'));
  assert.ok(c.includes('var past = rows.filter(function(r) { return r.date < midnightToday; });'));
  assert.ok(c.includes("ratings.push({ region: 'JP', lead: 49,"));
  const l = page('launch-week-planner-helper.html');
  assert.ok(l.includes('var STEAM_BUILD_REVIEW_DAYS = 12;'));
  assert.ok(l.includes('addBusinessDays(addDays(rel, -14), -7)'));
  assert.ok(l.includes("add('Finish the launch trailer', trailerDue, ['Developer'], 0);"));
  for (const p of ['steam-launch-outlook-calculator.html', 'steam-sales-forecast-calculator.html']) {
    assert.ok(page(p).includes('<script src="/assets/js/steam-models.js"></script>'), p);
  }
});
