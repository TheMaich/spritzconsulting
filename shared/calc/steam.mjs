// Steam Launch Outlook and Steam Sales Forecast for the MCP server.
// The models are not copied: this file calls assets/js/steam-models.js, the same file the
// site pages load, so the maths cannot drift. Every constant and its source is in that file.
// What lives here is only the page glue: dates to day counts, inputs to the model, rounding.

import SM from '../../assets/js/steam-models.js';
import { parseISODate, todayUTC, daysBetween, iso } from './dates.mjs';

export const BUCKETS = Object.keys(SM.BUCKETS); // deep, casual, unsure
export const BURST_TYPES = SM.BURST_TYPES;
const r0 = (n) => Math.round(n);

// Same wording as the Launch Outlook page (WARN_TEXT and renderWarnings).
const WARN_TEXT = {
  'recent-pace-over-2x': 'The last-30-day pace is more than 2x the page\'s average pace. One festival, trailer or press hit can cause that. The base case stays on the average pace, so it is low if the new pace holds.',
  'recent-pace-under-half': 'The last-30-day pace is less than half of the page\'s average pace. The base and high cases stay on the average, so they run high if growth keeps fading. Plan on the low case.',
  'zero-last30': 'Followers gained in the last 30 days is 0, so the low case projects no organic growth; only planned bursts add followers to it.',
  'low-base': 'Under 5,000 wishlists today, the high case keeps the average follower pace instead of 1.5 times that pace.',
  'last30-exceeds-current': 'Followers gained in the last 30 days are higher than the current total. Check both figures.',
  'young-page': 'The page is under 30 days old. Its lifetime average includes the page-open burst, so it overstates a steady pace. A last-30-day figure makes the low case better.',
  'page-opened-today': 'The page opened today, so there is no pace to measure. Only planned bursts add followers until a 30-day figure is given.',
  'old-page': 'The page has been open for over a year. In GameDiscoverCo\'s Oct 2025 comparison of two hand-picked groups, under-converting launches had averaged 411 days on Steam against 214 for the top 20. That is not a general rule, and the model does not adjust for it.',
  'burst-after-launch': 'A burst dated after the launch date is ignored.',
};

/**
 * Steam Launch Outlook: projects followers and launch wishlists from the page's average follower pace,
 * planned bursts and a wishlist-per-follower multiplier.
 * @param {object} i
 * @param {number} i.followers            Steam followers today.
 * @param {string} i.launchDate           'YYYY-MM-DD'.
 * @param {string} [i.pageOpenDate]       'YYYY-MM-DD' the Steam page went live.
 * @param {number} [i.followersLast30]    Followers gained in the last 30 days.
 * @param {string} [i.gameType]           'deep', 'casual' or 'unsure' (default).
 * @param {number} [i.wishlistTarget]     Launch wishlist target for the gap readout.
 * @param {number} [i.currentWishlists]   Wishlists today from Steamworks (measured ratio).
 * @param {number} [i.multiplierOverride] Own wishlist-per-follower multiplier.
 * @param {Array}  [i.bursts]             [{ date: 'YYYY-MM-DD', followers, type }].
 * @param {Date}   [today]                For tests. Defaults to the current UTC day.
 */
