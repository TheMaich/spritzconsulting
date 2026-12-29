// Steam wishlist target calculator: pure logic, no DOM.
// Used by resources/tools/steam-wishlist-target-calculator.html and by the AI connector.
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

function num(v, def) {
  if (v === undefined || v === null || v === '') return def;
  const n = typeof v === 'number' ? v : parseFloat(String(v).replace(/[^0-9.]/g, ''));
  return Number.isNaN(n) ? def : Math.max(0, n);
}

/**
 * @param {object} i
 * @param {number} i.unitsTarget         Copies the game must sell (for example the recoup target).
 * @param {number} [i.months]            Months after launch to reach the target, default 5.
 * @param {number} [i.currentWishlists]  Wishlists the game has today. Ignored when prelaunch is true.
 * @param {boolean} [i.prelaunch]        True when the Steam page has no wishlists yet.
 */
export function wishlistTarget(i = {}) {
  const unitsTarget = num(i.unitsTarget, 0);
  const months = Math.max(1, num(i.months, 5));
  const prelaunch = i.prelaunch === true;
  const current = prelaunch ? 0 : num(i.currentWishlists, 0);

  const rate = copiesPerWishlist(NEW_CURVE, months);
  const typical = unitsTarget / rate;
  const strong = typical / QUALITY_GAP;
  const weak = typical * QUALITY_GAP;
  const oldRate = copiesPerWishlist(OLD_CURVE, months);
  const oldCohort = unitsTarget / oldRate;

  let gap = null;
  if (prelaunch) {
    gap = { currentWishlists: 0, remaining: Math.ceil(typical), reached: false };
  } else if (current > 0) {
    gap = current >= typical
      ? { currentWishlists: current, remaining: 0, reached: true }
      : { currentWishlists: current, remaining: Math.ceil(typical - current), reached: false };
  }

  return {
    inputs: { unitsTarget, months, currentWishlists: current, prelaunch },
    copiesPerWishlist: rate,
    // The page shows whole wishlists rounded up.
    wishlistsNeeded: {
      typical: Math.ceil(typical),
      strong: Math.ceil(strong),
      weak: Math.ceil(weak),
    },
    olderCohort2020to22: { copiesPerWishlist: oldRate, wishlistsNeeded: Math.ceil(oldCohort) },
    beyondCurve: months > 12,
    gap,
  };
}
