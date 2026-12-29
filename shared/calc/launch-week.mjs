// Launch week planner: pure logic, no DOM.
// Used by resources/tools/launch-week-planner-helper.html and by the AI connector.
// After a change here, raise the ?v= on that page's import: browsers and Cloudflare keep the old file for hours.
// The actions around
// release day, with dates and owners. Steam lead times come from Valve's documentation
// (store page and build reviews take 3 to 5 business days, submit at least 7 ahead) and
// Valve's 3 Nov 2026 note that build reviews were taking up to 12 business days.

import { parseISODate, addDays, iso, fmt, isWeekend, isHolidayFreeze } from './dates.mjs';

export const STEAM_BUILD_REVIEW_DAYS = 12;
export const PRESS_KEYS_LEAD_DAYS = 7;

function addBusinessDays(d, n) {
  let x = new Date(d.getTime());
  const step = n < 0 ? -1 : 1;
  let left = Math.abs(n);
  while (left > 0) { x = addDays(x, step); if (!isWeekend(x)) left--; }
  return x;
}

function resolveOwner(roles, hasPub, hasPR) {
  let out = [];
  roles.forEach((r) => {
    if (r === 'Developer') out.push('Developer');
    else if (r === 'Publisher' && hasPub) out.push('Publisher');
    else if (r === 'PRAgency' && hasPR) out.push('PR Agency');
  });
  if (!out.length) out = ['Developer'];
  return [...new Set(out)].join(' / ');
}

/**
 * @param {object} i
 * @param {string} i.releaseDate     'YYYY-MM-DD'.
 * @param {string[]} [i.platforms]   Any of 'steam', 'switch', 'playstation', 'xbox'.
 * @param {boolean} [i.publisher]    A publisher manages PR (default false).
 * @param {boolean} [i.prAgency]     An external PR agency is involved (default false).
 * @param {string} [i.embargoDate]   Review embargo lift, 'YYYY-MM-DD'. Leave out for no embargo.
 * @param {boolean} [i.trailerReady] Launch trailer already finished (default true).
 */
export function launchWeekPlan(i) {
  const rel = parseISODate(i.releaseDate);
  if (!rel) return { valid: false, reason: 'releaseDate must be a real date in YYYY-MM-DD form.' };
  const hasPub = i.publisher === true;
  const hasPR = i.prAgency === true;
  const trailerReady = i.trailerReady !== false;
  const platforms = i.platforms || [];
  let emb = null, embargoClamped = false;
  if (i.embargoDate !== undefined && i.embargoDate !== null && i.embargoDate !== '') {
    emb = parseISODate(i.embargoDate);
    if (!emb) return { valid: false, reason: 'embargoDate must be a real date in YYYY-MM-DD form.' };
    if (emb.getTime() >= rel.getTime()) return { valid: false, reason: 'The embargo lift date has to fall before the release date.' };
    // The page keeps the embargo inside the launch month.
    const monthStart = new Date(Date.UTC(rel.getUTCFullYear(), rel.getUTCMonth(), 1));
    if (emb < monthStart) { emb = monthStart; embargoClamped = true; }
  }
  const embargoOn = !!emb;
  const steam = platforms.includes('steam');
  const anyConsole = ['switch', 'playstation', 'xbox'].some((p) => platforms.includes(p));

  const actions = [];
  const add = (label, date, roles, order, opts = {}) => actions.push({ label, date, roles, order, launch: !!opts.launch, dateNote: opts.dateNote });

  add('Send the first wave of press review keys', addDays(rel, -PRESS_KEYS_LEAD_DAYS), ['PRAgency', 'Publisher'], 1);
  add('Store page updated: copy, screenshots, and launch trailer', addDays(rel, -14), hasPub ? ['Publisher'] : ['Developer'], 2);
  if (embargoOn) add('Review embargo lifts', emb, ['PRAgency'], 4);
  if (!trailerReady) {
    // Due before the first thing that needs it: the store page update or the embargo lift.
    let trailerDue = addDays(rel, -14);
    if (embargoOn && emb < trailerDue) trailerDue = emb;
    add('Finish the launch trailer', trailerDue, ['Developer'], 0);
  }
  add('Start the social content calendar', addDays(rel, -7), ['Developer', 'Publisher'], 6);
  add('Send the second wave of keys to creators', addDays(rel, -5), ['PRAgency', 'Publisher'], 7);
  if (steam) add('Turn on the Steam broadcast and widget', addDays(rel, -3), hasPub ? ['Publisher'] : ['Developer'], 8);
  if (steam) add('Latest date to submit the Steam store page for review', addBusinessDays(addDays(rel, -14), -7), hasPub ? ['Publisher'] : ['Developer'], 19);
  if (steam) add('Latest date to submit the Steam build for review', addBusinessDays(rel, -STEAM_BUILD_REVIEW_DAYS), hasPub ? ['Developer', 'Publisher'] : ['Developer'], 20);
  if (anyConsole) add('Check the console store pages are live', addDays(rel, -3), hasPub ? ['Publisher'] : ['Developer'], 9);
  add('Upload and verify the launch build', addDays(rel, -2), hasPub ? ['Developer', 'Publisher'] : ['Developer'], 10);
  add('Schedule the day-zero social posts', addDays(rel, -1), ['Developer', 'Publisher'], 11);
  add('Go-live check: store pages and pricing', rel, hasPub ? ['Developer', 'Publisher'] : ['Developer'], 12, { launch: true, dateNote: 'morning' });
  add('Launch day social push', rel, ['Developer', 'Publisher'], 13, { launch: true });
  add('Day-one patch window closes', addDays(rel, 3), hasPub ? ['Developer', 'Publisher'] : ['Developer'], 14);
  add('Round up the post-launch reviews', addDays(rel, 7), ['PRAgency', 'Publisher'], 15);
  add('Pricing and launch discount set', addDays(rel, -14), ['Developer', 'Publisher'], 16);
  add('Press release sent', embargoOn ? emb : rel, ['PRAgency', 'Publisher'], 17);
  add('Launch announcement posted (Steam news, Discord)', rel, ['Developer', 'Publisher'], 18);

  actions.sort((a, b) => (a.date - b.date) || (a.order - b.order));
  const rows = actions.map((a) => ({
    date: iso(a.date),
    dateText: fmt(a.date) + (a.dateNote ? ' (' + a.dateNote + ')' : ''),
    action: a.label,
    owner: resolveOwner(a.roles, hasPub, hasPR),
    launchDay: a.launch,
    endOfYearFreeze: isHolidayFreeze(a.date),
  }));
  return {
    valid: true,
    inputs: {
      releaseDate: iso(rel), platforms: ['steam', 'switch', 'playstation', 'xbox'].filter((p) => platforms.includes(p)),
      publisher: hasPub, prAgency: hasPR, embargoDate: emb ? iso(emb) : null, trailerReady,
    },
    actions: rows,
    warnings: {
      endOfYearFreeze: rows.some((r) => r.endOfYearFreeze),
      embargoMovedToLaunchMonth: embargoClamped,
    },
  };
}
