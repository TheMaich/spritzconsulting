# spritzconsulting.com

Static site on GitHub Pages behind Cloudflare. The design system is `DESIGN.md`.

## Before any change to the website

1. Read `DESIGN.md`, above all **§7 Principles**: 20 design tips to follow and 20 AI slop indicators to avoid, with the decisions on where they clash with brand rules. §7 wins over older lines in `DESIGN.md`.
2. Check the change against every point in §7 that it touches. New work must not add a known break.
3. When you touch a part of the site listed under §7 "Known breaks", fix that break in the same change if it is small, or tell Michele it is there.
4. When a fix lands, remove its line from "Known breaks". When Michele makes a new design decision, write it into `DESIGN.md` in the same commit.

## Text sizes: only these six

Default for every new page and every change (Michele, 20 Dec 2026). The sizes live at the top of `assets/css/fonts.css`; DESIGN.md §3 "The six sizes" has the values and what each is for.

| Variable | Desktop | Phone | Use |
|---|---|---|---|
| `--fs-display` | 96px | 48px | H1 only |
| `--fs-title` | 48px | 34px | section headings |
| `--fs-subtitle` | 28px | 24px | card and subsection headings |
| `--fs-body` | 18px | 18px | paragraphs, form fields, large buttons |
| `--fs-label` | 14px | 14px | nav, buttons, labels, tables |
| `--fs-caption` | 12px | 12px | fine print (not on the homepage) |

- Write `font-size: var(--fs-...)`, never a px, rem, em or `clamp()` size, and never add a seventh size. If text does not fit, change the copy, the spacing or the weight.
- A new page links `assets/css/fonts.css`, and loads `assets/css/site-base.css` and `assets/js/site-header.js` instead of pasting their code. Text drawn on a canvas is 12px or larger.
- Run `node scripts/check-font-sizes.mjs` before every commit that touches a page or a stylesheet. It must print OK.
- A different size needs Michele's yes in chat, and then goes into DESIGN.md and the script.

## Copy

- Plain English. No em dashes or en dashes.
- No verbless fragments or runs of two word sentences; no "real" as an intensifier, no "quiet" as a mood word.
- No balanced two-part sentences ("A looks X, but B does not", "A is X, the rest is Y"): they are used so much that they read as AI writing (Michele, 24 Dec 2026). Make one plain claim with a name, a number or an action. Swapping "and" for "but" does not fix one. When a contrast is the information, a plain "but" is fine; never join a contrast with "and".
- Every number on the site has a source.

## Checkout is frozen

The order flow works and is locked (9 Dec 2026). Do not edit `workers/checkout/` (worker.js, wrangler.toml, test.mjs), `assets/js/steam-order-modal.js`, or the checkout variables in the Cloudflare dashboard or Stripe, and do not run `wrangler deploy` for it, unless Michele asks for that exact change in chat. A related task (copy, design, SEO on the Steam Analysis page) is not permission. When he does ask: `node workers/checkout/test.mjs` must pass before the deploy (it pins the live Stripe ids), and `node workers/checkout/health.mjs` must pass right after it.
