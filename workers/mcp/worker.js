/**
 * Spritz Consulting MCP server (public, read only, stateless).
 *
 * POST /mcp   JSON-RPC 2.0 over the MCP Streamable HTTP transport, JSON responses only.
 * GET  /mcp   405 (this server never opens a server-initiated stream).
 *
 * Tools: calculate_publishing_break_even, calculate_game_budget, calculate_steam_wishlist_target,
 * plan_simship_schedule, plan_console_physical_release, plan_launch_week,
 * project_steam_launch_wishlists, forecast_steam_sales.
 * The maths lives in shared/calc and mirrors the site pages. The two Steam projection tools call
 * assets/js/steam-models.js, the same file the pages load.
 *
 * Privacy: no KV, no logging of request bodies, no cookies. Nothing is stored.
 * Auth: none in production. If the AUTH_TOKEN secret is set (staging), every POST needs
 * "Authorization: Bearer <token>".
 * Rate limiting is a Cloudflare rate limiting rule on /mcp, not code (see README).
 */

import { breakEven } from '../../shared/calc/break-even.mjs';
import { gameBudget } from '../../shared/calc/game-budget.mjs';
import { wishlistTarget } from '../../shared/calc/wishlist-target.mjs';
import { simshipSchedule } from '../../shared/calc/simship.mjs';
import { physicalReleasePlan, TERRITORIES } from '../../shared/calc/console-physical.mjs';
import { launchWeekPlan } from '../../shared/calc/launch-week.mjs';
import { launchOutlook, salesForecast, BUCKETS, BURST_TYPES } from '../../shared/calc/steam.mjs';

const SITE = 'https://spritzconsulting.com';
const SERVER_INFO = {
  name: 'spritz-consulting',
  title: 'Game publishing tools - Spritz Consulting',
  version: '0.3.0',
  // Shown by clients that read serverInfo.icons. The files are the site's own app icons.
  icons: [
    { src: SITE + '/android-chrome-512x512.png', mimeType: 'image/png', sizes: ['512x512'] },
    { src: SITE + '/android-chrome-192x192.png', mimeType: 'image/png', sizes: ['192x192'] },
  ],
};
const SUPPORTED_PROTOCOLS = ['2025-06-18', '2025-03-26', '2024-11-05'];
const MAX_BODY_BYTES = 16 * 1024;
const MAX_BATCH = 20;

const num = (description, min, max, extra = {}) => ({ type: 'number', description, minimum: min, maximum: max, ...extra });
const date = (description) => ({ type: 'string', format: 'date', pattern: '^\\d{4}-\\d{2}-\\d{2}$', description });
const bool = (description) => ({ type: 'boolean', description });
const oneOf = (values, description) => ({ type: 'string', enum: values, description });
const listOf = (values, description) => ({ type: 'array', items: { type: 'string', enum: values }, uniqueItems: true, maxItems: values.length, description });
const f = (n) => n.toLocaleString('en-US');
const READ_ONLY = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };
// Schedule and Steam projection tools depend on today's date, so the same call can give a
// different answer tomorrow: not idempotent in the strict sense.
const READ_ONLY_DATED = { ...READ_ONLY, idempotentHint: false };
// A planner that could not run (bad date, no platform) returns its reason as the text.
const scheduleText = (r, head, line) => (r.valid ? head(r) + '\n' + r.milestones.map(line).join('\n') : r.reason);

