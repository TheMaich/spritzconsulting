// Game budget calculator: pure logic, no DOM.
// Used by resources/tools/game-budget-calculator.html and by the AI connector.
// After a change here, raise the ?v= on that page's import: browsers and Cloudflare keep the old file for hours.

function readNum(v) {
  if (v === undefined || v === null || v === '') return 0;
  const n = typeof v === 'number' ? v : parseFloat(String(v).replace(/[^0-9.]/g, ''));
  return Math.max(0, n || 0);
}

const isMissing = (v) => v === undefined || v === null || v === '';

// Shares of the development budget, from the game budget calculator page
// ("In my experience marketing lands at 20 to 50% of the development budget,
// most often about a third ... Services usually run 25 to 35%").
// Services have no stated typical value, so the midpoint is used.
export const ESTIMATE_SHARES = {
  marketing: { low: 0.20, typical: 1 / 3, high: 0.50 },
  services: { low: 0.25, typical: 0.30, high: 0.35 },
};

export const ESTIMATE_NOTE =
  'Planning estimate from Michele Di Nardo\'s experience on shipped projects, as published on ' +
  'spritzconsulting.com/resources/tools/game-budget-calculator.html. It is not an offer: the publisher sets ' +
  'marketing and services in the deal and can put in more or less than this range. Marketing tends to sit ' +
  'lower in the range on bigger budgets, and services higher on projects heavy on ports, QA passes or languages.';

const round1k = (x) => Math.round(x / 1000) * 1000;

function range(dev, shares) {
  return {
    low: round1k(dev * shares.low),
    typical: round1k(dev * shares.typical),
    high: round1k(dev * shares.high),
    percentOfDevelopment: {
      low: Math.round(shares.low * 100),
      typical: Math.round(shares.typical * 100),
      high: Math.round(shares.high * 100),
    },
  };
}

/**
 * @param {object} i
 * @param {number} i.devBudget    Development budget in USD.
 * @param {number} [i.markupPct]  Publisher markup on development, in percent (the page offers 0 to 15).
 * @param {number} [i.marketing]  Marketing budget in USD. Left out: estimated from the development budget.
 * @param {number} [i.services]   Services budget (QA, localization, ports and so on) in USD. Left out: estimated.
 */
export function gameBudget(i = {}) {
  const dev = readNum(i.devBudget);
  const markupPct = readNum(i.markupPct);
  const marketing = readNum(i.marketing);
  const services = readNum(i.services);

  const markupAmount = dev * (markupPct / 100);
  const total = dev + markupAmount + marketing + services;

  const result = {
    inputs: { devBudget: dev, markupPct, marketing, services },
    markupAmount,
    total,
    totalRounded: Math.round(total),
    lines: [
      { label: 'Development', value: dev },
      { label: `Markup ${markupPct}%`, value: markupAmount },
      { label: 'Marketing', value: marketing },
      { label: 'Services', value: services },
    ],
    // The page's "carry to deal" button links to break-even with ?budget=<rounded total>.
    breakEvenLink: total > 0
      ? `/resources/tools/publishing-break-even-calculator.html?budget=${encodeURIComponent(Math.round(total))}`
      : null,
  };

  // When marketing or services are left out, estimate them from the development budget
  // instead of counting them as zero. An explicit 0 means "none" and gets no estimate.
  const estMarketing = isMissing(i.marketing) && dev > 0;
  const estServices = isMissing(i.services) && dev > 0;
  if (estMarketing || estServices) {
    const est = { note: ESTIMATE_NOTE };
    if (estMarketing) est.marketing = range(dev, ESTIMATE_SHARES.marketing);
    if (estServices) est.services = range(dev, ESTIMATE_SHARES.services);
    const part = (key) => (k) => (est[key] ? est[key][k] : 0);
    const totalAt = (k) => Math.round(total + part('marketing')(k) + part('services')(k));
    est.totalWithEstimates = { low: totalAt('low'), typical: totalAt('typical'), high: totalAt('high') };
    result.estimates = est;
  }
  return result;
}
