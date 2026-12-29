// Publishing break-even calculator: pure logic, no DOM.
// Used by resources/tools/publishing-break-even-calculator.html and by the AI connector.
// After a change here, raise the ?v= on that page's import: browsers and Cloudflare keep the old file for hours.

export const BREAK_EVEN_DEFAULTS = Object.freeze({
  srp: 0,
  platformShare: 0.70,
  regionalAdjuster: 0.80,
  licenseFeePct: 0,
  taxRetention: 0.90,
  returnRetention: 0.95,
  budget: 0,
});

const clamp01 = (v) => Math.max(0, Math.min(1, v));

// Same rule as the page's num(): non numeric input falls back to the default,
// negatives cannot occur (the page strips the minus sign), so floor at 0.
function num(v, def) {
  if (v === undefined || v === null || v === '') return def;
  const n = typeof v === 'number' ? v : parseFloat(String(v).replace(/[^0-9.]/g, ''));
  return Number.isNaN(n) ? def : Math.max(0, n);
}

/**
 * @param {object} i
 * @param {number} i.srp               Suggested retail price in USD.
 * @param {number} [i.platformShare]   Share the platform leaves to the seller, 0 to 1 (0.70 = 30% fee).
 * @param {number} [i.regionalAdjuster] Regional pricing and currency effect, 0 to 1.
 * @param {number} [i.licenseFeePct]   Publisher license fee in percent, 0 to 100.
 * @param {number} [i.taxRetention]    Share kept after sales tax and VAT, 0 to 1.
 * @param {number} [i.returnRetention] Share kept after refunds and chargebacks, 0 to 1.
 * @param {number} [i.budget]          Project budget to recoup in USD. 0 skips the unit counts.
 */
export function breakEven(i = {}) {
  const d = BREAK_EVEN_DEFAULTS;
  const srp = num(i.srp, d.srp);
  const adj = clamp01(num(i.regionalAdjuster, d.regionalAdjuster));
  const plat = clamp01(num(i.platformShare, d.platformShare));
  const tax = clamp01(num(i.taxRetention, d.taxRetention));
  const ret = clamp01(num(i.returnRetention, d.returnRetention));
  const lic = Math.max(0, Math.min(100, num(i.licenseFeePct, d.licenseFeePct)));
  const licMul = 1 - lic / 100;
  const budget = num(i.budget, d.budget);

  const net = srp * adj * plat * tax * ret * licMul;

  // Same order as the page's breakdown rows.
  const steps = [];
  let r = srp;                 steps.push({ label: 'SRP', value: r });
  r = r * plat;                steps.push({ label: `x platform ${plat.toFixed(2)}`, value: r });
  r = r * adj;                 steps.push({ label: `x regional ${adj.toFixed(2)}`, value: r });
  r = r * licMul;              steps.push({ label: `- license ${lic}%`, value: r });
  r = r * tax;                 steps.push({ label: `x tax ${tax.toFixed(2)}`, value: r });
  r = r * ret;                 steps.push({ label: `x return ${ret.toFixed(2)}`, value: r });

  const out = {
    inputs: { srp, platformShare: plat, regionalAdjuster: adj, licenseFeePct: lic, taxRetention: tax, returnRetention: ret, budget },
    netPerUnit: net,
    netPerUnitRounded: Math.round(net * 100) / 100,
    steps,
    unitsToRecoup: null,
  };

  if (budget > 0 && net > 0) {
    out.unitsToRecoup = {
      x1: Math.ceil(budget / net),
      x2: Math.ceil((budget * 2) / net),
      x3: Math.ceil((budget * 3) / net),
    };
  }
  return out;
}