export function launchOutlook(i, today = todayUTC()) {
  const launch = parseISODate(i.launchDate);
  if (!launch) return { valid: false, reason: 'launchDate must be a real date in YYYY-MM-DD form.' };
  let pageOpen = null;
  if (i.pageOpenDate) {
    pageOpen = parseISODate(i.pageOpenDate);
    if (!pageOpen) return { valid: false, reason: 'pageOpenDate must be a real date in YYYY-MM-DD form.' };
    if (pageOpen > today) return { valid: false, reason: 'pageOpenDate is in the future.' };
  }
  const daysToLaunchRaw = daysBetween(today, launch);
  if (daysToLaunchRaw < 0) return { valid: false, reason: 'launchDate is in the past. This tool projects to a future launch.' };
  const daysSinceOpen = pageOpen ? daysBetween(pageOpen, today) : 0;
  const spikes = [];
  for (const b of i.bursts || []) {
    const d = parseISODate(b && b.date);
    if (!d) return { valid: false, reason: 'Each burst needs a date in YYYY-MM-DD form.' };
    if (!(b.followers > 0)) continue;
    spikes.push({ day: daysBetween(today, d), boost: b.followers, type: BURST_TYPES.includes(b.type) ? b.type : 'custom' });
  }
  const bucket = BUCKETS.includes(i.gameType) ? i.gameType : 'unsure';
  const target = i.wishlistTarget > 0 ? i.wishlistTarget : 0;
  const last30 = typeof i.followersLast30 === 'number' ? i.followersLast30 : null;

  const res = SM.projectLaunch({
    current: i.followers, daysSinceOpen, daysToLaunch: daysToLaunchRaw, last30, spikes, bucket,
    target, multiplierOverride: i.multiplierOverride || 0, measuredWishlists: i.currentWishlists || 0,
  });
  const gap = SM.gapToTarget(res, target);
  const sc = res.scenarios;
  const p = res.profile;

  const warnings = [];
  res.warnings.forEach((w) => {
    if (w === 'burst-capped') warnings.push('A planned burst was capped at ' + r0(res.burstCap).toLocaleString('en-US') + ' followers (cap = ' + res.assumptions.burstCapPct + '% of followers today, floor ' + res.assumptions.burstCapFloor.toLocaleString('en-US') + '; both are assumptions of the tool).');
    else if (WARN_TEXT[w]) warnings.push(WARN_TEXT[w]);
  });
  if (last30 === null && daysSinceOpen > 0) warnings.push('No 30-day figure given, so the low and base cases share the same follower pace. Growth is often slower than the average after the first weeks, and followersLast30 would show it.');
  if (!pageOpen && last30 !== null) warnings.push('No page open date given, so the last-30-day pace stands in for the page\'s average pace.');
  if (!p.measured) warnings.push('Every case starts from today\'s estimate of ' + r0(res.wishlistsToday.base).toLocaleString('en-US') + ' wishlists. The true count can sit between ' + r0(res.wishlistsToday.low).toLocaleString('en-US') + ' and ' + r0(res.wishlistsToday.high).toLocaleString('en-US') + ', and the cases do not cover that spread. A real count from Steamworks fixes it.');
  if (p.notes.includes('big-tier')) warnings.push('Games that reach more than 50,000 launch wishlists had a median of 16.1 wishlists per follower in May 2026 (GameDiscoverCo). The projection stays on the ratio for this game type, so it can be low if the game reaches that size.');
  if (p.highMultWarning) warnings.push('A base multiplier above about 16x is not free upside. In GameDiscoverCo\'s May 2026 sample of 600+ games with more than 50,000 launch wishlists, the 100 highest-multiplier games converted their launch wishlists to Month 1 sales at a median 0.22x, against 0.37x for the 100 lowest. GameDiscoverCo says that is not proof of cause and effect.');

  const scen = (k) => ({ followers: r0(sc[k].followers), multiplier: sc[k].multiplier, wishlists: r0(sc[k].wishlists) });
  return {
    valid: true,
    inputs: {
      followers: res.current, launchDate: iso(launch), pageOpenDate: pageOpen ? iso(pageOpen) : null,
      followersLast30: last30, gameType: bucket, wishlistTarget: target || null,
      currentWishlists: i.currentWishlists || null, multiplierOverride: i.multiplierOverride || null,
      today: iso(today), daysToLaunch: daysToLaunchRaw, daysSinceOpen,
    },
    multiplier: { source: p.measured ? 'measured (current wishlists / followers)' : p.overridden ? 'override' : p.source, low: sc.low.multiplier, base: p.base, high: sc.high.multiplier },
    wishlistsToday: { low: r0(res.wishlistsToday.low), base: r0(res.wishlistsToday.base), high: r0(res.wishlistsToday.high) },
    pace: { source: res.paceSource, followersPerWeek: r0(res.pace * 7), lowPerWeek: r0(res.paces.low * 7), highPerWeek: r0(res.paces.high * 7) },
    growthToLaunch: { organic: r0(res.organicGrowth), bursts: r0(res.burstGrowth), burstShare: Math.round(res.burstShare * 100) / 100 },
    bursts: res.bursts.map((b) => ({ inDays: b.day, followers: r0(b.boost), requested: b.requested, capped: b.capped, type: b.type })),
    scenarios: { low: scen('low'), base: scen('base'), high: scen('high') },
    gap: gap && {
      target: gap.target, position: gap.position, gapAtBase: r0(gap.gap),
      followersNeededBase: r0(gap.requiredFollowersBase), extraFollowersBase: r0(gap.extraFollowersBase),
      extraFollowersPerWeekBase: Number.isFinite(gap.extraPerWeekBase) ? r0(gap.extraPerWeekBase) : null,
      followersNeededLow: r0(gap.requiredFollowersLow), extraFollowersLow: r0(gap.extraFollowersLow),
      uncertaintyPct: gap.uncertaintyPct,
    },
    warnings,
    validation: SM.VALIDATION.blindRows >= SM.VALIDATION.required ? null
      : 'Not yet validated against real launches: ' + SM.VALIDATION.blindRows + ' of the ' + SM.VALIDATION.required + ' blind, pre-launch cases needed for a first check are on file. The low and high cases keep today\'s wishlist count fixed; they are not a probability interval.',
  };
}

