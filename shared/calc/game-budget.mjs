// Game budget calculator: pure logic, no DOM.
// Mirrors calculate() in resources/tools/game-budget-calculator.html.

function readNum(v) {
  if (v === undefined || v === null || v === '') return 0;
  const n = typeof v === 'number' ? v : parseFloat(String(v).replace(/[^0-9.]/g, ''));
  return Math.max(0, n || 0);
}

/**
 * @param {object} i
 * @param {number} i.devBudget    Development budget in USD.
 * @param {number} [i.markupPct]  Publisher markup on development, in percent (the page offers 0 to 15).
 * @param {number} [i.marketing]  Marketing budget in USD.
 * @param {number} [i.services]   Services budget (QA, localization, ports and so on) in USD.
 */
export function gameBudget(i = {}) {
  const dev = readNum(i.devBudget);
  const markupPct = readNum(i.markupPct);
  const marketing = readNum(i.marketing);
  const services = readNum(i.services);

  const markupAmount = dev * (markupPct / 100);
  const total = dev + markupAmount + marketing + services;

  return {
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
}
