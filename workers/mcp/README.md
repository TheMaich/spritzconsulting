# Spritz MCP Worker

Public, read only MCP server at `https://spritzconsulting.com/mcp`. It exposes the
site's publishing calculators as tools so Claude and other MCP clients can call them.

| Tool | Page it mirrors |
| --- | --- |
| `calculate_publishing_break_even` | `/resources/tools/publishing-break-even-calculator.html` |
| `calculate_game_budget` | `/resources/tools/game-budget-calculator.html` |

The maths is in `shared/calc/` (pure modules, tested in `shared/calc/calc.test.mjs`).
The Worker imports it; wrangler bundles it, so there is nothing to copy by hand.

## Transport

MCP Streamable HTTP, stateless, JSON responses only. `POST /mcp` takes JSON-RPC 2.0
(single or batch). `GET /mcp` returns 405 because the server never pushes. No auth, no
cookies, no KV, no logging of request bodies. Nothing is stored.

## Test

```
node workers/mcp/test.mjs
node --test shared/calc/calc.test.mjs
```

Try it against a running Worker with the MCP inspector:

```
npx wrangler dev          # from this folder, serves http://localhost:8787/mcp
npx @modelcontextprotocol/inspector
```

## Deploy (not done yet)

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
- Only the two publishing tools exist. The Steam calculators use models validated in
  `scripts/validate-steam-models.mjs` and are a later phase.