const TOOLS = [
  {
    name: 'calculate_publishing_break_even',
    title: 'Publishing break-even calculator',
    description:
      'Works out the net revenue a game keeps per copy sold after platform share, regional pricing, ' +
      'publisher license fee, sales tax and refunds, and how many copies must sell to recoup a budget ' +
      '(1x, 2x and 3x). Same chain of deductions as spritzconsulting.com/resources/tools/publishing-break-even-calculator.html. ' +
      'Omitted factors use that page\'s starting values (0.70, 0.80, 0.90, 0.95, no license fee). ' +
      'These are round examples from the calculator, not measured figures: replace them with the game\'s own platform share, ' +
      'regional pricing, tax and refund numbers when they are known. Prices are in USD.',
    inputSchema: {
      type: 'object',
      properties: {
        srp: num('Suggested retail price per copy in USD, for example 29.99.', 0, 1000),
        budget: num('Project budget to recoup in USD. Leave out to skip the copies-to-recoup counts.', 0, 1e9),
        platformShare: num('Share of the price the platform leaves to the seller, 0 to 1. 0.70 means a 30% platform fee. Calculator starting value 0.70; use the actual fee.', 0, 1),
        regionalAdjuster: num('Average effect of regional pricing and currency, 0 to 1. Calculator starting value 0.80; depends on where the game sells.', 0, 1),
        licenseFeePct: num('Publisher license fee in percent of net, 0 to 50. Starting value 0; use the contract figure.', 0, 50),
        taxRetention: num('Share kept after sales tax and VAT, 0 to 1. Calculator starting value 0.90; depends on the markets.', 0, 1),
        returnRetention: num('Share kept after refunds and chargebacks, 0 to 1. Calculator starting value 0.95; use the game\'s own refund rate when known.', 0, 1),
      },
      required: ['srp'],
      additionalProperties: false,
    },
    annotations: { title: 'Publishing break-even calculator', readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    run: (a) => breakEven(a),
    summarize: (r) => {
      const u = r.unitsToRecoup;
      let t = `Net per copy: $${r.netPerUnitRounded.toFixed(2)} on an SRP of $${r.inputs.srp}.`;
      if (u) t += ` Copies to recoup $${r.inputs.budget.toLocaleString('en-US')}: ${u.x1.toLocaleString('en-US')} (1x), ${u.x2.toLocaleString('en-US')} (2x), ${u.x3.toLocaleString('en-US')} (3x).`;
      else if (r.inputs.budget > 0) t += ' Net per copy is zero, so the budget cannot be recouped.';
      return t;
    },
  },
  {
    name: 'calculate_game_budget',
    title: 'Game budget calculator',
    description:
      'Builds a game project budget: development, publisher markup on development, marketing and services. ' +
      'Marketing and services are usually set by the publisher, so leave them out when the user does not know them: ' +
      'the tool then estimates each as a low, typical and high amount from the development budget ' +
      '(marketing 20 to 50%, typically about a third; services 25 to 35%), from the author\'s experience as published on ' +
      'spritzconsulting.com/resources/tools/game-budget-calculator.html. Pass 0 only when there is truly none. ' +
      'Always tell the user these estimates are planning figures, not an offer: a publisher can put in more or less. ' +
      'Amounts are in USD. The result includes a link that opens the break-even calculator with the total of the given amounts.',
    inputSchema: {
      type: 'object',
      properties: {
        devBudget: num('Development budget in USD.', 0, 1e9),
        markupPct: num('Publisher markup on the development budget, in percent, 0 to 15. Starting value 0.', 0, 15),
        marketing: num('Marketing budget in USD. Leave out to get an estimate from the development budget.', 0, 1e9),
        services: num('Services budget (QA, localization, ports and similar) in USD. Leave out to get an estimate from the development budget.', 0, 1e9),
      },
      required: ['devBudget'],
      additionalProperties: false,
    },
    annotations: { title: 'Game budget calculator', readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    run: (a) => {
      const r = gameBudget(a);
      return r.breakEvenLink ? { ...r, breakEvenLink: 'https://spritzconsulting.com' + r.breakEvenLink } : r;
    },
    summarize: (r) => {
      const usd = (n) => '$' + Math.round(n).toLocaleString('en-US');
      const e = r.estimates;
      if (!e) {
        return `Total budget: ${usd(r.totalRounded)} ` +
          `(development ${usd(r.inputs.devBudget)}, markup ${usd(r.markupAmount)}, ` +
          `marketing ${usd(r.inputs.marketing)}, services ${usd(r.inputs.services)}).`;
      }
      const span = (x) => `${usd(x.low)} to ${usd(x.high)}, typically ${usd(x.typical)} ` +
        `(${x.percentOfDevelopment.low} to ${x.percentOfDevelopment.high}% of development)`;
      const parts = [`Development ${usd(r.inputs.devBudget)} plus markup ${usd(r.markupAmount)}.`];
      parts.push(e.marketing ? `Estimated marketing: ${span(e.marketing)}.` : `Marketing: ${usd(r.inputs.marketing)}.`);
      parts.push(e.services ? `Estimated services: ${span(e.services)}.` : `Services: ${usd(r.inputs.services)}.`);
      const t = e.totalWithEstimates;
      parts.push(`Estimated total budget: ${usd(t.low)} to ${usd(t.high)}, typically ${usd(t.typical)}.`);
      parts.push(e.note);
      return parts.join(' ');
    },
  },
  {
    name: 'calculate_steam_wishlist_target',
    title: 'Steam wishlist target calculator',
    description:
      'Works out how many Steam wishlists a game needs at launch to sell a target number of copies within a given ' +
      'number of months, in three tiers: typical, strong and weak. Same model as ' +
      'spritzconsulting.com/resources/tools/steam-wishlist-target-calculator.html. ' +
      'Typical uses the copies-per-wishlist curve for 2023-25 launches from Chris Zukowski (How to Market a Game, ' +
      'launch data that readers submitted for 160 games, Oct 2026): 0.22 copies per wishlist after 1 month, 0.43 after 6, 0.70 after 12, ' +
      'straight lines in between and flat after month 12. Strong divides Typical by 1.68 and Weak multiplies by 1.68; ' +
      '1.68 is the gap GameDiscoverCo measured between games with few and many wishlists per follower (May 2026). ' +
      'Applying it in both directions is an assumption, not a measured result. Also returns the 2020-22 curve for comparison. ' +
      'This is a planning target, not a sales forecast: quality, reviews, price, genre and timing are not modelled. ' +
      'Pairs with calculate_publishing_break_even: its copies to recoup can be the unitsTarget here.',
    inputSchema: {
      type: 'object',
      properties: {
        unitsTarget: num('Copies the game must sell, for example the copies needed to recoup a budget.', 0, 1e8),
        months: num('Months after launch by which the copies must be sold, 1 to 52. Default 5. The curve has data only up to 12.', 1, 52),
        currentWishlists: num('Wishlists the game has today. Leave out if unknown.', 0, 1e9),
        prelaunch: { type: 'boolean', description: 'True if the Steam page is not live yet, so the game starts from zero wishlists.' },
      },
      required: ['unitsTarget'],
      additionalProperties: false,
    },
    annotations: { title: 'Steam wishlist target calculator', readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    run: (a) => wishlistTarget(a),
    summarize: (r) => {
      const f = (n) => n.toLocaleString('en-US');
      const w = r.wishlistsNeeded;
      let t = `To sell ${f(r.inputs.unitsTarget)} copies within ${r.inputs.months} months: ${f(w.typical)} launch wishlists (typical), ` +
        `${f(w.strong)} (strong conversion), ${f(w.weak)} (weak conversion). Copies per wishlist used: ${r.copiesPerWishlist.toFixed(3)}.`;
      if (r.gap) t += r.gap.reached ? ' The current wishlists already reach the typical target.' : ` ${f(r.gap.remaining)} more wishlists needed for the typical target.`;
      if (r.beyondCurve) t += ' Past 12 months the curve is held flat, so treat the result with more caution.';
      return t;
    },
  },
  {
    name: 'plan_simship_schedule',
    title: 'Simship work-back schedule planner',
    description:
      'Builds a work-back schedule for a simultaneous release (simship) of a game on PC / Steam, Nintendo Switch, PlayStation and Xbox: ' +
      'localization delivery, content lock, internal QA, three console certification submissions per console, the Steam build submission, ' +
      'store page submissions, the full approval deadline and release. Same model as spritzconsulting.com/resources/tools/simship-calculator.html. ' +
      'Console cert windows are planning estimates (Switch 10 working days per check, PlayStation 5, Xbox 6, each with 5 days to fix and a 3 day final check); ' +
      'the Steam build goes in 12 working days before release because Valve said on 3 Nov 2026 that build reviews were taking up to 12. ' +
      'On Switch the eShop page must be approved 5 business days before the approval deadline, because Nintendo gives the OK to release 5 business days after it; ' +
      'Nintendo only approves releases on Thursdays, so a Switch simship on another weekday is flagged. ' +
      'Weekends and 20 Dec to 10 Jan do not count as cert days; 15 Jul to 15 Aug counts as a slowdown. Dates are calendar dates in UTC.',
    inputSchema: {
      type: 'object',
      properties: {
        releaseDate: date('Release date shared by every platform, YYYY-MM-DD. Must be today or later.'),
        platforms: listOf(['pc', 'switch', 'ps', 'xbox'], 'Platforms in the simship: pc (PC / Steam), switch, ps (PlayStation), xbox.'),
        externalQA: bool('True if an external QA company tests before the first submission. Default false.'),
        locTier: oneOf(['efigs', '7-8', '10+'], 'Localization scope: efigs (5 languages, default), 7-8 languages, or 10+. More languages move loc delivery earlier.'),
      },
      required: ['releaseDate', 'platforms'],
      additionalProperties: false,
    },
    annotations: { title: 'Simship work-back schedule planner', ...READ_ONLY_DATED },
    run: (a) => simshipSchedule(a),
    summarize: (r) => scheduleText(r,
      (x) => {
        const w = [];
        if (x.warnings.endOfYearFreeze) w.push('part of the plan falls in the 20 Dec to 10 Jan freeze');
        if (x.warnings.summerSlowdown) w.push('part of the plan falls in the 15 Jul to 15 Aug slowdown, already stretched');
        if (x.warnings.switchStoreTight) w.push('the Switch store page has less than 10 working days of review before its approval deadline');
        if (x.warnings.switchNotThursday) w.push('Nintendo only approves releases on Thursdays and this date is not one; the nearest Thursdays are ' + x.warnings.switchNotThursday.nearestThursdays.join(' and '));
        return `Simship schedule for ${x.inputs.releaseDate}:` + (w.length ? ' Note: ' + w.join('; ') + '.' : '');
      },
      (m) => `${m.dateText}: ${m.label} (${m.platform})`),
  },
  {
    name: 'plan_console_physical_release',
    title: 'Console physical release planner',
    description:
      'Works back from a release date to the latest age rating submissions, the platform certification window, the physical gold master ' +
      'and the start of manufacturing for a boxed console game. Same model as spritzconsulting.com/resources/tools/console-physical-release-planner.html. ' +
      'Territories pick the rating bodies: eu-uk gives PEGI and USK, na gives ESRB, jp CERO, au ACB, kr GRAC, br DJCTQ. ' +
      'Gold master is 35 working days before release, manufacturing starts 20 working days before, and the cert window is the 40 working days before the gold master. ' +
      'Rating lead times and approval costs are indicative starting estimates, to confirm with each rating body. Dates are calendar dates in UTC.',
    inputSchema: {
      type: 'object',
      properties: {
        releaseDate: date('Release date of the boxed edition, YYYY-MM-DD. Must be today or later.'),
        territories: listOf(TERRITORIES, 'Territories with a physical release: eu-uk, na (US and Canada), jp, au, kr, br.'),
      },
      required: ['releaseDate'],
      additionalProperties: false,
    },
    annotations: { title: 'Console physical release planner', ...READ_ONLY_DATED },
    run: (a) => physicalReleasePlan(a),
    summarize: (r) => scheduleText(r,
      (x) => `Physical release plan for ${x.inputs.releaseDate}` + (x.inputs.territories.length ? ` (${x.inputs.territories.join(', ')})` : ' (no territories, so no rating rows)') + ':' +
        (x.warnings.passedDeadlines.length ? ` Some deadlines have already passed (${x.warnings.passedDeadlines.map((p) => p.label).join(', ')}): submit as soon as possible and ask each rating body for its current turnaround, or move the physical release later.` : ''),
      (m) => `${m.dateText}: ${m.label}` + (m.approvalCost ? ` (approval cost ${m.approvalCost})` : '') + (m.passed ? ' [already passed]' : '')),
  },
  {
    name: 'plan_launch_week',
    title: 'Launch week planning helper',
    description:
      'Lists the launch actions around a game\'s release day with a date and an owner each: review keys, store page, Steam store page and build ' +
      'review deadlines, embargo, press release, social posts, go-live checks and the post-launch follow-up. ' +
      'Same plan as spritzconsulting.com/resources/tools/launch-week-planner-helper.html. The Steam store page deadline counts back 7 business days ' +
      'from 14 days before release (Valve asks for at least 7 and wants the page public as Coming Soon for 2 weeks); the Steam build deadline is ' +
      '12 business days before release (Valve, 3 Nov 2026). Business days skip weekends only. Actions between 20 Dec and 10 Jan are flagged.',
    inputSchema: {
      type: 'object',
      properties: {
        releaseDate: date('Release date, YYYY-MM-DD.'),
        platforms: listOf(['steam', 'switch', 'playstation', 'xbox'], 'Platforms at launch. Steam adds the Steam review deadlines; any console adds the console store check.'),
        publisher: bool('True if a publisher manages PR and the store pages. Default false.'),
        prAgency: bool('True if an external PR agency handles press. Default false.'),
        embargoDate: date('Review embargo lift date, YYYY-MM-DD, before the release date and in the same month. Leave out if there is no embargo.'),
        trailerReady: bool('False if the launch trailer is not finished yet. Default true.'),
      },
      required: ['releaseDate'],
      additionalProperties: false,
    },
    annotations: { title: 'Launch week planning helper', ...READ_ONLY },
    run: (a) => launchWeekPlan(a),
    summarize: (r) => (r.valid
      ? `Launch plan for ${r.inputs.releaseDate}:` + (r.warnings.endOfYearFreeze ? ' Some actions fall in the 20 Dec to 10 Jan break, when press and creators are mostly offline.' : '') +
        (r.warnings.embargoMovedToLaunchMonth ? ' The embargo was moved to the first day of the launch month.' : '') + '\n' +
        r.actions.map((a) => `${a.dateText}: ${a.action} (${a.owner})`).join('\n')
      : r.reason),
  },
  {
    name: 'project_steam_launch_wishlists',
    title: 'Steam launch outlook (followers to wishlists)',
    description:
      'Projects a Steam game\'s followers and wishlists at launch from today\'s followers, the recent follower pace and planned bursts ' +
      '(Next Fest, demo, trailer, press), in low, base and high cases, and compares them with a wishlist target. ' +
      'Same model as spritzconsulting.com/resources/tools/steam-launch-outlook-calculator.html. Wishlists per follower come from GameDiscoverCo ' +
      '(Jun 2023 survey of 125+ games: median 12x, most between 7x and 20x; 16.1x median for games with more than 50,000 launch wishlists, May 2026), ' +
      'or from the game\'s own wishlists divided by followers when currentWishlists is given. Pace decay, pace spread and the burst cap are assumptions ' +
      'of the tool, not published figures. The model has not yet been checked against real launches.',
    inputSchema: {
      type: 'object',
      properties: {
        followers: num('Steam followers today.', 0, 1e8),
        launchDate: date('Planned launch date, YYYY-MM-DD, today or later.'),
        pageOpenDate: date('Date the Steam page went live, YYYY-MM-DD. Used for the lifetime pace when followersLast30 is missing.'),
        followersLast30: num('Followers gained in the last 30 days. The best measure of today\'s pace.', 0, 1e8),
        gameType: oneOf(BUCKETS, 'deep (systemic: 4X, strategy, survival), casual (narrative, relaxing, puzzle) or unsure (all-game median, default).'),
        wishlistTarget: num('Launch wishlist target to compare against.', 0, 1e9),
        currentWishlists: num('Wishlists today from Steamworks. Replaces the survey multiplier with the game\'s own ratio.', 0, 1e9),
        multiplierOverride: num('Own wishlists-per-follower multiplier, if known.', 0, 100),
        bursts: {
          type: 'array', maxItems: 20,
          description: 'Follower bursts. Future ones are added to the projection; past ones (date today or earlier) are taken out of the pace.',
          items: {
            type: 'object',
            properties: {
              date: date('Day of the burst, YYYY-MM-DD.'),
              followers: num('Followers the burst adds.', 0, 1e8),
              type: oneOf(BURST_TYPES, 'Kind of burst.'),
            },
            required: ['date', 'followers'],
            additionalProperties: false,
          },
        },
      },
      required: ['followers', 'launchDate'],
      additionalProperties: false,
    },
    annotations: { title: 'Steam launch outlook (followers to wishlists)', ...READ_ONLY_DATED },
    run: (a) => launchOutlook(a),
    summarize: (r) => {
      if (!r.valid) return r.reason;
      const s = r.scenarios;
      let t = `Launch on ${r.inputs.launchDate} (${r.inputs.daysToLaunch} days from ${r.inputs.today}). ` +
        `Projected launch wishlists: ${f(s.low.wishlists)} low, ${f(s.base.wishlists)} base, ${f(s.high.wishlists)} high ` +
        `(followers ${f(s.low.followers)} / ${f(s.base.followers)} / ${f(s.high.followers)}; multipliers ${s.low.multiplier}x / ${s.base.multiplier}x / ${s.high.multiplier}x). ` +
        `Pace used: about ${f(r.pace.followersPerWeek)} followers a week.`;
      if (r.gap) {
        t += r.gap.extraFollowersBase > 0
          ? ` To reach ${f(r.gap.target)} at the base multiplier the game needs about ${f(r.gap.followersNeededBase)} followers at launch, ${f(r.gap.extraFollowersBase)} more than the base case` +
            (r.gap.extraFollowersPerWeekBase !== null ? ` (${f(r.gap.extraFollowersPerWeekBase)} extra a week).` : '.')
          : ` The base case reaches the ${f(r.gap.target)} target.`;
        t += ` Treat the base as +/-${r.gap.uncertaintyPct}% or more.`;
      }
      if (r.warnings.length) t += '\n' + r.warnings.join('\n');
      return t;
    },
  },
  {
    name: 'forecast_steam_sales',
    title: 'Steam sales forecast',
    description:
      'Estimates Steam copies sold in Week 1, Month 1 and Year One from the wishlists at launch, price and launch type (full release or Early Access), ' +
      'and optionally checks actual Week 1 sales after launch. Same model as spritzconsulting.com/resources/tools/steam-sales-forecast-calculator.html. ' +
      'Week 1 conversion: 0.20 per wishlist under 10,000 wishlists, 0.17 from 10,000 to 25,000, 0.15 above 25,000 (GameDiscoverCo 2024 and Oct 2025); ' +
      'games over $10 convert lower (0.10 vs 0.15, GameDiscoverCo Oct 2025); Early Access x0.67 (Gamalytic Apr 2024). Year One uses two methods: ' +
      'Week 1 x 3.16 (GameDiscoverCo Apr 2024) and 0.70 copies per wishlist (Chris Zukowski, Oct 2026). Not yet checked against real launches.',
    inputSchema: {
      type: 'object',
      properties: {
        wishlists: num('Wishlists at launch.', 0, 1e9),
        price: num('Launch price in USD.', 0, 1000),
        launchType: oneOf(['full', 'ea'], 'full (default) or ea for Early Access.'),
        followers: num('Steam followers, for a cross-check of the wishlist figure.', 0, 1e8),
        gameType: oneOf(BUCKETS, 'deep, casual or unsure (default), used only for the follower cross-check.'),
        actualWeek1: num('After launch: copies actually sold in Week 1.', 0, 1e8),
        reviews: num('After launch: Steam reviews so far, for a rough reviews x 20 to 60 cross-check.', 0, 1e8),
        postLaunchWishlists: num('After launch: wishlists at launch as Steamworks reports them, if different from wishlists.', 0, 1e9),
      },
      required: ['wishlists'],
      additionalProperties: false,
    },
    annotations: { title: 'Steam sales forecast', ...READ_ONLY },
    run: (a) => salesForecast(a),
    summarize: (r) => {
      const p = r.preLaunch;
      let t = `From ${f(r.inputs.wishlists)} launch wishlists: Week 1 about ${f(p.week1)} copies (low case ${f(p.week1LowCase)}), ` +
        `Month 1 ${f(p.month1.base)} (${f(p.month1.low)} to ${f(p.month1.high)}), Year One ${f(p.year1.low)} to ${f(p.year1.high)} copies. ` +
        `Week 1 conversion used: ${(r.conversion.week1Rate * 100).toFixed(1)}%.`;
      if (p.year1.methodsDisagree) t += ' The two Year One methods differ by more than 2x, so Year One is very uncertain.';
      if (p.grossUSD) t += ` Gross before Steam's cut and taxes: Week 1 $${f(p.grossUSD.week1)}, Year One $${f(p.grossUSD.year1Low)} to $${f(p.grossUSD.year1High)}.`;
      if (r.followerCheck && r.followerCheck.outOfRange) t += ` The wishlist figure is outside the ${f(r.followerCheck.impliedWishlistsLow)} to ${f(r.followerCheck.impliedWishlistsHigh)} range the followers suggest.`;
      if (r.postLaunch) {
        const q = r.postLaunch;
        t += ` After launch: ${q.status}` + (q.conversionPct !== null ? ` (${q.conversionPct}% vs ${q.medianPct}% median)` : '') +
          `, Year One from actual Week 1: ${f(q.year1.methodA)} copies.`;
      }
      return t;
    },
  },
];

const TOOL_BY_NAME = new Map(TOOLS.map((t) => [t.name, t]));

function publicTool(t) {
  const { run, summarize, ...rest } = t;
  return rest;
}

// Checks one value against the small JSON Schema subset the tools use.
function checkValue(key, spec, v) {
  switch (spec.type) {
    case 'boolean':
      return typeof v === 'boolean' ? null : `"${key}" must be true or false.`;
    case 'number':
      if (typeof v !== 'number' || !Number.isFinite(v)) return `"${key}" must be a number.`;
      return v < spec.minimum || v > spec.maximum ? `"${key}" must be between ${spec.minimum} and ${spec.maximum}.` : null;
    case 'string':
      if (typeof v !== 'string') return `"${key}" must be a string.`;
      if (spec.enum && !spec.enum.includes(v)) return `"${key}" must be one of: ${spec.enum.join(', ')}.`;
      if (spec.pattern && !new RegExp(spec.pattern).test(v)) return `"${key}" must be a date in YYYY-MM-DD form.`;
      return null;
    case 'array': {
      if (!Array.isArray(v)) return `"${key}" must be a list.`;
      if (spec.maxItems !== undefined && v.length > spec.maxItems) return `"${key}" can have at most ${spec.maxItems} items.`;
      if (spec.uniqueItems && new Set(v).size !== v.length) return `"${key}" has duplicate items.`;
      for (let n = 0; n < v.length; n++) {
        const problem = checkValue(`${key}[${n}]`, spec.items, v[n]);
        if (problem) return problem;
      }
      return null;
    }
    case 'object':
      return checkObject(spec, v, key + '.');
    default:
      return `"${key}" has an unsupported type.`;
  }
}

function checkObject(schema, obj, prefix = '') {
  if (obj === null || typeof obj !== 'object' || Array.isArray(obj)) return prefix ? `"${prefix.slice(0, -1)}" must be an object.` : 'Arguments must be an object.';
  for (const key of Object.keys(obj)) {
    if (!(key in schema.properties)) return `Unknown argument "${prefix}${key}".`;
  }
  for (const key of schema.required || []) {
    if (obj[key] === undefined) return `Missing required argument "${prefix}${key}".`;
  }
  for (const [key, spec] of Object.entries(schema.properties)) {
    if (obj[key] === undefined) continue;
    const problem = checkValue(prefix + key, spec, obj[key]);
    if (problem) return problem;
  }
  return null;
}

function validateArgs(schema, args) {
  return checkObject(schema, args === undefined || args === null ? {} : args);
}

const rpcResult = (id, result) => ({ jsonrpc: '2.0', id, result });
const rpcError = (id, code, message) => ({ jsonrpc: '2.0', id: id === undefined ? null : id, error: { code, message } });

// Returns a response object, or null for notifications (no reply).
function handleMessage(msg) {
  if (!msg || typeof msg !== 'object' || msg.jsonrpc !== '2.0' || typeof msg.method !== 'string') {
    return rpcError(msg && msg.id, -32600, 'Invalid Request');
  }
  const isNotification = msg.id === undefined;
  if (isNotification) return null;

  switch (msg.method) {
    case 'initialize': {
      const asked = msg.params && msg.params.protocolVersion;
      const protocolVersion = SUPPORTED_PROTOCOLS.includes(asked) ? asked : SUPPORTED_PROTOCOLS[0];
      return rpcResult(msg.id, {
        protocolVersion,
        capabilities: { tools: { listChanged: false } },
        serverInfo: SERVER_INFO,
        instructions:
          'Calculators and planners from Spritz Consulting for game publishing deals, Steam wishlists and sales, and release schedules. All money is in USD. ' +
          'Results are planning estimates from the factors you pass in, not guarantees of sales or dates.',
      });
    }
    case 'ping':
      return rpcResult(msg.id, {});
    case 'tools/list':
      return rpcResult(msg.id, { tools: TOOLS.map(publicTool) });
    case 'tools/call': {
      const params = msg.params || {};
      const tool = TOOL_BY_NAME.get(params.name);
      if (!tool) return rpcError(msg.id, -32602, `Unknown tool "${params.name}".`);
      const problem = validateArgs(tool.inputSchema, params.arguments);
      if (problem) {
        return rpcResult(msg.id, { isError: true, content: [{ type: 'text', text: problem }] });
      }
      const result = tool.run(params.arguments || {});
      // A schedule or projection that cannot run (date in the past, no platform) is a tool error.
      if (result && result.valid === false) {
        return rpcResult(msg.id, { isError: true, content: [{ type: 'text', text: result.reason }] });
      }
      return rpcResult(msg.id, {
        content: [{ type: 'text', text: tool.summarize(result) }],
        structuredContent: result,
      });
    }
    default:
      return rpcError(msg.id, -32601, `Method not found: ${msg.method}`);
  }
}

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Accept, Authorization, Mcp-Protocol-Version, Mcp-Session-Id',
  'Access-Control-Max-Age': '86400',
};

function respond(status, body) {
  const headers = { ...CORS, 'Cache-Control': 'no-store' };
  if (body === undefined) return new Response(null, { status, headers });
  headers['Content-Type'] = 'application/json; charset=utf-8';
  return new Response(JSON.stringify(body), { status, headers });
}

// Constant-time string compare so the token cannot be guessed from response timing.
function safeEqual(a, b) {
  const enc = new TextEncoder();
  const x = enc.encode(a), y = enc.encode(b);
  let diff = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) diff |= (x[i] || 0) ^ (y[i] || 0);
  return diff === 0;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    // Clients that look up a favicon on the Worker's own host (the workers.dev staging URL)
    // get the site's favicon. On spritzconsulting.com the route is /mcp* only, so this never runs there.
    if (url.pathname === '/favicon.ico') {
      return new Response(null, { status: 302, headers: { Location: SITE + '/favicon.ico', 'Cache-Control': 'public, max-age=86400' } });
    }
    if (url.pathname !== '/mcp' && url.pathname !== '/mcp/') return respond(404, { error: 'Not found' });

    if (request.method === 'OPTIONS') return respond(204);
    if (request.method === 'GET') {
      return new Response(null, { status: 405, headers: { ...CORS, Allow: 'POST, OPTIONS', 'Cache-Control': 'no-store' } });
    }
    if (request.method !== 'POST') {
      return new Response(null, { status: 405, headers: { ...CORS, Allow: 'POST, OPTIONS', 'Cache-Control': 'no-store' } });
    }

    if (env && env.AUTH_TOKEN) {
      const m = /^Bearer (.+)$/.exec(request.headers.get('Authorization') || '');
      if (!m || !safeEqual(m[1], env.AUTH_TOKEN)) {
        return new Response(JSON.stringify(rpcError(null, -32001, 'Unauthorized')), {
          status: 401,
          headers: { ...CORS, 'Content-Type': 'application/json; charset=utf-8', 'WWW-Authenticate': 'Bearer', 'Cache-Control': 'no-store' },
        });
      }
    }

    const declared = parseInt(request.headers.get('Content-Length') || '0', 10);
    if (declared > MAX_BODY_BYTES) return respond(413, rpcError(null, -32600, 'Request too large'));
    const raw = await request.text();
    if (raw.length > MAX_BODY_BYTES) return respond(413, rpcError(null, -32600, 'Request too large'));

    let payload;
    try {
      payload = JSON.parse(raw);
    } catch {
      return respond(400, rpcError(null, -32700, 'Parse error'));
    }

    if (Array.isArray(payload)) {
      if (payload.length === 0 || payload.length > MAX_BATCH) return respond(400, rpcError(null, -32600, 'Invalid batch size'));
      const replies = payload.map(handleMessage).filter((r) => r !== null);
      return replies.length ? respond(200, replies) : respond(202);
    }

    const reply = handleMessage(payload);
    return reply === null ? respond(202) : respond(200, reply);
  },
};
