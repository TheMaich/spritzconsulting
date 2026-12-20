// Every text size on the site is one of the six --fs- variables in assets/css/fonts.css (DESIGN.md §3).
// Run before every commit that touches a page or a stylesheet: node scripts/check-font-sizes.mjs
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const SKIP = /^(design-system|\.design-sync|docs|workers|shared|assets-raw)\/|_drafts|steam-order-modal\.css$/;   // the order window is frozen with the checkout
const OK = /^(var\(--(fs-(display|title|subtitle|body|label|caption)|tc-(name|role|q))\)|inherit)(\s*!important)?$/;
const HERO = /^clamp\(44px, (7\.4vw|min\(7\.4vw, calc\(21\.3vh - 89px\)\)), 112px\)$/;   // homepage headline, fitted to the window

const files = execFileSync('git', ['ls-files', '-co', '--exclude-standard', '*.html', 'assets/css/*.css'], { encoding: 'utf8' })
  .split('\n').filter((f) => f && !SKIP.test(f));
let bad = 0, seen = 0;
const report = (f, text, at, msg) => { bad++; console.log(`${f}:${text.slice(0, at).split('\n').length}  ${msg}`); };

for (const f of files) {
  let raw;
  try { raw = readFileSync(f, 'utf8'); } catch { continue; }                       // deleted in the working copy
  const text = raw.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '));   // comments out, line numbers kept
  for (const m of text.matchAll(/(?<![\w-])font-size\s*:\s*([^;}"']+)/g)) {
    const v = m[1].trim(); seen++;
    if (!OK.test(v) && !(f === 'index.html' && HERO.test(v))) report(f, text, m.index, `font-size: ${v}`);
  }
  for (const m of text.matchAll(/(?<![\w-])font\s*:\s*([^;}"']*\d(?:px|rem|em|vw|%)[^;}]*)/g)) {
    if (!/var\(--fs-/.test(m[1])) report(f, text, m.index, `font: ${m[1].trim()}`);
  }
  if (f !== 'assets/css/fonts.css') for (const m of text.matchAll(/--fs-(display|title|subtitle|body|label|caption)\s*:/g)) report(f, text, m.index, `${m[0]} redefined outside fonts.css`);
  if (/<style/.test(text) && /--fs-/.test(text) && !/assets\/css\/fonts\.css/.test(text)) report(f, text, 0, 'uses the sizes but does not link fonts.css');
}
console.log(bad ? `\n${bad} text size(s) off the scale. Use --fs-display, title, subtitle, body, label or caption.` : `OK: ${seen} text sizes in ${files.length} files, all on the six-size scale.`);
process.exit(bad ? 1 : 0);
