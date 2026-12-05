// Console physical release planner: pure logic, no DOM.
// Mirrors render() in resources/tools/console-physical-release-planner.html: age rating
// submissions, the platform certification window, gold master and manufacturing for a
// boxed console release. Lead times and approval costs are the page's indicative starting
// estimates, to confirm with each rating body.

import { parseISODate, todayUTC, addDays, iso, fmt, isHolidayFreeze } from './dates.mjs';

export const GOLD_MASTER_WD = 35;      // working days from gold master to release
export const MANUFACTURING_WD = 20;    // manufacturing starts this many working days before release
export const CERT_BUFFER_WD = 40;      // cert chain (Simship Switch model, 37 wd) plus a small cushion

export const RATINGS = Object.freeze([
  { territory: 'jp', region: 'JP', lead: 49, label: 'CERO submission (JP)', cost: 'from ~1,350 USD', materials: 'Full playable build, content questionnaire, documentation often in Japanese, a local contact or publisher, a build per platform.' },
  { territory: 'na', region: 'NA', lead: 35, label: 'ESRB submission (NA)', cost: 'from ~3,000 USD', materials: 'Detailed long-form questionnaire, gameplay video showing the most extreme content including cutscenes and locked-out content.' },
  { territory: 'eu-uk', region: 'EU', lead: 21, label: 'PEGI submission (EU)', cost: 'from ~260 EUR', materials: 'Content questionnaire, gameplay video reel, details per platform.' },
  { territory: 'eu-uk', region: 'DE', lead: 14, label: 'USK submission (DE)', cost: 'from ~1,200 EUR', materials: 'Full game, signed submission form, manual, cover, fact sheet, achievement or trophy list, walkthrough. For multiplayer, a description and access.' },
  { territory: 'au', region: 'AU', lead: 21, label: 'ACB submission (AU)', cost: 'from ~470 AUD', materials: 'Classification questionnaire, playable build, content description.' },
  { territory: 'kr', region: 'KR', lead: 27, label: 'GRAC submission (KR)', cost: 'from ~360,000 KRW', materials: 'Game specifications, content summary, representative gameplay video, game files, certificate of the business entity, a local publisher or distributor (required, a foreign company cannot apply directly).' },
  { territory: 'br', region: 'BR', lead: 10, label: 'DJCTQ submission (BR)', cost: 'no fee (direct DJCTQ)', materials: 'Portuguese-language documentation and a preview of the game. An existing ESRB or PEGI certificate can speed this up through an equivalence process.' },
]);
export const TERRITORIES = Object.freeze(['eu-uk', 'na', 'jp', 'au', 'kr', 'br']);

// This page treats 15 Jul to 31 Aug as a freeze for cert days (the Simship page uses a
// shorter, weighted slowdown). Kept as the page has it.
function isSummer(d) {
  const m = d.getUTCMonth(), day = d.getUTCDate();
  return (m === 6 && day >= 15) || m === 7;
}
function isCertWorkday(d) {
  const g = d.getUTCDay();
  return g !== 0 && g !== 6 && !isHolidayFreeze(d) && !isSummer(d);
}
function subWorkdays(base, n) {
  let d = new Date(base.getTime()), left = n;
  while (left > 0) { d = addDays(d, -1); if (isCertWorkday(d)) left--; }
  return d;
}

/**
 * @param {object} i
 * @param {string} i.releaseDate     'YYYY-MM-DD'.
 * @param {string[]} [i.territories] Any of 'eu-uk', 'na', 'jp', 'au', 'kr', 'br'.
 * @param {Date} [today]             For tests. Defaults to the current UTC day.
 */
export function physicalReleasePlan(i, today = todayUTC()) {
  const release = parseISODate(i.releaseDate);
  if (!release) return { valid: false, reason: 'releaseDate must be a real date in YYYY-MM-DD form.' };
  if (release < today) return { valid: false, reason: 'releaseDate is in the past.' };
  const territories = TERRITORIES.filter((t) => (i.territories || []).includes(t));

  const goldDate = subWorkdays(release, GOLD_MASTER_WD);
  const certStart = subWorkdays(goldDate, CERT_BUFFER_WD);
  const rows = [{ date: release, label: 'Release date', region: 'ALL', type: 'Release' }];
  RATINGS.filter((r) => territories.includes(r.territory)).forEach((r) => {
    rows.push({ date: addDays(certStart, -r.lead), label: r.label, region: r.region, type: 'Rating', materials: r.materials, cost: r.cost });
  });
  rows.push({ date: goldDate, label: 'Physical gold master ready', region: 'ALL', type: 'Physical', note: 'First certified build that goes to disc. Manufacturing runs from here.' });
  rows.push({ date: subWorkdays(release, MANUFACTURING_WD), label: 'Manufacturing', region: 'ALL', type: 'Physical', note: 'Disc or cartridge production begins. Roughly the final 15 to 20 days before release.' });
  rows.push({ date: certStart, endDate: goldDate, label: 'Platform certification window', region: 'ALL', type: 'Certification', note: 'Platform certification, up to three lot-check rounds plus padding. This assumes the longest case, a Nintendo Switch style chain.' });
  rows.sort((a, b) => a.date - b.date);
  // Milestones whose latest date is already behind us.
  const passed = rows.filter((r) => r.date < today).map((r) => ({ label: r.label, date: iso(r.date) }));

  return {
    valid: true,
    inputs: { releaseDate: iso(release), territories },
    milestones: rows.map((r) => ({
      date: iso(r.date), dateText: fmt(r.date) + (r.endDate ? ' to ' + fmt(r.endDate) : ''),
      ...(r.endDate ? { endDate: iso(r.endDate) } : {}),
      label: r.label, region: r.region, type: r.type,
      ...(r.note ? { note: r.note } : {}),
      ...(r.materials ? { materials: r.materials, approvalCost: r.cost } : {}),
      ...(r.date < today ? { passed: true } : {}),
    })),
    warnings: { passedDeadlines: passed },
    note: 'Each rating row is the latest date to submit so approval lands by the gold master. Dates and approval costs are indicative starting estimates; confirm current figures and required materials with each rating body.',
  };
}
