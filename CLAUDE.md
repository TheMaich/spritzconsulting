# spritzconsulting.com

Static site on GitHub Pages behind Cloudflare. The design system is `DESIGN.md`.

## Before any change to the website

1. Read `DESIGN.md`, above all **§7 Principles**: 20 design tips to follow and 20 AI slop indicators to avoid, with the decisions on where they clash with brand rules. §7 wins over older lines in `DESIGN.md`.
2. Check the change against every point in §7 that it touches. New work must not add a known break.
3. When you touch a part of the site listed under §7 "Known breaks", fix that break in the same change if it is small, or tell Michele it is there.
4. When a fix lands, remove its line from "Known breaks". When Michele makes a new design decision, write it into `DESIGN.md` in the same commit.

## Copy

- Plain English. No em dashes or en dashes.
- No verbless fragments or runs of two word sentences; no "real" as an intensifier, no "quiet" as a mood word.
- Every number on the site has a source.

## Checkout is frozen

The order flow works and is locked (9 Dec 2026). Do not edit `workers/checkout/` (worker.js, wrangler.toml, test.mjs), `assets/js/steam-order-modal.js`, or the checkout variables in the Cloudflare dashboard or Stripe, and do not run `wrangler deploy` for it, unless Michele asks for that exact change in chat. A related task (copy, design, SEO on the Steam Analysis page) is not permission. When he does ask: `node workers/checkout/test.mjs` must pass before the deploy (it pins the live Stripe ids), and `node workers/checkout/health.mjs` must pass right after it.
