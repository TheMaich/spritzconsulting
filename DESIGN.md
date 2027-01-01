---
name: Spritz Consulting
description: Production & publishing consultancy for indie games — editorial-typographic site with mustard signature.
colors:
  paper: "#0A0B0E"
  paper-2: "#12141A"
  paper-3: "#1A1D25"
  ink: "#ECEFF6"
  ink-2: "#8E95A4"
  ink-3: "#5C6272"
  rule: "#262A33"
  rule-soft: "#1C1F27"
  clay: "#E5B415"
  clay-deep: "#C4970A"
  clay-soft: "#2A1F05"
  accent-2: "#FF2EC8"
  danger: "#FF2EC8"
  success: "#62C28A"
  err-bg: "#2A1020"
  portrait-bg: "#E5B415"
  paper-light: "#F2F4F8"
  paper-2-light: "#E7EAF1"
  paper-3-light: "#FAFBFD"
  ink-light: "#0A0B0E"
  ink-2-light: "#4A4E58"
  ink-3-light: "#5F6168"
  rule-light: "#CDD2DC"
  rule-soft-light: "#DBDFE7"
  clay-light: "#8A6600"
  clay-deep-light: "#6B5000"
  clay-soft-light: "#F3E4A8"
  accent-2-light: "#BE1383"
typography:
  display:
    fontFamily: "Familjen Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "96px"
    fontWeight: 400
    lineHeight: 0.94
    letterSpacing: "-0.06em"
    fontVariation: "normal"
  headline:
    fontFamily: "Familjen Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "48px"
    fontWeight: 400
    lineHeight: 1.0
    letterSpacing: "-0.055em"
    fontVariation: "normal"
  title:
    fontFamily: "Familjen Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "28px"
    fontWeight: 500
    lineHeight: 1.15
    letterSpacing: "-0.04em"
    fontVariation: "normal"
  body:
    fontFamily: "Lato, -apple-system, BlinkMacSystemFont, Segoe UI Variable Text, system-ui, sans-serif"
    fontSize: "18px"
    fontWeight: 400
    lineHeight: 1.55
    letterSpacing: "normal"
  body-article:
    fontFamily: "Lato, -apple-system, BlinkMacSystemFont, system-ui, sans-serif"
    fontSize: "18px"
    fontWeight: 400
    lineHeight: 1.78
    letterSpacing: "normal"
  label:
    fontFamily: "Sofia Sans Extra Condensed, Arial Narrow, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1
    letterSpacing: "0.065em"
  meta:
    fontFamily: "Sofia Sans Extra Condensed, Arial Narrow, sans-serif"
    fontSize: "12px"
    fontWeight: 400
    lineHeight: 1
    letterSpacing: "0.125em"
rounded:
  xs: "4px"
  sm: "6px"
  md: "8px"
  card: "12px"
  card-lg: "14px"
  card-xl: "16px"
  panel: "18px"
  pill: "999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "28px"
  xl: "44px"
  section: "clamp(80px, 12vw, 160px)"
  wrap-inline: "clamp(20px, 4vw, 56px)"
  wrap-max: "1280px"
  article-max: "860px"
  calc-max: "1180px"
components:
  button-primary:
    backgroundColor: "{colors.clay}"
    textColor: "{colors.paper}"
    rounded: "{rounded.pill}"
    padding: "14px 22px"
  button-primary-hover:
    backgroundColor: "{colors.clay-deep}"
    textColor: "{colors.paper}"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "14px 22px"
  nav-link:
    backgroundColor: "transparent"
    textColor: "{colors.ink-2}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "8px 14px"
  nav-link-active:
    backgroundColor: "{colors.clay}"
    textColor: "{colors.paper}"
  preset-btn:
    backgroundColor: "{colors.paper-3}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "10px 18px"
  preset-btn-active:
    backgroundColor: "{colors.clay}"
    textColor: "{colors.paper}"
  input:
    backgroundColor: "{colors.paper-2}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "14px 16px"
  card-panel:
    backgroundColor: "{colors.paper-3}"
    textColor: "{colors.ink}"
    rounded: "{rounded.panel}"
    padding: "28px"
  card-result:
    backgroundColor: "{colors.paper-2}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card-lg}"
    padding: "32px"
  card-tldr:
    backgroundColor: "{colors.paper-2}"
    textColor: "{colors.ink-2}"
    rounded: "{rounded.card-lg}"
    padding: "32px 34px"
  card-cta:
    backgroundColor: "{colors.paper-2}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card-xl}"
    padding: "48px"
  chip-filter:
    backgroundColor: "{colors.paper-3}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "13px 48px"
  chip-filter-active:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
  checkbox-row:
    backgroundColor: "transparent"
    textColor: "{colors.ink-2}"
  checkbox-row-hover:
    textColor: "{colors.ink}"
  checkbox-boxed:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink-2}"
    rounded: "{rounded.card}"
    padding: "12px 14px"
  checkbox-boxed-checked:
    textColor: "{colors.ink}"
  switch-off:
    backgroundColor: "{colors.paper-3}"
    rounded: "{rounded.pill}"
  switch-on:
    backgroundColor: "{colors.clay}"
    textColor: "{colors.paper}"
    rounded: "{rounded.pill}"
  toggle-pill:
    backgroundColor: "{colors.paper-3}"
    textColor: "{colors.ink-3}"
    rounded: "{rounded.pill}"
    padding: "6px 12px"
  toggle-pill-active:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
---

# Design System: Spritz Consulting

## 1. Overview

**Creative North Star: "The Production-Side Editorial"**

Voice of a producer who's also a typesetter. The site reads like a printed dossier — generous serif display, tabular monospace tickers, body in a system sans. Near-black surface lit from behind by a slow mustard aurora and a permanent 5% grain, signaling craft over template. The mustard (`#E5B415`) is the same hue as the founder's portrait backdrop, so the brand color is photographic in origin, not arbitrary.

Density is editorial, not SaaS. Headlines breathe at 96px, articles cap at 860px, body holds 65–75ch. Cards exist but are reserved for genuine containers (hero deck, result panel, TL;DR, CTA, calculator input groups); the resources list is a flat divided list, not a grid of icon-tiles. Magenta (`#FF2EC8`) is present but rare — kicker accents in light theme, danger states only.

Rejects: SaaS gradient buttons; navy-and-cyan B2B template; glassmorphism beyond the header backdrop-filter; neon-on-black "fintech for crypto" vibes; gradient text; identical icon-tile card grids; nested cards.

**Key Characteristics:**
- Tinted near-black `#0A0B0E` (paper) tilted toward warm-cool, never `#000`.
- Single saturated accent — clay mustard `#E5B415`. Touches: dot pulse, headline `<em>`, button primary, scrollbar thumb, focus ring, aurora wash.
- Three families: Familjen Grotesk (display, variable wght), Lato (body, self-hosted in assets/fonts, no request to Google), Sofia Sans Extra Condensed 600 (mono/label uppercase). The wordmark uses Familjen Grotesk 500 (the display face).
- Pill radius (999px) for interactive; 8–18px for panels; 4px focus.
- Theme-paired: dark mustard-on-near-black; light deep-mustard-on-cool-off-white. Magenta promoted to kicker accents in light.

## 2. Colors: The Mustard-on-Coal Palette

The system runs on a single saturated brand color against a tinted near-black or cool off-white. Primary carries identity; magenta carries danger and one light-theme expression; neutrals tilt warm.

### Primary
- **Clay Mustard** (`#E5B415`, deep `#C4970A`, soft wash `#2A1F05`): brand signature — primary button fill, headline emphasis (upright), kicker bar, scrollbar thumb, focus outline, aurora gradient, link hover. In light theme, deepens to `#8A6600` for legibility on the off-white.

### Secondary
- **Magenta** (`#FF2EC8` dark / `#BE1383` light): danger state, form errors, and (light-theme only) kicker bar + numeral accent. Never a decorative accent — semantic role only. One more semantic use: the line through a cancelled list price on the Steam Analysis tier cards during a discount.

### Tertiary
- **Success Green** (`#62C28A` dark / `#1F6B3D` light): form confirmation only. Not used decoratively.

### Neutral (Dark, default)
- **Paper** (`#0A0B0E`): page background. Cool near-black, not `#000`.
- **Paper-2** (`#12141A`): card surfaces, TL;DR, CTA card, result card base.
- **Paper-3** (`#1A1D25`): elevated controls — toggles, input prefix chips, hero-right panel.
- **Ink** (`#ECEFF6`): primary text, headlines.
- **Ink-2** (`#8E95A4`): body prose, secondary text, descriptions.
- **Ink-3** (`#5C6272`): meta, captions, disabled state.
- **Rule** (`#262A33`) / **Rule-soft** (`#1C1F27`): dividers, card borders.

### Neutral (Light)
- **Paper** (`#F2F4F8`): cool off-white tinted toward the dark theme's blue-grays, not white and not cream.
- **Paper-3** (`#FAFBFD`): elevated controls.
- **Ink** (`#0A0B0E`): primary text.
- **Rule** (`#CDD2DC`): dividers.

### Named Rules

**The One Mustard Rule.** Clay is the only chromatic accent on any screen unless the role is semantic (danger = magenta, success = green). If something needs to "pop" but isn't a CTA, the answer is weight or scale, not a second color.

**The Photographic-Origin Rule.** `--portrait-bg: #E5B415` is theme-invariant. The brand color is locked to the portrait's actual backdrop. Don't theme-shift it for variety.

**The Tinted-Black Rule.** Never `#000`, never `#fff`. Paper is always tilted toward the brand hue (blue-tinted coal in dark, cool off-white in light).

## 3. Typography

**Display Font:** Familjen Grotesk (variable, `wght` 400–700, real italic), self-hosted, `size-adjust: 105.6%` so its x-height matches the 0.528em of the Bricolage Grotesque it replaced.
**Body Font:** Lato (self-hosted in assets/fonts, no request to Google; system stack as fallback chain). Static cuts 300/400/700/900 + 400/700 italic — Lato has no 500 or 600, so those weights resolve to 400 and 700.
**Label/Mono Font:** Sofia Sans Extra Condensed 600 (condensed sans, used as monospace-role), self-hosted, one weight for every requested weight, `size-adjust: 106.9%` so its cap height matches the 0.70em of the Bebas Neue it replaced.
**Wordmark Font:** Familjen Grotesk 500, the display face ("Spritz Display"); no separate font file. The logo looks the same on every page (Michele, 20 Dec 2026): its whole style, `--fs-body` size included, is in `assets/css/fonts.css` and nowhere else. Never style `.wordmark` in a page.

**Character:** Editorial pairing — a characterful grotesque for display does the heavy expression, Lato keeps body warm and legible, Sofia Sans Extra Condensed does meta/labels/numerals at small sizes with tight uppercase. Sofia is "mono" by role (tickers, kickers, nav, meta) even though it's a condensed sans — chosen for editorial weight, not for monospace fidelity.

