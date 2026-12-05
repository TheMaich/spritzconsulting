# Spritz MCP Worker

Public, read only MCP server at `https://spritzconsulting.com/mcp`. It exposes the
site's publishing calculators as tools so Claude and other MCP clients can call them.

| Tool | Page it mirrors |
| --- | --- |
| `calculate_publishing_break_even` | `/resources/tools/publishing-break-even-calculator.html` |
| `calculate_game_budget` | `/resources/tools/game-budget-calculator.html` |
| `calculate_steam_wishlist_target` | `/resources/tools/steam-wishlist-target-calculator.html` |
| `plan_simship_schedule` | `/resources/tools/simship-calculator.html` |
| `plan_console_physical_release` | `/resources/tools/console-physical-release-planner.html` |
| `plan_launch_week` | `/resources/tools/launch-week-planner-helper.html` |
| `project_steam_launch_wishlists` | `/resources/tools/steam-launch-outlook-calculator.html` |
| `forecast_steam_sales` | `/resources/tools/steam-sales-forecast-calculator.html` |

The maths is in `shared/calc/` (pure modules, tested in `shared/calc/calc.test.mjs` and
`shared/calc/planners.test.mjs`). The two Steam projection tools call `assets/js/steam-models.js`,
the file the pages load, through `shared/calc/steam.mjs`. The Worker imports all of it; wrangler
bundles it, so there is nothing to copy by hand.

The three planners and the launch outlook depend on today's date. They work in UTC calendar
days; the pages use the visitor's local calendar.

As of 5 Dec 2026 production serves only the first three tools: the directory submission
lists those three. The other five run on staging until the listing is approved.

## Transport

MCP Streamable HTTP, stateless, JSON responses only. `POST /mcp` takes JSON-RPC 2.0
(single or batch). `GET /mcp` returns 405 because the server never pushes. No auth in production, no
cookies, no KV, no logging of request bodies. Nothing is stored.

## Test

```
node workers/mcp/test.mjs
node --test shared/calc/calc.test.mjs shared/calc/planners.test.mjs
```

Try it against a running Worker with the MCP inspector:

```
npx wrangler dev          # from this folder, serves http://localhost:8787/mcp
npx @modelcontextprotocol/inspector
```

## Staging (private test copy)

A second Worker, `spritz-mcp-staging`, runs the same code on a `workers.dev` URL with no
route on the site. It is gated by a bearer token, so only you can call it.

1. Pick a long random token, then store it as a secret (it stays out of git):

   ```
   npx wrangler secret put AUTH_TOKEN --env staging
   ```

2. Deploy it from this folder:

   ```
   npx wrangler deploy --env staging
   ```

   Wrangler prints the URL: `https://spritz-mcp-staging.<your-subdomain>.workers.dev`.

3. In Claude add a custom connector with URL `<that URL>/mcp` and send the token in an
   `Authorization: Bearer <token>` header if the connector form has an auth or header field.
   The MCP inspector also accepts a custom header.

4. Quick check from a terminal (PowerShell):

   ```
   curl.exe -s -X POST https://spritz-mcp-staging.<your-subdomain>.workers.dev/mcp -H "Authorization: Bearer <token>" -H "Content-Type: application/json" -d "{\"jsonrpc\":\"2.0\",\"id\":1,\"method\":\"tools/list\"}"
   ```

Without the header the answer is `401`. Production has no `AUTH_TOKEN`, so it stays open.
`workers_dev = false` at the top of `wrangler.toml` keeps the production Worker off `workers.dev`.

## Deploy to production (not done yet)

1. From this folder: `npx wrangler deploy`. The routes in `wrangler.toml` claim
   `spritzconsulting.com/mcp*` and `www.spritzconsulting.com/mcp*`.
2. Add a Cloudflare rate limiting rule for `http.request.uri.path eq "/mcp"` (for example
   60 requests per minute per IP). The Worker has no rate limit of its own on purpose,
   so it needs no storage.
3. If the `edge-cache` Worker is deployed, check it passes POST on `/mcp` through
   untouched (it only caches HTML GETs).
4. Add the site changes in the same release: a line in `/privacy/` (the endpoint sees
   IP addresses at Cloudflare like any page and keeps nothing), a link on `/resources/tools/`,
   and a mention in `llms.txt`.

## Adding a tool

Put the pure function in `shared/calc/`, add tests, then add an entry to `TOOLS` in
`worker.js` with a JSON schema whose ranges match the page inputs. Keep descriptions
free of claims that have no source.

## Known gaps

- Pages still carry their own copy of each formula. The drift test in
  `shared/calc/calc.test.mjs` fails if the page and the module disagree.
- The console physical release page adds days in milliseconds in local time, so a range that
  crosses a clock change can land one day early (CERO for a 14 Oct 2027 release shows 25 Mar,
  the tool gives 26 Mar). The simship page has the same `addDays`. The tools use UTC and are
  not affected.
