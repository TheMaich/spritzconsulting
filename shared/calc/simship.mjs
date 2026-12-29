// Simship calculator: pure logic, no DOM.
// Used by resources/tools/simship-calculator.html and by the AI connector.
// After a change here, raise the ?v= on that page's import: browsers and Cloudflare keep the old file for hours.
// A work-back schedule for a
// simultaneous release on several platforms. Durations are the page's planning values
// (Valve said on 3 Nov 2026 that Steam build reviews were taking up to 12 working days);
// the console cert windows are the page's indicative estimates.

import { parseISODate, todayUTC, addDays, iso, fmt, isHolidayFreeze } from './dates.mjs';

export const SAFETY_PCT = 0.20;
export const SWITCH_STORE_REVIEW = 10;
// Business days Nintendo takes from eShop approval to the OK to release (Michele, 5 Dec 2026).
export const SWITCH_RELEASE_OK = 5;
export const STEAM_BUILD_REVIEW = 12;
export const LAUNCH_BUFFER = 2;
export const LOC_LEAD = Object.freeze({ efigs: 14, '7-8': 21, '10+': 35 });
export const PLATFORMS = Object.freeze({
  pc: { name: 'PC / Steam', store: 14, build: 12 },
  switch: { name: 'Nintendo Switch', store: 35, cert: { check: 10, fix: 5, last: 3 } },
  ps: { name: 'PlayStation', store: 28, cert: { check: 5, fix: 5, last: 3 } },
  xbox: { name: 'Xbox', store: 24, cert: { check: 6, fix: 5, last: 3 } },
});

// European summer slowdown, 15 Jul to 15 Aug: a weekday there counts 0.67 of a cert day.
export function isSummer(d) {
  const m = d.getUTCMonth(), day = d.getUTCDate();
  return (m === 6 && day >= 15) || (m === 7 && day <= 15);
}
function certWeight(d) {
  const g = d.getUTCDay();
  if (g === 0 || g === 6) return 0;
  if (isHolidayFreeze(d)) return 0;
  if (isSummer(d)) return 0.67;
  return 1;
}
function subWorkdays(base, n) {
  let d = new Date(base.getTime()), left = n;
  while (left > 1e-9) { d = addDays(d, -1); const w = certWeight(d); if (w > 0) left -= w; }
  return d;
}
function addWorkdays(base, n) {
  let d = new Date(base.getTime()), left = n;
  while (left > 1e-9) { d = addDays(d, 1); const w = certWeight(d); if (w > 0) left -= w; }
  return d;
}

// The plan with Date objects (UTC midnight) and the bars of the page's two timelines.
// simshipSchedule() below turns it into plain text for the connector.
/**
 * @param {object} i
 * @param {string} i.releaseDate   'YYYY-MM-DD', shared go-live day for every platform.
 * @param {string[]} i.platforms   Any of 'pc', 'switch', 'ps', 'xbox'.
 * @param {boolean} [i.externalQA] Adds an external QA window (default false).
 * @param {string} [i.locTier]     'efigs' (5 languages, default), '7-8' or '10+'.
 * @param {Date} [today]           For tests. Defaults to the current UTC day.
 */