### The six sizes (decision 20 Dec 2026)

The whole site uses six text sizes, defined once as variables at the top of `assets/css/fonts.css`. Every `font-size` on every page is one of them. This is the default for every new page and change, and `node scripts/check-font-sizes.mjs` checks it. Never write a px, rem, em or `clamp()` text size in a page, and never add a seventh size: show hierarchy with weight, colour and spacing. This wins over any older size in this file.

| Variable | 1200px and wider | 768 to 1199px | Phones | Use |
|---|---|---|---|---|
| `--fs-display` | 96px | 72px | 48px | H1 of a page, nothing else |
| `--fs-title` | 48px | 48px | 34px | section headings, article H2, the one large result of a calculator, the footer line |
| `--fs-subtitle` | 28px | 28px | 24px | card and subsection headings, field names in calculators, FAQ questions, secondary figures |
| `--fs-body` | 18px | 18px | 18px | paragraphs, article intros, form fields, large call-to-action buttons |
| `--fs-label` | 14px | 14px | 14px | nav, buttons, labels, table text, helper text |
| `--fs-caption` | 12px | 12px | 12px | footnotes, dates, fine print |

Exceptions: the homepage headline is fitted to the window (48 to 96px, §7 "Homepage text sizes"), the homepage has no caption text (its floor is 14px), and the Steam order window keeps its own sizes because the checkout is frozen. Text drawn on a chart canvas uses 12px.

### Hierarchy
- **Display** (Familjen 400, `--fs-display`, lh 0.94, ls -0.06em): hero H1. The emphasized phrase is set upright in clay.
- **Headline** (Familjen 400, `--fs-title`, lh 1.0, ls -0.055em): section headings.
- **Article H1** (Familjen 400, `--fs-display`, lh 0.94, ls -0.06em): the H1 of every inner page, `/steam-analysis/` included. Decision 12 Dec 2026: every H1 uses the homepage hero style (Familjen 400, opsz 96, lh 0.94, ls -0.06em); at the same size (only the homepage hero is fitted to the window). This is the default for any new H1: never set an H1 to weight 600 or the old lh 1.02 again. No page is zoomed, so the same size renders the same everywhere.
- **Article H2** (Familjen 600, `--fs-title`, lh 1.12, ls -0.05em): top border-rule above, no number.
- **Subtitle** (Familjen 500, `--fs-subtitle`, lh 1.15, ls -0.04em): resource card title, calculator input label.
- **Deck/Lede** (Familjen 500, `--fs-body`, lh 1.5, ls -0.04em): article deck under H1, with bottom rule.
- **Body** (Lato 400, `--fs-body`, lh 1.55): default site copy.
- **Body Article** (Lato 400, `--fs-body`, lh 1.78): long-form article prose, looser for read-through.
- **Label** (Sofia XCond 400, `--fs-label`, ls 0.065em, UPPERCASE): nav, kickers, button text, preset chips.
- **Meta** (Sofia XCond 400, `--fs-caption`, ls 0.125em, UPPERCASE): byline, footer, breakdown rows, category tags.

### Named Rules

**The Upright-Clay Rule.** Clay emphasis is upright. `em` in headlines and in body copy takes `color: var(--clay)` and `font-style: normal`, never an italic. The one exception is the tier name in the Steam Analysis tier cards on `/steam-analysis/`, which stays a clay italic. Do not add italics anywhere else.

**No-Counter Rule.** Headings carry no numbers: no `01` `02` counters above H2s, no numbered nav links (removed by 1 Dec 2026, see §7 slop 9).

**The Op-Size Rule.** Familjen Grotesk has no `opsz` axis, so neither display sizes nor the wordmark need `font-variation-settings`.

**The Mono-For-Numbers Rule.** Any numeric value rendered in chrome (breakdown rows, calc result, prices) uses `font-variant-numeric: tabular-nums`.

**The Five-Sizes Rule (homepage, 13 Dec 2026).** The homepage shows at most five text sizes on screen: 96px (hero headline), 48px (section titles, footer line), 28px (card titles, FAQ questions, numbers, names), 18px (body, intros, buttons) and 14px (nav, labels, small print; the smallest homepage text). These are the site's six sizes without caption, and phones use the phone values (48, 34, 24, 18, 14). New homepage text uses one of these steps; never add a sixth size. `assets/js/type-steps.js` snaps every text to its nearest step on screen, zoomed sections included, so a CSS size only picks the step. Dialogs and `data-ts-skip` elements are exempt. Details in §7 "Homepage text sizes".

**The Label-Caps Rule.** Everything set in --mono is uppercase. Sofia Sans has lowercase glyphs (Bebas Neue had none), so every rule that sets font-family: var(--mono) also sets text-transform: uppercase; the form fields use --mono-data and keep the case the visitor types.

## 4. Elevation

Flat by default. Surfaces are tonal — paper, paper-2, paper-3 stack three near-black tones with no separating shadows. Depth comes from value contrast and 1px rules, not blur.

Shadows appear in three places only: (a) hero-right panel and primary button get a subtle grounded glow tinted in clay, (b) calc-result lifts with a clay-tinted ambient drop, (c) CTA card lifts a tinted glow on hover. The site uses ambient grain (5% noise overlay, blend-mode `screen` dark / `multiply` light) and two slow drifting aurora blobs (mustard radial gradients, 34s + 44s alternating) as continuous atmosphere — both are pinned `position: fixed`, animation pauses on tab hide.

### Shadow Vocabulary
- **shadow-sm** (`0 1px 0 rgba(0,0,0,0.55), 0 2px 8px -2px rgba(229,180,21,0.22)`): primary button at rest. The 1px black hairline grounds; the clay glow signals the brand color the button is.
- **shadow-md** (`0 1px 0 rgba(0,0,0,0.55), 0 20px 50px -20px rgba(229,180,21,0.26)`): hero-right panel, deck cards. Long soft clay drop.
- **calc-result inner+drop** (`inset 0 1px 0 + 0 24px 60px -32px` both clay-tinted): result panel gets an inner highlight and a falloff drop.
- **cta-card hover** (`0 0 0 1px + 0 8px 32px -8px` clay-tinted): CTA card lifts on hover only, never at rest.

### Named Rules

**The Flat-At-Rest Rule.** Cards, inputs, list items, filter chips are all flat at rest. Shadows respond to state (primary CTA, result reveal, hover) — never decorative.

**The Clay-Tinted-Shadow Rule.** Every shadow that exists is tinted with the brand mustard at low alpha. No neutral grey shadows. The shadow IS the brand color leaking through.

**The Ambient-Atmosphere Rule.** Grain and aurora are always-on but barely-on (`opacity: 0.05` / `0.42`). They produce a "this is a printed thing photographed slightly out of focus" feel without crossing into theme.

## 5. Components

### Buttons
- **Shape:** pill (radius 999px) for `.btn`, `.preset-btn`, `.res-cta`, `.calc-handoff-btn`.
- **Primary** (`btn-primary`): clay fill, paper text, `padding: 14px 22px`, `shadow-sm`. Hover → `clay-deep`, no shadow change. Right-arrow icon translates 3px on hover via `.arrow` span (retiring, see §7 slop 1: no new arrows).
- **Ghost** (`btn-ghost`): transparent fill, `1px solid rule`, ink text. Hover → border becomes clay, text becomes clay.
- **Preset chip** (`.preset-btn`): paper-3 fill, rule border, ink text, mono label. Hover → border 70%-mix clay, bg 8%-mix clay, text clay. Active → clay fill, paper text.
- **CTA on resource card** (`.res-cta`): clay pill, paper text, has magnetic translate(`--mx`, `--my`) on parent hover (JS sets vars), reduced-motion disables.

### Filter Chips
- **Container** (`.res-filters`): rule-bordered pill bar, paper-3 fill, 5px inner padding, holds chip group as a segmented control.
- **Chip** (`.res-filter-btn`): pill, `12px 22px` (side padding about 1.8 times the vertical, §7 tip 13; was `13px 48px` until 5 Dec 2026), weight 600, `--fs-body` (`--fs-label` on phones). Default — transparent fill, rule border, ink text. Hover → border `ink-3`. Active → ink fill, paper text, ink border.
- Mobile (`<768px`): chips flex to fill row, padding shrinks to `12px 16px`.

### Cards / Containers
- **Hero-right panel:** rule border, paper-3 fill, `border-radius: 18px`, `padding: 28px`, `shadow-md`. Deck cards inside tilt ±1.6° at rest, slide-and-blur out of focus when inactive.
- **TL;DR card:** paper-2 fill, rule border, radius 14px, `padding: 32px 34px`. Label is a clay pill with paper text, 12px Sofia XCond, ls 0.145em. List items get a clay `·` bullet.
- **CTA card:** paper-2 fill, rule border, radius 16px, `padding: 48px`. `::before` adds a soft clay radial wash at 100% 50%. Hover scales 1.025, clay-mix border, clay-tinted box-shadow; `::after` gradient frame fades in. The whole card is the hover target. (Single-column on mobile.)
- **Resource card (`.res-card`):** flat divided row, `border-bottom: 1px solid rule`, 56px icon column + 1fr body, CTA pill on the right. Hover bg → 4%-mix clay tint, title color → clay, icon → clay-deep. Below 768px the icon is hidden and the row stacks.
- **Topic card (`.topic-card`):** a link card that jumps to an H2 group on a long reference page, so the page opens on a few groups instead of a long list of single items. Paper-2 fill, rule border, radius 14px, `shadow-sm`, `padding: 22px 24px`; title in `--serif` `--fs-subtitle`, one-sentence description in `ink-2`, term count as a `--mono` label at the bottom. Hover: clay-mix border, 4% clay tint, `shadow-md`, title turns clay. Two columns, one below 640px; no icons. Used on `/resources/publishing-deal-glossary.html` (decision 6 Dec 2026, Michele).
- **Icon (`.res-icon`):** no box. A 44px slot holds a 36px clay line icon at 1.75 stroke-width. Each tool has its own icon; articles share a document icon and decks a screen icon, so the icon tells the type (decision 5 Dec 2026).

### Inputs
- **Wrap** (`.calc-input-wrap`): paper-2 fill, rule border, radius 8px, overflow hidden so the prefix/suffix chips read as integral parts. Focus-within → clay border.
- **Prefix/Suffix** (`.calc-currency`, `.calc-suffix`): paper-3 fill, ink-3 mono text, `padding: 14px 16px`, divided by 1px rule line.
- **Input** (`.calc-input`): transparent fill, ink text, Lato `--fs-body`, padding `14px 16px`. Webkit spinners dimmed to opacity 0.3. Wheel-blur on number inputs (JS) to prevent scroll-jumping values.

