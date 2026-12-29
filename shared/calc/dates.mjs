// Date helpers shared by the schedule calculators. All dates are UTC midnight so a
// schedule does not depend on the time zone of the machine that runs it.
// shortcut: imported without a ?v=, so a change to an existing export here needs a new file name.

export const DAY = 86400000;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// 'YYYY-MM-DD' to a UTC Date, or null when the string is not a real calendar date.
export function parseISODate(s) {
  if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return null;
  const [y, m, d] = s.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) return null;
  return dt;
}

export function todayUTC(now = new Date()) {
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
}

export const addDays = (d, n) => new Date(d.getTime() + n * DAY);
export const daysBetween = (a, b) => Math.round((b.getTime() - a.getTime()) / DAY);

export function iso(d) {
  const p = (n) => (n < 10 ? '0' + n : '' + n);
  return d.getUTCFullYear() + '-' + p(d.getUTCMonth() + 1) + '-' + p(d.getUTCDate());
}
// Same text as the pages: "Mar 5, 2027".
export const fmt = (d) => MONTHS[d.getUTCMonth()] + ' ' + d.getUTCDate() + ', ' + d.getUTCFullYear();
export const isWeekend = (d) => d.getUTCDay() === 0 || d.getUTCDay() === 6;

// End-of-year freeze, 20 Dec to 10 Jan, any year. Same window on all three planner pages.
export function isHolidayFreeze(d) {
  const m = d.getUTCMonth(), day = d.getUTCDate();
  return (m === 11 && day >= 20) || (m === 0 && day <= 10);
}
