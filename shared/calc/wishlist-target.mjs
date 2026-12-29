// Steam wishlist target calculator: the Steam Sales Forecast run backwards. Pure logic, no DOM.
// Used by resources/tools/steam-wishlist-target-calculator.html and by the AI connector.
// The sales model is passed in: browsers load assets/js/steam-models.js as a plain script and cannot import it.
// After a change here, raise the ?v= on that page's import: browsers and Cloudflare keep the old file for hours.
// Sources (cited on the page): Chris Zukowski, How to Market a Game, launch data from
// 160 games (34 released 2020-22, 126 released 2023-25), Oct 2026; GameDiscoverCo, May 2026
// for the 1.68 gap between low and high wishlists-per-follower games.

// Cumulative copies sold per launch wishlist by months since release.
export const NEW_CURVE = Object.freeze({ 1: 0.22, 6: 0.43, 12: 0.70 }); // 2023-25 launches
export const OLD_CURVE = Object.freeze({ 1: 0.45, 6: 0.82, 12: 0.99 }); // 2020-22 launches
export const QUALITY_GAP = 1.68;

// Straight lines between the anchors; past 12 months hold month 12.
export function copiesPerWishlist(c, months) {
  if (months >= 12) return c[12];
  if (months <= 6) return c[1] + (c[6] - c[1]) * (months - 1) / 5;
  return c[6] + (c[12] - c[6]) * (months - 6) / 6;
}

// Copies sold by a given month: the forecast's Month 1 and Year One, joined in the shape of the 2023-25 curve.
export function copiesByMonth(SM, wishlists, price, months, launchType) {
  const f = SM.forecastSales({ wishlists, price, launchType });
  const progress = (copiesPerWishlist(NEW_CURVE, months) - NEW_CURVE[1]) / (NEW_CURVE[12] - NEW_CURVE[1]);
  return f.month1.base + (f.year1.base - f.month1.base) * progress;
}

function num(v, def) {
  if (v === undefined || v === null || v === '') return def;
  const n = typeof v === 'number' ? v : parseFloat(String(v).replace(/[^0-9.]/g, ''));
  return Number.isNaN(n) ? def : Math.max(0, n);
}

/**
 * @param {object} i
 * @param {number} i.unitsTarget         Copies the game must sell (for example the recoup target).
 * @param {number} [i.price]             Launch price in USD. Without it the rates for $10 or less apply.
 * @param {string} [i.launchType]        'ea' for Early Access, anything else is a full release.
 * @param {number} [i.months]            Months after launch to reach the target, default 5.
 * @param {number} [i.currentWishlists]  Wishlists the game has today. Ignored when prelaunch is true.
 * @param {boolean} [i.prelaunch]        True when the Steam page has no wishlists yet.
 * @param {object} SM                    assets/js/steam-models.js
 */
export function wishlistTarget(i, SM) {
  const unitsTarget = num(i.unitsTarget, 0);
  const price = num(i.price, 0);
  const launchType = i.launchType === 'ea' ? 'ea' : 'full';
  const months = Math.max(1, num(i.months, 5));
  const prelaunch = i.prelaunch === true;
  const current = prelaunch ? 0 : num(i.currentWishlists, 0);

  // Smallest whole wishlist count that reaches the target. The forecast never falls as wishlists rise.
  const reaches = (wl) => copiesByMonth(SM, wl, price, months, launchType) >= unitsTarget - 1e-6;
  let below = 0, typical = 0;
  if (unitsTarget > 0) {
    typical = 1;
    while (!reaches(typical)) { below = typical; typical *= 2; }
    while (typical - below > 1) {
      const mid = Math.floor((below + typical) / 2);
      if (reaches(mid)) typical = mid; else below = mid;
    }
  }
  const newRate = copiesPerWishlist(NEW_CURVE, months), oldRate = copiesPerWishlist(OLD_CURVE, months);

  let gap = null;
  if (prelaunch) {
    gap = { currentWishlists: 0, remaining: typical, reached: false };
  } else if (current > 0) {
    gap = current >= typical
      ? { currentWishlists: current, remaining: 0, reached: true }
      : { currentWishlists: current, remaining: Math.ceil(typical - current), reached: false };
  }

  return {
    inputs: { unitsTarget, price: price || null, launchType, months, currentWishlists: current, prelaunch },
    copiesPerWishlist: typical ? copiesByMonth(SM, typical, price, months, launchType) / typical : 0,
    wishlistsNeeded: {
      typical,
      strong: Math.ceil(typical / QUALITY_GAP),
      weak: Math.ceil(typical * QUALITY_GAP),
    },
    // 2020-22 releases sold more copies per wishlist: the target shrinks by the ratio of the two curves.
    olderCohort2020to22: { wishlistsNeeded: Math.ceil(typical * newRate / oldRate) },
    beyondCurve: months > 12,
    gap,
  };
}