### Checkbox
- **Control:** the native `<input type="checkbox">`, never a custom replacement. `accent-color: clay`, 17px, `cursor: pointer`.
- **Row** (`.om-chk`): flex, 10px gap, `ink-2` text. Hover → text `ink`, 180ms on `ease-default`. The whole label is the hit area.
- **Pressed** (`:active` on the input): `transform: scale(0.94)`, 180ms on `ease-default`.
- **Boxed row** (`.om-express`, a choice with a price): `paper` fill, rule border, radius 12px, `padding: 12px 14px`. Hover → border 45%-mix clay. On → clay border, `ink` text. Its control is the Switch below.
- **Invalid:** `2px` danger outline with a 2px offset, same as inputs.
- **Reduced motion:** under `prefers-reduced-motion: reduce` the transitions and the `:active` scale are removed. State is still shown by colour and border.

### Switch
- **Control:** a native `<input type="checkbox" role="switch">` with `appearance: none`, drawn as a pill track and a round knob. It keeps keyboard (Space), label click and screen reader state without extra script.
- **Size:** 46px by 28px, pill radius, 1px rule border. The knob is 22px with a 2px inset.
- **Off:** the track is a quiet 16%-mix of `ink` over `paper`, the knob is `ink`.
- **On:** the track is `clay` with a clay border, the knob is `paper` and slides 18px right. This is the clay fill with paper text pairing the buttons use.
- **Motion:** track colour, border and knob slide take 180ms on `ease-default`. `:active` scales the whole switch to 0.94.
- **Focus:** a 2px clay outline with a 2px offset. Disabled: 45% opacity, not-allowed cursor.
- **Reduced motion:** under `prefers-reduced-motion: reduce` the transitions and the `:active` scale are removed; the on state still shows by colour and knob position.
- **Use:** one boolean choice with a price attached, such as Express delivery. For a plain yes or no inside a sentence, use the Checkbox.

### Tier Card
- **Source:** `assets/css/steam-tier-card.css`, loaded by `/steam-analysis/` and by the homepage. The two pages show the same card. Change the stylesheet, never a copy of the rules.
- **Surface** (`.sa-tier`): `paper-3` fill with a 12% clay glow in the top right corner, rule border, radius 18px, `shadow-md`, padding `28px 26px 52px`. The extra bottom padding keeps the three buttons aligned.
- **Title** (`h3`): serif 500, opsz 72, centred. The tier name is a clay italic and the word "Analysis" stays `ink`.
- **Price** (`.sa-price`): serif amounts in one line, `EUR / USD / GBP`, separated by a faint slash. A rule line closes the block. The amounts are information only. Stripe shows the buyer's currency at checkout.
- **Hover and focus:** the card scales to 1.03 over 350ms, the border mixes 35% clay and a clay glow appears. The feature list blurs to 6% opacity and the "Made for" panel (`.sa-for`) fades in over it. Keyboard focus inside the card does the same.
- **Touch screens** (`hover: none`): the panel is always visible above the list and the list does not blur.
- **Highlighted tier:** `.sa-tier.pick` (Indie) keeps a constant clay border and glow.
- **Solo Dev:** `.sa-limit` shows the cap of three analyses.
- **Ladder (decision 14 Dec 2026):** the Indie and Publisher cards list only what they add over the tier before them, under a lead line (`.sa-lead`: "Everything in Solo Dev, plus:", "All the Indie's data and page review, plus:"). The lead heads the list (Michele, 14 Dec 2026, after a muted first version was too easy to skip): serif 600 at 18px in `ink`, a rule line under it, and the earlier tier's name in the clay italic of the card titles (`.sa-lead em`, the same documented exception as the tier name in the title). Never an uppercase label, a pill, a box or a coloured border. It dims with the list on hover and hides with it when the phone deck shows the "Made for" note. Never write "Everything in Indie" on the Publisher card: the Publisher deck has no SWOT.
- **Button** (`.sa-tier .sa-buy`): decision 12 Dec 2026, the three tier buttons are the same: filled clay with the Arrow Fill hover (see Arrow Fill Button). The order popup's submit also has `.sa-buy` but sits outside the cards, so it keeps its own look (checkout is frozen).
- **Order:** the button carries `data-order="free|standard|premium"` and opens the Order modal below, on any page that loads the modal files. The `href` is the fallback when the script does not run. On the homepage it points to `/steam-analysis/?tier=free|standard|premium`.
- **Reveal:** the card sits inside an element with `data-reveal`, so it fades up on scroll like every other section.
- **Reduced motion:** the scale, the fades and the button lift are removed. The panel still shows on hover and focus.
- **Load order:** the stylesheet goes after the page's `.btn` rule. `.sa-buy` overrides the border and colour of `.btn` by source order.

### Order Modal
- **Source:** `assets/css/steam-order-modal.css` and `assets/js/steam-order-modal.js`, loaded by `/steam-analysis/` and by the homepage. The script builds the `<dialog id="order-modal">` itself, so a page needs only the two files, the Tier Card stylesheet, and buttons with `data-order="free|standard|premium"`.
- **Surface** (`.sa-modal`): `paper-3` fill, rule border, radius 22px, `min(560px, 100vw - 32px)` wide, the same clay glow as the card in the top right corner. The backdrop blurs the page by 6px.
- **Open and close:** on desktop the tier card flips and warps into the modal and back. The turn overshoots 185 degrees and settles at 180, with a press-in beforehand and a clay glow ring. Phones and reduced motion get a plain 280ms fade. A trigger outside a tier card (the homepage "Request a free analysis" button) opens with the same fade; the homepage Steam Analysis section closes it with `om-in` played backwards (280ms, `--ease`) from a small script inside the section, because the modal files are frozen.
- **Fields:** Steam link and email for every tier. Indie adds one optional note. Publisher adds an optional wishlist count and the same note. What used to be separate optional fields (release quarter, wishlists, planned price) is now a hint inside the note's placeholder, so the form stays short: the Indie hint names release, wishlists and planned price; the Publisher hint names release and planned price, because it has its own wishlist field. The form follows the Inputs, Checkbox and Switch entries.
- **Price and Express:** the amounts come from `/api/order/config` and show in the three currencies. The Express row shows only when every currency has an amount.
- **Errors:** an invalid field gets the `danger` colour. The modal shakes like a damped spring and pulses a `danger` ring twice. Reduced motion keeps the pulse and drops the shake.
- **Needs:** the tokens, `.kicker`, `.btn` and `--danger`. Load it after the Tier Card stylesheet.

### Tier Deck
- **Source:** `assets/css/steam-tier-deck.css` and `assets/js/steam-tier-deck.js`, loaded by `/steam-analysis/` after the Tier Card stylesheet. They turn the three tier cards into the same deck the homepage testimonial cards use on the phone (`assets/css/testi-cards.css`, `assets/js/testi-cards.js`).
- **Markup:** `<div class="sd-wrap">` around the `.sa-tiers` grid, then `<div class="sd-controls">` with `[data-sd-prev]`, `.sd-dots` and `[data-sd-next]`. Reuse it on the homepage with the same markup.
- **Wide screens (901px and up):** nothing runs. The three cards sit side by side as before.
- **Phone (900px and narrower):** a straight stack. The two cards behind step up and to the right by 14px (`--sd-dx`, `--sd-dy`) inside the side gutters, and the card in front is the only one that can be tapped. All three cards take the height of the tallest. Below 768px that is about 530px, the size of the homepage service cards, so a whole card fits an iPhone screen under the header (Michele, 16 Dec 2026): the padding is tighter and almost every list item is one line. `.sa-x` marks the words phones leave out and `.sa-s` a shorter wording shown only there; wider screens keep the full text. A new or longer item needs its short version too. Next arrow, previous arrow, the dots and a swipe move the deck; the front card leaves to the left in 180ms.
- **What a deck card shows:** always the name, the price, the feature list and the buy button. A tap on the card body or the dashed hint row ("Tap the card to see who it's for") swaps the list for the "Made for" paragraph; a second tap or a deck move swaps it back.
- **Autoplay:** off (`AUTO = 0` in the script). The cards are tall and hold prices, so they wait for the reader. Set `AUTO` to a number of seconds to get the testimonial behaviour; it then pauses for hover, focus, an open order window, a hidden tab or the section off screen.
- **Reduced motion:** no animation; the arrows still work.
- **Without the script:** a row the reader scrolls.

### Sample Gallery
- **Source:** `assets/css/steam-sample-gallery.css` and `assets/js/steam-sample-gallery.js`, used by the `#sample` section of `/steam-analysis/`, right under the tier cards. It shows ten slides of a real deck.
- **Surface** (`.sa-gallery`): none. There is no frame and no fill, so the slides sit straight on the page and cast their own `shadow-md`. Each slide has a rule border and radius 12px. On phones the strip runs to both screen edges, so no shadow is cut off.
- **Desktop:** the slides overlap in a tilted fan (`perspective(5000px) rotateY(-45deg)`), each at `clamp(13rem, 22vw, 20rem)` wide and showing its right 20%. The middle slide stands highest and the lift falls by 20px per step toward the edges. Hover or focus brings one slide to the front, lifts it by 130px, straightens it and grows it by 1.5 (`--hs`), and drops the others to the baseline, in 250ms. The list item holds the hover and the slide inside it moves, so the lifted slide never leaves the pointer. A slide near either end of the fan also shifts sideways, by exactly as much as it needs, so that it stays inside the gallery and inside the screen on 16:9 displays from 1024 to 1920 px wide.
- **Entrance:** when the gallery reveals, the slides rise 200px with a 50ms stagger.
- **Phone:** a looping strip at 40s per round. It pauses on touch, hover and focus. The copy that makes the loop is hidden from assistive technology, and it is made only when the gallery is about to come into view.
- **Images:** WebP slides, 960 by 540, with set dimensions, `loading="lazy"` and `fetchpriority="low"`. The slides are for looking at only: they are not links and there is no full size viewer.
- **Reduced motion:** no loop, no entrance and no lift. The strip is a plain swipe row.

### Result Card
- **Surface** (`.calc-result`): clay-mix paper-2 (6% clay tint), clay-mix rule border (28%), radius 14px, dual shadow (inner 1px clay highlight + soft drop).
- **Label**: serif 500, opsz 36, sized `--fs-subtitle`, with an upright clay `Σ` prefix and a clay-tinted rule extending to the right.
- **Value**: serif 600, `--fs-title`, ls -0.045em, opsz 96, tabular-nums.
- **Breakdown rows**: Sofia XCond 13px mono, ls 0.045em, tabular-nums, separated by 1px clay-tinted rule.

### Steam wishlist calculator flow (decision 1 Jan 2027)