/**
 * Steam Sales Forecast: Week 1, Month 1 and Year One copies from launch wishlists, plus an
 * optional post-launch check against actual Week 1 sales.
 * @param {object} i
 * @param {number} i.wishlists              Wishlists at launch.
 * @param {number} [i.price]                Price in USD.
 * @param {string} [i.launchType]           'full' (default) or 'ea' for Early Access.
 * @param {number} [i.followers]            Steam followers, for the follower cross-check.
 * @param {string} [i.gameType]             'deep', 'casual' or 'unsure' (default), for that check.
 * @param {number} [i.actualWeek1]          Copies actually sold in Week 1 (post-launch).
 * @param {number} [i.reviews]              Steam reviews so far (post-launch cross-check).
 * @param {number} [i.postLaunchWishlists]  Wishlists at launch as Steamworks reports them after launch.
 */
export function salesForecast(i) {
  const wl = Math.max(0, i.wishlists || 0);
  const price = Math.max(0, i.price || 0);
  const launchType = i.launchType === 'ea' ? 'ea' : 'full';
  const fs = SM.forecastSales({ wishlists: wl, price, launchType });
  const S = SM.SALES;
  const conv = fs.conv;
  const out = {
    inputs: { wishlists: wl, price: price || null, launchType },
    conversion: {
      week1Rate: conv.rate, lowCaseRate: conv.low, tier: conv.tier.label, tierSource: conv.tier.source,
      priceFactor: conv.priceFactor, earlyAccessFactor: conv.eaFactor,
    },
    preLaunch: {
      week1: r0(fs.week1), week1LowCase: r0(fs.lowCase),
      month1: { low: r0(fs.month1.low), base: r0(fs.month1.base), high: r0(fs.month1.high) },
      year1: { methodA: r0(fs.year1.methodA), methodB: r0(fs.year1.methodB), low: r0(fs.year1.low), base: r0(fs.year1.base), high: r0(fs.year1.high), methodsDisagree: fs.year1.disagree },
      ...(price > 0 ? { grossUSD: { week1: r0(fs.week1 * price), year1Low: r0(fs.year1.low * price), year1High: r0(fs.year1.high * price) } } : {}),
    },
    method: 'Week 1 = wishlists x tier rate x price factor x Early Access factor. Month 1 = Week 1 x 1.33 (range 1.23 to 1.47). ' +
      'Year One method A = Week 1 x 3.16 (GameDiscoverCo Apr 2024, a revenue ratio applied to units); method B = 0.70 per wishlist (Zukowski Oct 2026, 2023-25 launches). ' +
      'The base Year One is the average of A and B. Just above a tier limit, Week 1 holds at the lower tier\'s top so that more wishlists never give fewer copies. ' +
      'Price factor is 1 up to $10 and falls to 0.667 at $15 (GameDiscoverCo Oct 2025); the ramp between $10 and $15 and the sub-$10 value are assumptions of the tool.',
  };
  if (i.followers > 0) {
    const bucket = BUCKETS.includes(i.gameType) ? i.gameType : 'unsure';
    const fc = SM.followerCheck(i.followers, wl, bucket);
    out.followerCheck = { gameType: fc.label, impliedWishlistsLow: r0(fc.low), impliedWishlistsHigh: r0(fc.high), outOfRange: fc.outOfRange, above50kNote: wl > S.big.minWishlists };
  }
  const actualW1 = Math.max(0, i.actualWeek1 || 0);
  if (actualW1 > 0) {
    const postWl = i.postLaunchWishlists > 0 ? i.postLaunchWishlists : wl;
    const c = SM.conversion(postWl, price, launchType);
    const yearA = actualW1 * S.yearOverWeekMedian;
    const yearB = postWl * S.yearPerWishlist * c.eaFactor;
    const lo = Math.min(yearA, yearB), hi = Math.max(yearA, yearB);
    const convPct = postWl > 0 ? (actualW1 / postWl) * 100 : null;
    const post = {
      actualWeek1: actualW1,
      conversionPct: convPct === null ? null : Math.round(convPct * 10) / 10,
      medianPct: Math.round(c.rate * 1000) / 10,
      status: postWl <= 0 ? 'No wishlist data' : (convPct >= c.rate * 100 - 1e-9 ? 'On track' : 'Below median'),
      month1: { low: r0(actualW1 * S.monthLow), base: r0(actualW1 * S.monthBase), high: r0(actualW1 * S.monthHigh) },
      year1: { methodA: r0(yearA), ...(postWl > 0 ? { methodB: r0(yearB), low: r0(lo), high: r0(hi), methodsDisagree: lo > 0 && hi / lo > S.yearDisagreeRatio } : {}) },
    };
    if (i.reviews > 0) {
      const bx = SM.boxleiter(i.reviews);
      post.boxleiterCheck = { low: r0(bx.low), high: r0(bx.high), week1Inside: actualW1 >= bx.low && actualW1 <= bx.high, unreliableUnder50Reviews: bx.unreliable };
    }
    out.postLaunch = post;
  }
  out.validation = SM.VALIDATION.blindRows >= SM.VALIDATION.required ? null
    : 'Not yet validated against real launches: ' + SM.VALIDATION.blindRows + ' of the ' + SM.VALIDATION.required + ' blind, pre-launch cases needed for a first check are on file.';
  return out;
}