export function simshipPlan(i, today = todayUTC()) {
  const release = parseISODate(i.releaseDate);
  if (!release) return { valid: false, reason: 'releaseDate must be a real date in YYYY-MM-DD form.' };
  if (release < today) return { valid: false, reason: 'releaseDate is in the past.' };
  const selected = ['pc', 'switch', 'ps', 'xbox'].filter((k) => (i.platforms || []).includes(k));
  if (!selected.length) return { valid: false, reason: 'Pick at least one platform: pc, switch, ps or xbox.' };
  const qaOn = i.externalQA === true;
  const locTier = LOC_LEAD[i.locTier] ? i.locTier : 'efigs';

  const allDates = [];
  const recap = [];
  const buildRows = [];
  const storeRows = [];
  let switchStoreTight = false;
  const approvalGate = subWorkdays(release, LAUNCH_BUFFER);
  const switchStoreDue = subWorkdays(approvalGate, SWITCH_RELEASE_OK);

  const pipelineDays = (c) => (c.check + c.fix) * 2 + c.last;
  function latestSub1(c, key) {
    const pipeline = pipelineDays(c);
    const halfBuf = Math.max(1, Math.round(pipeline * SAFETY_PCT / 2));
    const lead = key === 'switch' ? Math.max(halfBuf, SWITCH_STORE_REVIEW + SWITCH_RELEASE_OK) : halfBuf;
    const goLive = subWorkdays(approvalGate, lead);
    const cushion = Math.max(1, Math.round(halfBuf / 2));
    const s3 = subWorkdays(goLive, c.last);
    const s2 = subWorkdays(s3, c.check + c.fix + cushion);
    const s1 = subWorkdays(s2, c.check + c.fix + cushion);
    return { s1, cushion };
  }

  const consoleKeys = selected.filter((k) => PLATFORMS[k].cert);
  const pcKeys = selected.filter((k) => !PLATFORMS[k].cert);
  const approvals = [];
  const approvalByKey = {};
  const consolesByLen = consoleKeys.slice().sort((a, b) => pipelineDays(PLATFORMS[b].cert) - pipelineDays(PLATFORMS[a].cert));
  let anchorStart = null;
  consolesByLen.forEach((k) => {
    const s = latestSub1(PLATFORMS[k].cert, k).s1;
    if (anchorStart === null || s < anchorStart) anchorStart = s;
  });

  consolesByLen.forEach((key, idx) => {
    const def = PLATFORMS[key], c = def.cert;
    const info = latestSub1(c, key);
    const clusterStart = addWorkdays(anchorStart, idx);
    const sub1 = clusterStart < info.s1 ? clusterStart : info.s1;
    const cushion = info.cushion;
    const c1End = addWorkdays(sub1, c.check);
    const sub2 = addWorkdays(c1End, c.fix + cushion);
    const c2End = addWorkdays(sub2, c.check);
    const sub3 = addWorkdays(c2End, c.fix + cushion);
    const approval = addWorkdays(sub3, c.last);
    approvals.push(approval);
    approvalByKey[key] = approval;
    allDates.push(sub1, sub2, sub3, c1End, c2End, approval);
    buildRows.push({ plat: def.name, segments: [
      { start: sub1, end: c1End, cls: 'is-check', name: 'Cert 1 check', label: 'Submission 1' },
      { start: c1End, end: sub2, cls: 'is-fix', name: 'Fix' },
      { start: sub2, end: c2End, cls: 'is-check', name: 'Cert 2 check', label: 'Submission 2' },
      { start: c2End, end: sub3, cls: 'is-fix', name: 'Fix' },
      { start: sub3, end: approval, cls: 'is-check', name: 'Final check', label: 'Submission 3' },
    ], markers: [sub1, sub2, sub3] });
    [
      { n: 1, date: sub1, note: c.check + ' working days cert check, then fix bugs' },
      { n: 2, date: sub2, note: c.check + ' working days cert check, then fix bugs' },
      { n: 3, date: sub3, note: c.last + ' working days final check then go-live' },
    ].forEach((r) => recap.push({ date: r.date, label: 'Submission ' + r.n + (r.n === 3 ? ' (final)' : ''), platform: def.name, note: r.note, type: 'Build' }));
  });

  pcKeys.forEach((key) => {
    const def = PLATFORMS[key];
    const buildDate = subWorkdays(release, STEAM_BUILD_REVIEW);
    approvals.push(buildDate);
    allDates.push(buildDate);
    recap.push({ date: buildDate, label: 'Build submission', platform: def.name, note: 'No lot check, Valve build review up to ' + STEAM_BUILD_REVIEW + ' working days', type: 'Build' });
    buildRows.push({ plat: def.name, segments: [{ start: buildDate, end: release, cls: 'is-check', name: 'Build submission', label: 'Build' }], markers: [buildDate] });
  });

  selected.forEach((key) => {
    const def = PLATFORMS[key];
    const storeBuf = Math.max(1, Math.round(def.store * SAFETY_PCT / 2));
    let storeDate = addDays(approvalGate, -(def.store + storeBuf));
    if (key === 'switch') {
      const swApproval = approvalByKey.switch;
      if (swApproval && storeDate < swApproval) storeDate = swApproval;
      const latestStore = subWorkdays(switchStoreDue, SWITCH_STORE_REVIEW);
      if (storeDate > latestStore) switchStoreTight = true;
      allDates.push(storeDate, switchStoreDue);
      recap.push({ date: storeDate, label: 'Store page submission', platform: def.name, note: 'Store review track', type: 'Store' });
      recap.push({ date: switchStoreDue, label: 'eShop approval deadline', platform: def.name, note: 'Store page approved. Nintendo gives the OK to release ' + SWITCH_RELEASE_OK + ' business days later', type: 'Store' });
      storeRows.push({ plat: def.name, segments: [
        { start: storeDate, end: switchStoreDue, cls: 'is-store', name: 'Store review window' },
        { start: switchStoreDue, end: approvalGate, cls: 'is-fix', name: 'Nintendo OK to release' },
      ], markers: [storeDate] });
      return;
    }
    allDates.push(storeDate);
    recap.push({ date: storeDate, label: 'Store page submission', platform: def.name, note: 'Store review track', type: 'Store' });
    storeRows.push({ plat: def.name, segments: [{ start: storeDate, end: approvalGate, cls: 'is-store', name: 'Store review window' }], markers: [storeDate] });
  });

  if (anchorStart === null) anchorStart = approvals.reduce((a, b) => (a < b ? a : b), release);
  let contentLock = addDays(anchorStart, -14);
  if (consoleKeys.length === 0) contentLock = addDays(contentLock, -7);
  const qaStart = addDays(anchorStart, -21);
  recap.push({ date: contentLock, label: 'Content lock / feature complete', platform: 'All platforms', note: 'Effective content lock', type: 'Content lock' });
  const locDelivery = addDays(contentLock, -(LOC_LEAD[locTier] || 14));
  recap.push({ date: locDelivery, label: 'Localization delivery', platform: 'All platforms', note: 'Final loc integrated and LQA passed', type: 'Localization' });
  const iqaStart = addWorkdays(contentLock, 1);
  const iqaEnd = subWorkdays(anchorStart, 1);
  recap.push({ date: iqaStart, endDate: iqaEnd, label: 'Final internal QA', platform: 'All platforms', note: 'Internal QA window before submission', type: 'QA pass' });
  if (qaOn) {
    recap.push({ date: qaStart, label: 'External QA start', platform: 'All platforms', note: 'QA window', type: 'QA' });
    recap.push({ date: anchorStart, label: 'External QA end', platform: 'All platforms', note: 'QA window', type: 'QA' });
  }
  allDates.push(approvalGate);
  recap.push({ date: approvalGate, label: 'Full content approval deadline', platform: 'All platforms', note: 'Everything approved and ready for launch', type: 'Approved' });
  recap.push({ date: release, label: 'Release date', platform: 'All platforms', note: 'Release, all platforms', type: 'Release' });
  recap.forEach((r) => allDates.push(r.date));
  recap.sort((a, b) => a.date - b.date);

  const holidayHit = isHolidayFreeze(release) || allDates.some(isHolidayFreeze);
  const summerHit = isSummer(release) || allDates.some(isSummer);
  // Nintendo only approves releases on Thursdays.
  let switchNotThursday = null;
  if (selected.includes('switch') && release.getUTCDay() !== 4) {
    const back = (release.getUTCDay() - 4 + 7) % 7;
    const prev = addDays(release, -back);
    switchNotThursday = [prev, addDays(prev, 7)];
  }
  return {
    valid: true, release, selected, qaOn, locTier, recap, buildRows, storeRows,
    contentLock, locDelivery, iqaStart, iqaEnd, qaStart, anchorStart,
    holidayHit, summerHit, switchStoreTight, switchNotThursday,
  };
}

/** Same input as simshipPlan(). Dates come back as text. */
export function simshipSchedule(i, today = todayUTC()) {
  const p = simshipPlan(i, today);
  if (!p.valid) return p;
  return {
    valid: true,
    inputs: { releaseDate: iso(p.release), platforms: p.selected, externalQA: p.qaOn, locTier: p.locTier },
    milestones: p.recap.map((r) => ({
      date: iso(r.date), dateText: fmt(r.date) + (r.endDate ? ' to ' + fmt(r.endDate) : ''),
      ...(r.endDate ? { endDate: iso(r.endDate) } : {}),
      label: r.label, platform: r.platform, type: r.type, note: r.note,
    })),
    warnings: {
      endOfYearFreeze: p.holidayHit,
      summerSlowdown: p.summerHit,
      switchStoreTight: p.switchStoreTight,
      switchNotThursday: p.switchNotThursday && { nearestThursdays: p.switchNotThursday.map(iso) },
    },
  };
}