- **Order:** current wishlists first, because every developer knows that number, then the price. The budget and the months sit in a closed accordion, "How many wishlists do you need?", before the result. Accordion style: `.expert-panel`, from the sales forecast calculator.
- **Result card, two states:** "What your wishlists could sell" without a budget, "Wishlists required at launch" with one.
- **Two figures side by side:** the result on the left in clay, the visitor's own figure (money kept, or wishlists still to go) on the right in `--ink`, both at the same size. On phones both are `--fs-subtitle` in the floating card, which floats only once it has a number.
- **After the card:** one next step that depends on the result, then the number breakdown. Links to other tools sit under the FAQ, and method details in the Notes.

### Steam sales calculator flow (decision 1 Jan 2027)

- **Same card as the wishlist calculator:** Year One copies on the left in clay, "You keep about" on the right in `--ink`, same size. The price starts at $19.99 and the card is empty until the visitor enters wishlists.
- **Table under the card** (`.period-table`): Week 1, Month 1 and Year One with copies, money at full price and money kept, numbers right-aligned. It is the only place phones show Week 1 and Month 1.
- **Money kept** uses the Break-Even Calculator's default rates (`shared/calc/break-even.mjs`), and the page says so.
- **Top of the page:** the intro, then the first field. Sources, links and the next step come after the result.

### Nav Hover
- **Source:** `assets/css/nav-hover.css` and `assets/js/nav-hover.js`, linked right after `page-transition.css` on every page. Decision 12 Dec 2026, after the top nav on estrela.studio. Desktop nav only; the script does nothing on touch screens or under reduced motion.
- **Text roll:** the script wraps each label in `.nh-roll` with an `aria-hidden` copy under it. On hover and keyboard focus the label slides up out of view (`translateY(-110%)`) and the copy slides into its place, 0.8s on `--ease`.
- **Edge light:** each link gets an SVG ring (`svg.nh-ring`, a `rect` with `rx` half the height and a 1px stroke) lit by a 70px clay radial gradient that trails the pointer, closing 10% of the gap each frame. A ring's strength comes from the light's distance to its link (full on it, gone at 80px, smoothstep) and eases in time by 9% per frame, about 0.4s, so it never pops. Do not draw this ring with CSS masks: Chrome renders masked 1px curves jagged inside the blurred, zoomed header.
- **Accessibility:** screen readers read each label once. Link size is unchanged.

### Career Timeline
- **Source:** inline in `/about/` (`.about-timeline`). Decision 12 Dec 2026.
- **Desktop (901px and up):** a 2px `rule` line down the middle; the jobs alternate left and right of it, one per row, each `50% - clamp(40px, 5vw, 72px)` wide. Text stays left-aligned on both sides (tip 1). A 12px clay dot with a 4px `paper` ring sits on the line, level with the centre of the job's logo.
- **Each job:** logo (56px, 44px on phones) and title on one row, the date above the title; the description and chips run under both from the logo's edge. No rules between jobs, and the Career heading above has no top rule. Since 12 Dec 2026 the page has no portrait: the H1 "I'm Michele, here's my experience" is followed by the intro paragraph, then Career.
- **Phones (900px and narrower):** one column with the line on the left.
- **Scroll animation:** see §7 slop 19.

### FAQ
- **Where:** the homepage, `/steam-analysis/` and `/freelance-game-producer/` (decision 12 Dec 2026: the same accordion on all three).
- **Head:** `.faq-head`, a two-column grid: the H2 on the left (Familjen 400, clay on one word), a short intro on the right; one column below 900px.
- **List:** `.faq-list`, max 720px, rules between items. Each `.faq-item` has the question as an H3 and a 44px clay round `+` button (`aria-expanded`, `aria-controls`); the whole row toggles it. The answer is `hidden` until opened.
- **Motion (decision 28 Dec 2026):** `assets/js/faq.js` and `assets/css/faq.css`, shared by the three pages, desktop and phone. The answer opens by height with a fade in 420ms and closes in 300ms on `--ease`, the timing of the calculator panels, and the + turns into a −. A click halfway turns the movement around from where it is. Reduced motion: opens and closes at once.
- **Schema:** each page keeps its FAQPage JSON-LD in step with the visible questions.
- **Titles and split (decision 12 Dec 2026):** no "Questions, before..." titles. Home "The fine print" holds the general questions on working together (rate, NDA, IP, smallest engagement, how an engagement runs). Consulting services "Hiring a producer" holds the production questions (what a producer does, cost, team size, vendors, pre-funding studios, what I cannot promise, remote work). Steam Analysis "About the analysis" keeps its own. A question lives on one page only, apart from the rate, which the Consulting page restates in its cost answer.

### Arrow Fill Button
- **Source:** `assets/css/arrow-fill.css` and `assets/js/arrow-fill.js`, linked after `nav-hover.js` on every page. Decision 12 Dec 2026, after the "Arrow Fill Button" from Hyperiux Vault, rebuilt in plain CSS and JS (no React here).
- **Applies to every yellow button:** `.btn-primary`, the three Steam tier buttons (`.sa-tier .sa-buy`), the header "Book a call" (`.nav a.book-call-cta`), `.context-cta-btn`, `.cta-card-btn`, the forward calculator links (`.calc-nav-btn` without `.calc-nav-back`) and the break-even link on the budget calculator. Left out: the Steam order modal submit (checkout is frozen), copy buttons, back links.
- **Rest:** the clay pill with a `paper` circle at its right end holding a clay arrow; the circle is 72% of the button's height, set by the script, which also widens the right padding.
- **Hover, keyboard focus, tap:** the circle grows to fill the pill, the label turns clay (a clipped copy revealed with the fill), the arrow slides out right and a new one slides in from the left, all on `cubic-bezier(.785, .135, .15, .86)` over 450ms. A 1px clay ring keeps the pill's edge. On touch the fill holds for 450ms after the tap. No transitions under reduced motion.
- **Labels:** the button's own children stay in place, so scripts that change a label keep working; a MutationObserver copies the new text into the clone. The button's own arrow (`svg`, `.arrow`, a typed arrow) is hidden.

### Page Transition
- **Source:** `assets/css/page-transition.css`, linked right after `fonts.css` on every page. A new page must link it too, or moving to and from that page has no transition. Decision 12 Dec 2026.
- **What it does:** a diagonal clip wipe between pages, after the one on estrela.studio. The new page draws down from the top with a slanted bottom edge: `clip-path` from `polygon(-1% 0, 101% 0, 101% 0, -1% -50%)` to the full page (1% past the sides, so no clay shows along the window edges), 1s on `cubic-bezier(.496, .004, 0, 1)` (a slow start, then a long soft landing). The old page stays put and dims to 30% brightness on a linear 1s. The new page starts at brightness 1.18 and settles on `cubic-bezier(.11, 0, .5, 0)` over the same second.
- **Leading edge (decision 15 Dec 2026):** a `--clay` line runs along the slanted edge. The old page is clipped a little ahead of the new one (`pt-edge`, same time, cuts and curves as the first second of `pt-wipe`) and the gap shows the clay behind both. The line's thickness follows its speed: 1px while it starts, 20px at the fastest point (0.28s; 8px was too little to notice), back to 1px as it stops. It lands on the bottom edge of the window, holds for 0.15s, then closes from both sides to the centre in 0.25s on `cubic-bezier(.7, 0, .2, 1)`, so the whole transition lasts 1.4s.
- **Header:** `.site-header` has its own layer (`view-transition-name: site-header`). It does not move or fade; the new header shows at once above the wipe.
- **How:** cross-document View Transitions (`@view-transition { navigation: auto; }`), CSS only. Links work as before. Browsers without it (Firefox at the time of writing) change page with no transition. It does not run on reload or on anchor links within a page.
- **Reduced motion:** off.

### Navigation
- **Bar:** sticky, `backdrop-filter: saturate(140%) blur(14px)`, paper at 82% opacity. Scrolled state → 92% opacity, rule-soft bottom border.
- **Links:** Sofia XCond 14px ls 0.025em UPPERCASE, ink-2 default. Hover → text turns ink, no underline. Active → clay outline pill, clay text; only Book a call is filled.
- **Header order (decision 3 Dec 2026, replacing the 2 Dec dropdown; Steam Analysis added and Testimonials moved before FAQ 11 Dec 2026):** About, Consulting services, Steam Analysis, Testimonials, FAQ, Resources, Book a call. On the homepage the Testimonials section also comes before the FAQ. "Steam Analysis" links to `/steam-analysis/` on every page and is the active pill there. With seven links the header nav gives way to the menu button below 860px on the homepage and below 960px on the other pages. "About" is a plain link to `/about/`; the page is called "About" in the header, mobile menu, footer and BreadcrumbList JSON-LD, and the homepage section links to it with the yellow button "See my experience", centred under the stats counter with an 18px label, 56px tall, or 48px tall in desktop windows up to 1000px high (decision 15 Dec 2026, in place of the "More about me" text link). No dropdown. Every page has the same header and mobile menu. On `/about/` the About pill is active.
- **Resources H1 (decision 13 Dec 2026):** "Free publishing and production <em>resources</em>" uses the same size as the other page H1s (`--fs-display`), sentence case and a clay accent word, like /steam-analysis/, /about/ and /freelance-game-producer/.
- **Mobile menu Home link (decision 13 Dec 2026):** the mobile menu starts with "Home" on every page (`/`; `#top` with `aria-current="page"` on the homepage). The desktop header has no Home item: the wordmark leads home.
- **Consulting services (decision 10 Dec 2026):** the header and mobile menu link "Consulting services" goes to `/freelance-game-producer/` on every page, the homepage included (it used to jump to `#services`). That page is named "Freelance game producer services" everywhere: H1 (clay on "game producer"), `<title>`, og and twitter titles, schema WebPage, Service and breadcrumb names, the breadcrumb, the footer link, and `llms.txt`. On the homepage the button under the services intro, outside the carousel, reads "See all the consulting services I offer" (Michele's decision 10 Dec 2026, an exception to the naming rule above). Never "Freelance producer" or "Freelance indie game producer". The URL stays. The homepage hero has no "See consulting services" button since 11 Dec 2026; its only button is "Book a 30-minute call". On `/freelance-game-producer/` the Consulting services pill is active.
- **Resources link:** same colour as the other nav links.
- **Book a call:** the one filled clay button in the nav (`assets/css/book-call.css`), with a pulse ring.
- **Phone bottom bar:** 768px and narrower (`assets/css/book-bar.css`, `assets/js/book-bar.js`): a floating card in the style of the calculators' sticky result panel (small uppercase label over a large figure, with the button on the right), inside the page gutters, 24px above the bottom edge. Homepage: "Book a call", shown between the hero and the contact section. Steam Analysis: "Pick your tier", jumps to `#versions`, shown once the tier cards have scrolled away and kept to the end of the page.
- **Mobile menu:** full-bleed paper overlay, serif `--fs-title` nav list, no numbers. The menu button and its X are round, like the X of the Steam order window (decision 16 Dec 2026): 44px, rule border, no fill, clay on hover and keyboard focus. The menu opens and closes with that window's animations, 280ms on `--ease`: the sheet fades, the links rise 12px, and the X pops in with a quarter turn while the menu button turns away; closing plays them backwards. The X sits exactly where the menu button was. A link to another page closes the menu at once, so the page transition starts clean. Source: `assets/css/mobile-menu.css` and `assets/js/mobile-menu.js`, on every page with the menu, after `book-call.css`. Off under reduced motion.

### Signature Components

**Wordmark dot.** (Pulse retiring, see §7 slop 10; the dot stays.) `.wordmark .dot` is a 10px clay circle that pulses 1.8s ease-in-out (`scale 1 → 1.18`, opacity drop, expanding box-shadow ring). The dot replaces the typographic period in "spritz·consulting" — brand mark + heartbeat. Reduced-motion disables.

**Aurora.** Two radial mustard blobs at `position: fixed`, drift 28vw / 22vw on slow 34s + 44s alternates, blur via large radius rather than CSS filter blur. Behind everything, opacity 0.42 dark / 0.28 light. Paused on tab hide. Hidden on the homepage (`.bg-aurora{ display: none; }`): above the shader veil it put `--ink-2` body text at 2.36:1, and 3.0:1 even without the shader; other pages still run it.

**Grain.** Inline SVG fractalNoise filter, baseFrequency 0.9, `position: fixed inset: -10%`, `background-position` animated 140px loop, blend-mode `screen` dark / `multiply` light, opacity 0.05. Permanent, never decorative; it's the texture of the page itself.

**Preloader (decision 25 Dec 2026, homepage only).** "Ciao!" is typed in clay with a clay cursor on the site's moving background, then the camera flies through the "a" in 0.8 s while the badge drops and the headline appears (inline in `index.html`, timings in `C`). The word is 40% of the window wide, 60% on phones. It plays when the visitor comes from outside the site, the same rule as the badge drop. It never plays on a reload, Back, a link with a `#`, an order link, an ad click (`gclid` and similar ids, or `utm_medium` cpc, ppc, paid or ads), under reduced motion or with `?preloader=off`; `?drop` forces it. A click, key, wheel or touch skips it. An inline script in `<head>` hides the content and shows the page after 5.5 s at most, whatever happens. It stores nothing in the browser.

**Hero badge drop (decision 12 Dec 2026, revised the same day).** The 3D badge in the homepage hero (`assets/js/lanyard.js`) drops in from above the window on every arrival from outside the site: a link on another site, a bookmark or a typed address. Coming to the homepage from another page of the site, or reloading it, shows the badge already hanging; it fades in over 0.45s instead of popping in. The first rule (once per browser session, kept in sessionStorage) was dropped: returning from another site in the same session showed the badge already hanging, which Michele found broken. The drop, like the hero text reveal, waits for the page's first paint. Nothing is stored in the browser. The drop is simulated once before it is shown and then played back (25 Dec 2026), so it is the same every time at a given window size. `ENTER.sway` in `lanyard.js` is the sway resistance: higher stops the bounces and the swing sooner. Two hand-drawn curves were tried the same day and looked fake (Michele).

**Elastic headline (decision 28 Dec 2026).** On desktop, the clay words of the homepage headline react to the mouse, letter by letter (`assets/js/elastic-type.js`). The letters nearest the pointer grow wider and bolder, never taller by scaling; the rest of the word is pressed narrower, so the word keeps its width and nothing around it moves. The font stops at weight 700, so an outline of 0.03em in the same colour takes the letter under the pointer a step further. Letters glide back with no rebound. It runs on hover only, never on load or on scroll, and is off below 901px, on touch screens and under reduced motion. No other text on the site uses it.

**Scroll-linked frame reveal.** At most one frame per page (`[data-scroll-frame]`). A `--p` progress var, 0 → 1, is driven by scroll position and eased with smoothstep (`t*t*(3-2t)`): raw `t` hits 0 when the frame's top sits at 88% of the viewport and 1 when its centre reaches 50%. `clip-path` opens from `inset(26% 22%)` to `inset(0)` (radius 18px throughout); the wrapper unrotates from 7deg to a resting 1.6deg; the frame rises 56px; the image settles from `scale(1.28)` to `scale(1)`, drifts 8% vertically and brightens from 0.7 to 1. The caption fades in late, over the last 30% of `--p`. Depth comes from `drop-shadow` on the rotating wrapper, never `box-shadow` on the frame — `clip-path` would cut a box-shadow off. `--p` defaults to 1 in CSS, so no-JS and reduced-motion visitors get the final state, at rest on 1.6deg, with no listener attached. Used once, on the photo in the homepage "My Experience" section — it earns its weight by being rare.

**Scrolling.** Shared file `assets/js/smooth-scroll.js` on top of Lenis 1.3.26, vendored and pinned at `assets/vendor/lenis-1.3.26.{min.js,css}` (each page loads the css plus both scripts, `defer`, vendor first). Pages: `index.html`; `resources/` index, ai-connector, ip-ownership, marketing-invoice, publisher-goes-quiet, publisher-pitch-deck-template, publisher-pitch-risks, three-things-before-signing, what-5050-means; `resources/tools/` index, console-physical-release-planner, game-budget-calculator, launch-week-planner-helper, publishing-break-even-calculator, simship-calculator, steam-launch-outlook-calculator, steam-sales-forecast-calculator, steam-wishlist-target-calculator. `duration: 1.2`, exponential ease-out (`1.001 - 2^(-10t)`), `wheelMultiplier: 1`, `anchors: true`. Anchor links land under the sticky header via `html{ scroll-padding-top: var(--header-h) }`; the script keeps `--header-h` equal to the header's real height with a ResizeObserver, and Lenis honours scroll-padding, so native and Lenis jumps land in the same place (no Lenis offset). Off for `prefers-reduced-motion`; touch keeps native scrolling (no `syncTouch`). `?lenis=off` is a permanent kill switch for comparing against native. The script stops Lenis while `#mobile-menu[data-open="true"]` (MutationObserver), so pages' `setMenu` stays Lenis-free. Internal scrollers opt out: vertical ones `data-lenis-prevent` (homepage textarea), horizontal strips `data-lenis-prevent-horizontal` (the homepage services carousel `.svc-viewport`, console-physical and simship `.wbs-table-wrap`, simship's two `.gantt-scroll` charts, whose JS scroll sync stays native; never plain `data-lenis-prevent` on a horizontal strip, vertical wheel over it goes dead). lenis.css gives opted-out elements `overscroll-behavior: contain`, which dead-ends wheel and touch over one with nothing to scroll (empty textarea, non-overflowing table): every page that opts an element out also sets `html.lenis <that element>{ overscroll-behavior: auto; }` to keep native chaining. No CSS `scroll-behavior: smooth` on these pages: Lenis owns it.

**Page background.** All pages (homepage, resources hub, articles, tools hub, every calculator), from two shared files: `assets/css/bg-shader.css` (the `--shader-*` tokens and the canvas, veil and body rules) and `assets/js/bg-shader.js`. Each page links both in `<head>` and opens `<body>` with `<canvas id="bgShader">` and `<div class="bg-veil">`. `bg-shader.js` is a dependency-free WebGL port of ShaderGradient's `waterPlane` (MIT, credited in the file header, with the Perlin noise credit). Props live in the file's `P` object: brightness 1.1, camera azimuth 180 / polar 115 / distance 3.9, fov 45, position (-0.5, 0.1, 0), rotationZ 235, uDensity 1.1, uSpeed 0.1, uStrength 2.4, uTime 0.2, 192 segments. Colours come from tokens only: `--shader-base` (= `--paper`), `--shader-glow` (dark `#8A6600`, light `--clay-soft`), `--shader-dark` (1 dark formula, 0 light formula), `--shader-veil` (share of `--paper` laid over the canvas by `.bg-veil`, 75% in both themes). Stack: `#bgShader` canvas z -2, `.bg-veil` z -1, content, `.grain` z 1 (`.bg-aurora` is hidden on every page: markup and rules kept, one `display: none` line per page). The script adds `.has-bg-shader` to `<html>` only when WebGL runs, which makes `body` transparent; without WebGL the canvas is removed and the page stays solid `--paper`. `?bg=off` is a kill switch. Reduced motion renders one still frame. Theme toggles repaint without a reload (the script watches `data-theme`).

**Homepage deck strip (decision 13 Dec 2026, from Michele's prototype).** Under the homepage Steam Analysis band (156px below it, placed by Michele), the 21 Glasshouse sample slides (deck of 13 Dec 2026; the internal-use banners are taken off the images) sit in one row of overlapping thumbnails (`.sas-deck`, 480px webp copies in `assets/steam-analysis/strip/`), the first slide on top. Above the row three clay tier labels with a tick down to it always show: "Free Analysis, ~5 pages", "Indie Analysis, ~10 pages", "Publisher Analysis, ~20 pages" (page counts are Michele's, marked approximate with ~). Below the row eleven feature labels (Current numbers, Steam competitors, Launch scenarios, Revenue and pricing, SWOT analysis, Festival calendar, Steam page review, Bundle suggestions, Publishing evaluation, Action plan, Executive recap) sit in two rows, each with a clay tick up to the row. A label and its tick appear only while the pointer is near that tick (in over 0.3s on `--ease`, out over 0.7s on `cubic-bezier(.4, 0, .2, 1)` after 80ms, so leaving is not abrupt), on the slides or on the tick (a 64px invisible band per tick); the slides brighten while the pointer is anywhere on the strip. Tier labels use the uppercase label font (`--mono`, Sofia Sans Extra Condensed) at 20px. Feature labels use the display font (Familjen Grotesk 400, sentence case, letter-spacing -0.03em) at 21 to 28px (decision 13 Dec 2026). Screens without hover show the features all the time. Hidden at 900px and narrower ("no strip on mobile"). The first time the strip reaches the window (30% on screen), its slides rise in from left to right, 0.4s each, 40ms apart (a touch faster than the first 0.5s and 50ms, Michele, 13 Dec 2026), like the sample gallery on /steam-analysis/, and each tier label fades in once its slide is up; it plays once and is off under reduced motion (decision 13 Dec 2026). The homepage magnetic scroll (`assets/js/frame-fit.js`) has a stop on this section right after Services, in the same chain as the hero, Experience and Services stops: it frames the section with the strip's lower feature labels 32px above the bottom of the window (Michele picked this framing over a stop on the title, 13 Dec 2026). A Services section taller than the window gets evenly spaced stops on the way, so nothing is skipped. Below the stop, scrolling is free. On desktop the slide wall runs 100px below the copy (`bottom: -100px`), closer to the strip (decision 13 Dec 2026).

**Homepage status card on phones (decision 20 Dec 2026).** Below 768px the whole card fits one screen under the header. The photo is a round crop, tight on the face (cap to collar, same image file framed in CSS), at the left; the speech bubble sits beside it with its tail pointing left and never covers the face. Rows are compact, with a 58px label column. On screens 600px tall or less the note under the rows shows its short version. Tablet and desktop keep the square photo.

**One button size on phones (decision 22 Dec 2026).** Below 768px every yellow button in the page content, on every page, is 280 by 54px with an 18px label (`--fs-body`). In a card narrower than 280px the button grows evenly into the card's side padding. Links between calculators keep a 14px label, which may take two lines. Below 360px the button fills its card, up to 280px, with a 14px label. A label that does not fit is shortened on phones with a `.wide-only` span, never set smaller: "See all services", "See the analysis tiers", "Download the template". The outline button "Request a free analysis" matches. Left out: the floating bottom bar (44px tall), the menu, the Steam order window (frozen), round toggles, copy buttons, and calculator options and pop-ups. Source: the end of `assets/css/arrow-fill.css`; a new yellow button gets one of the classes listed there.

**Homepage buttons on phones (decision 11 Dec 2026).** Below 768px every button in the homepage content is centred in the column: the hero "Book a 30-minute call", "See my experience", "See all the consulting services I offer", the two Steam Analysis buttons, the contact "Book a 30-minute call" and "Send message". The sticky discovery call bar, the carousel arrows and the FAQ toggles keep their places. In the hero the button comes under the status card, 54px tall like every other phone button (decisions 20 and 22 Dec 2026). On phones the headline starts 32px under the header and the intro is five lines (the rest is in `.wide-only` spans, hidden below 768px). The contact "Book a 30-minute call" turns from outline to the yellow primary style on phones. "See all the consulting services I offer" is a yellow primary button with the Arrow Fill hover on every screen (decision 13 Dec 2026; before, it was an outline button on desktop and yellow without the arrow on phones).

**Homepage Steam Analysis section (decision 11 Dec 2026).** `#steam-analysis` sits between `#services` and `#faq`. A full-bleed band (as wide as the window; the section script sets `--sas-bleed` to the window width divided by frame-fit's K, since the homepage zooms `<main>`) holds a slide wall: eight columns of real deck slides on a tilted plane (`rotateX(22deg) rotateY(-8deg) rotateZ(18deg)`), scrolling up and down in turn at 54 to 74 seconds per loop. The band is 1116 by 571 in page units, the same box as the content width, and the copy sits over its left side: H2 "Know where a game stands with a <em>Steam Analysis</em>." at 64px like the other section titles (decision 11 Dec 2026); it may run 12% past its column so it still breaks in two lines, a paragraph, and two buttons of equal width side by side: "See the Steam analysis tiers" (primary, to `/steam-analysis/`) and "Request a free analysis" (ghost, `data-order="free"`, opens the Solo Dev order modal on the homepage; the href to `/steam-analysis/?tier=free` is the fallback). The wall is decoration only, not a link, and hidden from assistive technology. A mask fades the band at all four edges and dims the slides to 8% behind the copy (20% to 54% of the width); a radial `--paper` backing behind the copy hides the shader glow so the grey paragraph keeps its contrast. The strongest slides sit in the columns that cross the clear area right of the copy. Slides: Glasshouse from `assets/steam-analysis/sample/`, Bad Magpie and The Lonesome Guild from `assets/steam-analysis/marquee/` (960 by 540 WebP). The wall pauses off screen and in a hidden tab, never on hover; reduced motion stops it. Below 900px everything stacks and the band is 440px tall in the content column, 300px below 768px (phones). The CSS and script live inside the section.

**Homepage services carousel (decision 10 Dec 2026).** `#services` on the homepage, titled "How I can <em>help</em> with consulting." at the 64px section title size (both 11 Dec 2026), is a native scroll-snap strip of four Tier Card style cards (Production & project management, Release management, Game publishing & pitch reviews, Other services), replacing the pinned two-tab section (`services-h.css`/`services-h.js`, which now serve `/freelance-game-producer/` only). Three cards and a slice of the fourth from 1024px, two and a slice from 768px, one and a slice on phones. Hovering a card blurs its list and raises a "Made for" panel; touch screens show that panel above the list. Below 768px (phones) the cards show neither the "Made for" panel nor the related links (decision 11 Dec 2026). Under Release management and Game publishing a "Useful stuff I wrote" row of resource links slides out on hover (always shown on touch), the label first and then each link 0.12s after the one before (decision 15 Dec 2026); they leave together. Only the card, and the links once shown, react to the pointer: the empty area under a card never reveals them (fixed 11 Dec 2026). A cut-off card is shaded only over its visible slice, at most 120px. Back and Next arrows never sit on a card: from 1024px each sits in a 68px lane beside the strip, level with the middle of the cards; narrower, in a row under the cards. Next hides on the last card and Back (straight to the first card) on the first. After 10 seconds without input the strip glides back to the first card (ease-out, instant under reduced motion). Old anchors (`/#svc-physical-editions` and the rest) open the matching card. The CSS and script live inside the section.

**Smooth scrolling on phones (decision 15 Dec 2026).** On touch screens the address bar hides and shows during a scroll and fires a resize with the same width, so layout scripts there react only to a new width, never to a new height alone. The grain stands still and has no blend mode, and the background gradient draws 24 frames a second and pauses while the page scrolls. The logo strips run only near the screen, load all their images before they are seen, and never use `content-visibility` on their tiles.

**Theme toggle.** Segmented pill control. `aria-pressed="true"` button gets ink fill / paper text; inactive buttons hover to ink. Toggle persists to `localStorage` as `mdn-theme`; preload script applies before paint to avoid flash.

**Homepage logo strips (decision 14 Dec 2026).** The two strips around My Experience are built the same way and stay the same height: a mono label ("Studios and orgs I've worked with" above the studio logos, "Games I helped to ship" above the game covers), then one row of 104px tiles, with the same padding (`clamp(12px, 1.4vw, 20px)` above the label and `clamp(20px, 2.4vw, 32px)` below the tiles, reduced twice on 14 Dec 2026 from 32 to 56px on both sides; frame-fit can shrink it further to fit the second screen). On desktop frame-fit then shares that space equally (decision 15 Dec 2026): the gap above the label, between the label and the tiles, and below the tiles is the same, measured to the label's capitals, and never more than 20px. When My Experience has less than 30px above and below its text, the six gaps go down together, to 14px at the least, and give it the room; where that is not enough its content shrinks too, to 89% at the least, and in the shortest windows that hold all three the gaps go down to 10px (decision 15 Dec 2026). On tall windows the space left over goes to My Experience: its text keeps its size, the photo grows until the text column is 560px wide or 30px is left above and below (in shorter windows, until the photo with its caption is as tall as the text). The stats counter (four boxes, two by two) has the number and its label on one line, on the same baseline, with 16px 18px padding; the boxes never stretch. From 900px wide the text column starts at the top: the capitals of the title are level with the top corner of the photo (decision 15 Dec 2026). The counter shows 15+ games, 10+ years, 8 platforms and 4 publishers. The games row has no extra top margin. The fades at the two ends cover the tiles only; the label sits above them (25 Dec 2026).

**Pending cleanup.** `assets/logo-saber.png/.webp` kept only for cached pages, delete after 2026-10-09. Nothing references them; the marquee uses `logo-saber-v2`.

## 6. Do's and Don'ts

### Do:
- **Do** tint every neutral toward the brand hue. Paper `#0A0B0E` not `#000`; cool off-white `#F2F4F8` not `#fff`.
- **Do** keep clay (`#E5B415`) as the single chromatic accent. If light theme, deepen to `#8A6600` for legibility on the off-white.
- **Do** use Familjen Grotesk (`--serif`, "Spritz Display") for any display text; the wordmark uses it too, at weight 500.
- **Do** use Sofia Sans Extra Condensed 600 uppercase for labels, kickers, nav, and meta — never for body.
- **Do** follow §7 Principles on every change; it wins over older lines here.
- **Do** apply `font-variant-numeric: tabular-nums` to every chrome number (breakdown values, calculator results, prices).
- **Do** colour the emphasized phrase in headlines clay (`<em>`) and keep it upright (`font-style: normal`).
- **Do** keep CTA cards, TL;DR cards, and result cards at radius 14–18px; pills at 999px; inputs at 8px.
- **Do** take text sizes from the six `--fs-` variables and clamp section padding (`clamp(80px, 12vw, 160px)`).
- **Do** keep grain + aurora running but barely visible (opacity 0.05 / 0.42). Pause on `prefers-reduced-motion` and `body.is-tab-hidden`.
- **Do** tint shadows with clay at low alpha; black hairline grounds, clay glow signals brand.
- **Do** apply `cubic-bezier(0.16, 1, 0.3, 1)` as the default ease for hover and state transitions.

### Don't:
- **Don't** use `#000` or `#fff` anywhere.
- **Don't** introduce a second decorative accent. Magenta is danger and (light-theme) kicker only; green is success only.
- **Don't** add gradient text (`background-clip: text` + gradient). The single solid clay is the emphasis mechanism.
- **Don't** use glassmorphism beyond the existing sticky header backdrop-filter. No glass cards.
- **Don't** add side-stripe borders (`border-left: 3px solid clay`) on callouts. Use the full-border CTA-card pattern or a clay `::before` rule line instead.
- **Don't** wrap the resource list in icon-tile cards. The current flat divided list is intentional — keep it.
- **Don't** nest cards. The hero-right panel is a card; the deck inside it is not a card-in-a-card, it's tilted absolute-positioned items.
- **Don't** use neutral grey shadows. Every shadow tints toward clay.
- **Don't** load Bricolage Grotesque or Bebas Neue anywhere; display and labels go through `--serif` and `--mono`.
- **Don't** use em dashes in UI copy or articles (project convention — commas/colons/parens instead).
- **Don't** write balanced two-part sentences ("The art is strong, but the trailer is weak"). They read as AI writing. Make one plain claim ("The trailer shows gameplay after 40 seconds"). Full rule in `CLAUDE.md`, Copy.
- **Don't** let scroll-wheel change number-input values on the calculators. Blur on wheel.
- **Don't** ship animations that ignore `prefers-reduced-motion`. Aurora, grain drift, dot pulse, and `.res-cta` magnetic transform all opt out correctly — keep that contract.

## 7. Principles

Two lists adopted on 1 Dec 2026: 20 practical design tips (do these) and 20 AI design slop indicators (avoid these). They apply to every new page and every change. Where a principle clashes with a brand rule above, the decision is written next to it and wins. Check a change against this section before it ships; when an old part of the site breaks a rule, fix it when that part is next touched, or list it under "Known breaks" below.

### Design tips (do)

1. **Left-align long text.** Any text that runs past two lines is left-aligned. Centre only headings, short labels and the tier card title and price.
2. **Text fills half the button.** On a short label the text takes about half the button width; the rest is side padding. Never a label squeezed edge to edge.
3. **Keep body text regular.** Lato 400 for body. Bold only for a few words of emphasis, never a whole paragraph.
4. **Tint your greys blue.** Greys come from the tokens (`ink-2`, `ink-3`, `rule`), which already lean blue. No neutral hex greys such as `#888`.
5. **Keep Delete far from Save.** Remove, reset and cancel actions sit apart from the main action and look different from it (ghost or text button, other side or separate row).
6. **Tight headline line height.** Headings use 0.94 to 1.15. Never the body line height on a heading.
7. **Layer your shadows.** A shadow has at least two layers: a hairline that grounds and a soft drop (as `shadow-sm` and `shadow-md` do). Flat-At-Rest and Clay-Tinted-Shadow still hold.
8. **Use sentence case.** Everything set in Familjen Grotesk or Lato (headings, ledes, body, alt text, page titles) is sentence case, never Title Case. Decision 1 Dec 2026: the Label-Caps Rule stays, so everything set in `--mono` (nav, buttons, kickers, meta, the discount ribbon) remains uppercase.
9. **Tint text on colour.** Text on a coloured fill takes a token tinted toward that fill (`paper` on clay), never `#000` or `#fff`.
10. **Align on the baseline.** In a row that mixes sizes (amount and currency, label and value, icon and text) align on the baseline, not the centre.
11. **Labels, not placeholders.** Every input has a visible label. A placeholder may show a format or an example (`DD/MM/YYYY`), never the field's only name.
12. **One hue per colour.** Each colour family keeps one hue across its shades (clay, clay-deep, clay-soft). Make a new shade with `color-mix()` from the token, not a new hex with a drifted hue.
13. **More padding on the sides.** Buttons, chips and pills get more side padding than top and bottom padding, about 1.5 to 2 times.
14. **Say what buttons do.** A button label names the action: "Book a call", "Order the Indie analysis". Never "Submit", "Click here" or "Learn more" on its own.
15. **More space above headings.** The space above a heading is at least twice the space below it, so the heading sits with the text it introduces.
16. **Mute colours in dark mode.** Decision 1 Dec 2026: clay stays `#E5B415` in the dark theme (Photographic-Origin Rule). Any other saturated colour, and any large colour fill, is muted in the dark theme. No new neon tones.
17. **Right-align numbers.** Number columns in tables and breakdown rows are right-aligned and use `tabular-nums`.
18. **Gap = small text's height.** Between a small label and the thing it belongs to, the gap equals the small text's size (12 to 14px label, 12 to 14px gap).
19. **Add a CTA to empty states.** An empty state (no results, an empty calculator result, the 404 page) says what to do next and gives a button for it.
20. **Bigger landing page CTAs.** The main CTA in a landing page hero (homepage, `/steam-analysis/`) is larger than inline buttons: at least 52px tall with a larger label.

### Slop indicators (avoid)

1. **Arrows on every button.** No new arrow icons in buttons. Decision 1 Dec 2026: the existing `.arrow` spans are being retired.
2. **Little dots between words.** No `·` separators in copy, meta lines or lists. Use a comma, a line break or a rule.
3. **Overusing eyebrows.** No eyebrows: decision 12 Dec 2026, no kicker or category label above any page or section heading, on any page. That includes the visible breadcrumb (Home / Page) that sat above the H1 on the inner pages: removed with `assets/css/breadcrumbs.css` the same day. The BreadcrumbList JSON-LD stays on every inner page for search engines, and `scripts/verify-live.mjs` checks only that. Same day: no `.meta` row (Now / Based / Day rate / Published / Updated) under any H1 or section heading either; it was removed from About, Consulting services, Privacy and the console physical release planner. The logo strip label on the homepage is the section's only title, not an eyebrow, and stays. The "Order" kicker in the Steam order modal stays while checkout is frozen.
4. **Cream backgrounds.** No cream or beige. The light theme paper stays the cool off-white `#F2F4F8`.
5. **One italic word in the headline.** Covered by the Upright-Clay Rule: emphasis is upright clay. The tier name italic in the tier cards is the one documented exception.
6. **Sparkle icons.** None, anywhere.
7. **Everything in a card.** Cards only for real containers (see Cards / Containers). A plain section is not a card.
8. **The word "quiet".** Not as a mood word ("quiet confidence", "quietly powerful"). The literal meaning stays ("when a publisher goes quiet").
9. **Numbered sections.** No new numbered sections or counters. The nav numerals, the H2 counters and the numbered privacy terms are gone (1 Dec 2026); the site has no numbered sections left.
10. **Pulsing green dots.** No pulsing status dots in any colour. Decision 1 Dec 2026: the wordmark dot pulse and the Book a call pulse ring are being retired. The dot in the logo itself stays.
11. **Blurry glows behind the hero.** No new blurred glow blobs. Decision 1 Dec 2026: the shader background and the small clay corner glows inside cards stay; the aurora stays hidden.
12. **Instrument Serif.** Never. Display is Familjen Grotesk only.
13. **Coloured left borders.** Never (already in Don'ts).
14. **Three icon cards in a row.** No rows of identical icon, title and text cards. The three tier cards are three real products with prices and stay.
15. **Pills above the headline.** No badge pill ("New", "Now booking") above a hero H1.
16. **The word "real".** Not as an intensifier ("real results", "real insight"). Use it only where something is literally contrasted with a fake or an estimate, and prefer a precise word.
17. **Made up stats.** Every number on the site has a source: client results, public data or the deck. No round invented figures.
18. **Two word sentences.** No runs of short punchy fragments ("Fast. Simple. Done."). Same as the no verbless fragments rule.
19. **Sections fading on scroll.** Decision 1 Dec 2026: kept as a deliberate exception. `data-reveal` stays, off under reduced motion. Do not add other scroll animations. The page transition (Components, Page Transition) runs between pages, not on scroll, and is allowed by decision 12 Dec 2026. Second exception, decision 12 Dec 2026: the `/about/` Career timeline. Its clay line fills the grey centre line up to the middle of the window as the reader scrolls, each job slides in from its own side (up on phones) and fades in once, 0.9s on `--ease`, and its dot pops in 0.15s later with a small overshoot (`cubic-bezier(.34, 1.56, .64, 1)`). Off under reduced motion. Third exception, decision 12 Dec 2026: the cards on `/steam-analysis/` (the three tiers) and `/freelance-game-producer/` (the service cards, every window size since 13 Dec 2026) come in staggered the first time their row reaches the window: each card rises 32px and fades in over 0.9s, 0.12s after the one before, then stays. Both rows use the same code and settings, and start once 15% of the row is on screen (decision 13 Dec 2026: Michele asked for the two pages to match). On `/steam-analysis/` the tier row is on screen at page open, so its entrance plays on its own 900ms after the page is ready (the shared first-paint gate), after the title; if the row is below the fold then, it plays when it scrolls into view (decision 13 Dec 2026, replacing the first-scroll trigger of 12 Dec). An 8s fallback keeps the cards from staying hidden. The `/freelance-game-producer/` service cards follow the same rule when their row is on screen at load (decision 13 Dec 2026). Off under reduced motion. Fourth exception, decision 13 Dec 2026: the homepage deck strip under Steam Analysis rises in from left to right once (see Homepage deck strip). No other scroll animations.
20. **Dithering.** No dither or halftone patterns. Decision 1 Dec 2026: the 5% grain overlay stays; it is film noise, not dithering.

### Fixed page scale

Decision 12 Dec 2026: no page is zoomed, ever. The header is one size on every page (75px tall, the logo, the links and the Book a call button in the same place) and does not change when you move between pages or resize the window. The old page scale is gone: `assets/js/page-scale.js`, `page-scale-table.js`, `assets/css/page-scale.css`, the `data-scale` attribute, the hidden first paint on inner pages and the scripts that measured the homepage scale. `assets/js/frame-fit.js` keeps K at 1; it still fits the homepage hero and second screen to the window by its other steps (headline size, card size, padding). Do not bring back a zoom on `header`, `main` or the footer, or a per-window scale.

### About: Teaching, juries and talks links

Decision 12 Dec 2026: in the `/about/` "Teaching, juries and talks" list every link is clay and bold (Lato 700), with an underline on hover and keyboard focus, so what can be clicked stands out from the plain entries. A documented exception to tip 3.

Decision 13 Dec 2026: on `/freelance-game-producer/` every text link in the page copy (`.article-wrap .fp a`) is clay and underlined (1px, offset 3px; 2px on hover and keyboard focus). Regular weight. Buttons, nav and footer links keep their own styles.

### Gap under the header

Decision 12 Dec 2026: on every inner page the H1 starts the same distance below the header as on `/steam-analysis/`: `clamp(16px, 2.4vw, 32px) + 16px` (48px on wide windows, 32px on phones). On the pages with `.article-wrap` the wrap carries that padding and the H1 has no top margin; on `/resources/` the hero carries it. Do not add a top margin to these H1s or extra padding above them.

### Space under the homepage Steam Analysis section

Decision 12 Dec 2026: `#testimonials` on the homepage starts lower, `padding-top: calc(clamp(64px, 11vw, 144px) + 150px)` (150px more added the same day; was `clamp(24px, 3vw, 48px)`), so the testimonials and everything after them sit further down. The room is kept for a block under the Steam Analysis section that Michele has not chosen yet; nothing goes there until he does. Decision 13 Dec 2026: that block is the deck strip; above 900px `#testimonials` has `padding-top: 40px`, so its title sits about 300px under the strip's slides (placed by Michele). At 900px and narrower, with no strip, `padding-top: 0`, so the title sits right under the slide wall (placed by Michele, 13 Dec 2026).

Decision 18 Dec 2026: on phones a whole testimonial card fits between the header and the Book a call bar (Michele); on screens from about 390px wide its arrows fit too. Below 768px the portrait is 72px (44px on screens up to 600px high) and the card padding is tighter. The tallest card sets the height for all of them in CSS, so no quote is ever cut; check the longest quote when adding or editing one.

### Page width

Decision 5 Dec 2026: only the article pages in `/resources/` (the guides with a byline) use the narrow 860px reading column. Every other page is full width: the content edges line up with the logo on the left and the Book a call button on the right. The content box is `max-width: 1280px` with side padding `clamp(20px, 4vw, 56px)`, the same box as the header, so the content edges match the logo and the Book a call button. (The `* var(--kz, 1)` left in some rules does nothing: `--kz` is no longer set.) Text never sits in a narrow column with empty space on its right: on wide windows long text pages split into two columns, the heading on the left (one third) and its text on the right (two thirds), as on `/privacy/`; headings, rules and meta rows span the full box. Below 900px everything stacks in one column. `/resources/ai-connector.html` has a byline but is a setup page, not a guide, so it is full width (decision 5 Dec 2026): the deck runs the full width, the intro puts the address and its explanation side by side when both fit (the address never wraps), two columns per section, and the quick answers and the related links in three columns.

### About game cards

Decision 12 Dec 2026: on `/about/` the games of each job are cards in the style of the Steam Analysis deck competitor cards, not pills. Each card shows the Steam header (self-hosted in `assets/games/`, 460x215 webp), the name, the release month and US list price, the review count and positive share (Steam, all languages), the copies (Gamalytic estimate) and the gross by the deck method: Gamalytic copies times the average US price paid, weighted by the daily copies in the GameDiscoverCo price history, labelled "Est. gross (average price paid, modelled)" (Michele chose this over Gamalytic's own gross on 12 Dec 2026, knowing it runs about 2x higher on the big Rebellion games). Meta lines use commas, never `·` (slop 2). No source note under the timeline (Michele removed it on 12 Dec 2026): the card labels name Gamalytic and the modelled gross, and every value, its source and the read date are in `docs/about-game-cards.json`. Wide windows: the cards of one job form a fanned stack in the empty half across the centre line, first game (the order of the old pills) in front, and a single card tilts by -2deg; hover or keyboard focus brings a card to the front, keeps its tilt, lifts it and adds a layered clay glow; the whole card links to the Steam page in a new tab. 900px and under: a row that scrolls sideways, no fan. The Spritz Consulting row shows the two studios the same way, logo in the image space, linking to their sites. Refresh the numbers by hand when the page is next edited, and update the read date in the JSON with them.

Order (decision 13 Dec 2026): in each stack the games run in order of release, oldest first, so the oldest is on the left and on top. The Spritz Consulting studio cards are the exception: most recent client first (Secret Sauce, then Goldpact Goblins). Height (decision 13 Dec 2026): every card, studio cards included, has the same height: 308px (330px on phones, where the cards are narrower). Game cards keep their text at the top; studio cards have a 140px logo band, then the name, the label and a bullet list of the services Michele did for that studio, with clay markers (decision 13 Dec 2026; before, the logo panel filled the rest of the card). The studio label ("Currently working with", "Worked with") and the Career job dates (`.when`) share one size: 14px `--mono` (decision 13 Dec 2026; were 10px and 12px). If a longer name or a new line ever overflows, raise `--gc-h`. Spread (decision 13 Dec 2026): cards in a stack sit up to 88px apart (`--step`, was 66px), less on narrower windows so a stack stays inside its half of the timeline.

### Homepage magnetic scroll (decision 13 Dec 2026)

On the homepage every section below the hero is framed by the magnetic scroll (`assets/js/frame-fit.js`), one section per wheel or swipe: hero, Experience, Services, Steam Analysis, Testimonials, FAQ and Contact, then free scrolling to the footer.

Services and Steam Analysis are fitted to the window the way the hero and Experience are: each section is zoomed as a picture of itself (down to 60%) until it fills the window under the header exactly, from its title down to the lowest thing its hover shows (the related links under the service cards, the strip's lower feature labels). Its width is divided by the zoom, so on screen it keeps the page width and left edge. Each has one stop, at its top. Michele asked for this after a title stop and then an end stop each cut part of the section (13 Dec 2026). The zoom does not shrink the text: every text keeps its step from the five homepage text sizes below, so the zoom only shrinks images, cards and gaps, and the fit is measured with the text at its final size. On a window too short to fit the section at 60% (about 700px tall or less), the section gets a second stop that shows its end.

Every framed section puts its title 40px under the header (Michele, 13 Dec 2026, so the titles line up as you scroll). In Services and Steam Analysis the fit sets the top padding for that, and the Steam band's copy sits at the top of the band, not centred in it. Testimonials, FAQ and Contact keep their natural size: their first stop puts the title 40px under the header, and a second stop shows their end 32px above the window bottom when they run more than 48px past it. Stops are measured from layout, so reveal transforms never move them.

### Homepage text sizes (decision 13 Dec 2026)

The homepage shows five text sizes on screen and no more (Michele asked for at most five after a count found 29 at 1755 by 918). The steps:

- **96px:** hero headline. On windows where a 96px headline does not fit, it takes the fitted size instead (between 48 and 96px), so there are still five sizes.
- **48px:** section titles (Experience, Services, Steam Analysis, Testimonials, FAQ, Contact) and the footer line "Say Ciao, anytime." (was 96px until 20 Dec 2026).
- **28px:** card titles, FAQ questions, Experience numbers, names.
- **18px:** body text, intros, buttons, logo.
- **14px:** nav, labels, small print. This is also the smallest text on the homepage.

`assets/js/type-steps.js` reads the steps from the variables in `fonts.css` and moves every element with its own text to the step nearest (on a log scale) to the size its CSS gives it, on every page width. Inside a section that frame-fit.js zooms, the font size is the step divided by the zoom, so the text still shows at the step. The hero headline is fitted to the window first and then takes 96px, or its fitted size where 96px does not fit (up to 4% over still counts as 96px; the hero padding gives the few px back). Fixed 17 Dec 2026: before, it fell straight to 48px on windows such as 1233 by 843, where about 87px fits. On the second screen the My Experience zoom goes down until the strips and Experience fit with the text at its step. When even that leaves less than 30px to spare, frame-fit.js sets `is-tight` on My Experience and its paragraphs take 14px, so the title keeps its distance from the strip above. The CSS variable on an element chooses the step, the script sets the size. Dialogs keep their own sizes (the Steam order modal is frozen with the checkout), and so does anything marked `data-ts-skip`. The lanyard badge in the hero is a picture of the card (screenshots used as its texture), so its text keeps the sizes it had when the screenshots were taken until they are captured again.

### Homepage nav dot (decision 13 Dec 2026)

On the homepage a 5px clay dot sits 4px under the nav link whose page matches the section on screen: About for My Experience, Consulting services for Services, Steam Analysis for Steam Analysis. From the top of My Experience to the end of Steam Analysis the dot belongs to the last of those sections whose top has crossed the line 45% down the frame, so the games strip between My Experience and Services never drops it. Sections without a page of their own (hero, Testimonials, FAQ, Contact) show no dot; Testimonials and FAQ keep their outline. Motion follows the animation principles (Michele, 13 Dec 2026): between links the head leaves first (`cubic-bezier(.3, 0, .1, 1.12)`, a hair of overshoot), the tail waits 10% of the move and catches up (`cubic-bezier(.65, 0, .25, 1)`), and the dot stretches into a thinner bar while it travels, keeping about the same area, then settles round; the move takes 400 to 640ms by distance. It pops in with overshoot over 440ms (`cubic-bezier(.34, 1.56, .64, 1)`) and shrinks out over 200ms. Reduced motion places it without motion.

The Steam Analysis buttons sit 56px under the copy (was 32px) and are larger (18px text, 19px by 32px padding), to fill the band's free space.

### Polish rules (decision 13 Dec 2026)

From an audit against a list of 17 polish tips, Michele asked to fix every clear-cut break. These rules now hold for new work:

- **Overlaps never fade one by one.** Elements that overlap (the homepage deck strip, the /steam-analysis/ sample fan) enter without per-item opacity: a clipping parent hides them and each slides in fully opaque, or the whole group fades as one.
- **Fades are eased.** An edge fade (masks, marquee shades, carousel edges, the slide wall) uses eased stops (smoothstep in eight steps), never a straight two-stop ramp, so the fade has no visible end line.
- **Shadows on clay are tinted.** A clay element's hairline shadow is `color-mix(in srgb, var(--clay) 45%, #000)` and its glow clay at 30%, not black. Dark cards keep the `--shadow-sm` and `--shadow-md` tokens.
- **Quote marks hang.** The homepage testimonials hang the opening quote mark outside the text edge (`hanging-punctuation: first`, or a negative first-line indent where it is not supported).
- **No text under 12px.** Labels, badges, table heads and chart labels are 12px or larger (51 rules raised from 10 to 11px on the homepage, About, Resources and the tool pages). On the homepage the floor is 14px, the smallest of its five text sizes (§3 Five-Sizes Rule).
- **Nothing scrolls sideways at 375px.** The game budget calculator's link row lost its extra 32px side padding on phones.

### Known breaks

Parts of the current site that break a principle and wait for a fix. Remove a line when it is fixed.

Retiring by decision (big visual changes, each needs Michele's yes before it ships):
- Slop 1: `.arrow` spans in primary buttons on about 20 pages.
- Slop 10: `dot-pulse` on the wordmark dot (every page), `book-call-pulse` (`assets/css/book-call.css`).

Smaller breaks (audit of the 26 live pages, 1 Dec 2026; the service titles, tool titles, calculator H1s, number columns, 404 button, tooltip dots, tools kicker and two "real" intensifiers were fixed the same day):
- Tip 4 and contrast: `ink-3` (`#5C6272`) is 3.2:1 on the dark paper, under the 4.5:1 WCAG AA minimum for small text. Fixed on `/about/` (dates, chip labels and breadcrumb now use `ink-2`), on `/privacy/` (meta lines and the "On this page" label, 5 Dec 2026) and on `/resources/ai-connector.html` (meta line and byline) and on the seven calculators in `/resources/tools/` (meta line and the new byline, 6 Dec 2026); the same `ink-3` small text remains on the other pages (meta lines, labels, captions). Raising the token touches every page, so it needs Michele's OK.
- Tip 8: most `<title>` tags are Title Case; change those only with Michele's OK, since they show in search results. The homepage, `/freelance-game-producer/`, `/resources/what-5050-means.html`, `/resources/tools/steam-sales-forecast-calculator.html` and `/resources/tools/steam-wishlist-target-calculator.html` titles are sentence case since 6 Dec 2026 (Michele's OK), and `/resources/tools/steam-launch-outlook-calculator.html` since 7 Dec 2026.
- Slop 16: "Real All-In Cost" in the game budget calculator `<title>`; same OK needed.
- Not checked by script, check on the page when touched: tips 2, 10, 13, 15, 18 (button proportions, baselines, side padding, heading spacing, small gaps) and tip 20 (hero CTA size: the homepage uses `.btn-lg`; `/steam-analysis/` has no button in the hero at all; the first CTAs are the tier cards).
- Exception, not a break: the homepage hero keeps its H1 "Ad-Hoc Production and Publishing support for the Game Industry" (decision 1 Dec 2026). Its kicker was removed with all other eyebrows on 12 Dec 2026.
- Exception, not a break: the AI assistant logos on `/resources/` and the connector page show their own brand colour at all times (Claude, Gemini and Mistral have one; ChatGPT, GitHub Copilot, Cursor and Windsurf are black and white brands and use `ink`). Decision 5 Dec 2026: these are third-party logos, not a second site accent, so the One Mustard Rule does not apply to them.
- Exception, not a break: the `/steam-analysis/` H1 "Steam Game Analysis for Developers and Publishers" stays as written (decision 30 Nov 2026).
