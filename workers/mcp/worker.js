/**
 * Spritz Consulting MCP server (public, read only, stateless).
 *
 * POST /mcp   JSON-RPC 2.0 over the MCP Streamable HTTP transport, JSON responses only.
 * GET  /mcp   405 (this server never opens a server-initiated stream).
 *
 * Tools: calculate_publishing_break_even, calculate_game_budget, calculate_steam_wishlist_target.
 * The maths lives in shared/calc and is the same code path the site pages mirror.
 *
 * Privacy: no KV, no logging of request bodies, no cookies. Nothing is stored.
 * Auth: none in production. If the AUTH_TOKEN secret is set (staging), every POST needs
 * "Authorization: Bearer <token>".
 * Rate limiting is a Cloudflare rate limiting rule on /mcp, not code (see README).
 */

import { breakEven } from '../../shared/calc/break-even.mjs';
import { gameBudget } from '../../shared/calc/game-budget.mjs';
import { wishlistTarget } from '../../shared/calc/wishlist-target.mjs';

const SITE = 'https://spritzconsulting.com';
const SERVER_INFO = {
  name: 'spritz-consulting',
  title: 'Game publishing tools - Spritz Consulting',
  version: '0.1.0',
  // Shown by clients that read serverInfo.icons. The files are the site's own app icons.
  icons: [
    { src: SITE + '/android-chrome-512x512.png', mimeType: 'image/png', sizes: ['512x512'] },
    { src: SITE + '/android-chrome-192x192.png', mimeType: 'image/png', sizes: ['192x192'] },
  ],
};
const SUPPORTED_PROTOCOLS = ['2025-06-18', '2025-03-26', '2024-11-05'];
const MAX_BODY_BYTES = 16 * 1024;
const MAX_BATCH = 20;

const num = (description, min, max, extra = {}) => ({ type: 'number', description, minimum: min, maximum: max, ...extra });

const TOOLS = [
  {
    name: 'calculate_publishing_break_even',
    title: 'Publishing break-even calculator',
    description:
      'Works out the net revenue a game keeps per copy sold after platform share, regional pricing, ' +
      'publisher license fee, sales tax and refunds, and how many copies must sell to recoup a budget ' +
      '(1x, 2x and 3x). Same chain of deductions as spritzconsulting.com/resources/tools/publishing-break-even-calculator.html. ' +
      'Omitted factors use that page\'s starting values (0.70, 0.80, 0.90, 0.95, no license fee). ' +
      'These are round examples from the calculator, not measured figures: replace them with the game\'s own platform share, ' +
      'regional pricing, tax and refund numbers when they are known. Prices are in USD.',
    inputSchema: {
      type: 'object',
      properties: {
        srp: num('Suggested retail price per copy in USD, for example 29.99.', 0, 1000),
        budget: num('Project budget to recoup in USD. Leave out to skip the copies-to-recoup counts.', 0, 1e9),
        platformShare: num('Share of the price the platform leaves to the seller, 0 to 1. 0.70 means a 30% platform fee. Calculator starting value 0.70; use the actual fee.', 0, 1),
        regionalAdjuster: num('Average effect of regional pricing and currency, 0 to 1. Calculator starting value 0.80; depends on where the game sells.', 0, 1),
        licenseFeePct: num('Publisher license fee in percent of net, 0 to 50. Starting value 0; use the contract figure.', 0, 50),
        taxRetention: num('Share kept after sales tax and VAT, 0 to 1. Calculator starting value 0.90; depends on the markets.', 0, 1),
        returnRetention: num('Share kept after refunds and chargebacks, 0 to 1. Calculator starting value 0.95; use the game\'s own refund rate when known.', 0, 1),
      },
      required: ['srp'],
      additionalProperties: false,
    },
    annotations: { title: 'Publishing break-even calculator', readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    run: (a) => breakEven(a),
    summarize: (r) => {
      const u = r.unitsToRecoup;
      let t = `Net per copy: $${r.netPerUnitRounded.toFixed(2)} on an SRP of $${r.inputs.srp}.`;
      if (u) t += ` Copies to recoup $${r.inputs.budget.toLocaleString('en-US')}: ${u.x1.toLocaleString('en-US')} (1x), ${u.x2.toLocaleString('en-US')} (2x), ${u.x3.toLocaleString('en-US')} (3x).`;
      else if (r.inputs.budget > 0) t += ' Net per copy is zero, so the budget cannot be recouped.';
      return t;
    },
  },
  {
    name: 'calculate_game_budget',
    title: 'Game budget calculator',
    description:
      'Builds a game project budget: development, publisher markup on development, marketing and services. ' +
      'Marketing and services are usually set by the publisher, so leave them out when the user does not know them: ' +
      'the tool then estimates each as a low, typical and high amount from the development budget ' +
      '(marketing 20 to 50%, typically about a third; services 25 to 35%), from the author\'s experience as published on ' +
      'spritzconsulting.com/resources/tools/game-budget-calculator.html. Pass 0 only when there is truly none. ' +
      'Always tell the user these estimates are planning figures, not an offer: a publisher can put in more or less. ' +
      'Amounts are in USD. The result includes a link that opens the break-even calculator with the total of the given amounts.',
    inputSchema: {
      type: 'object',
      properties: {
        devBudget: num('Development budget in USD.', 0, 1e9),
        markupPct: num('Publisher markup on the development budget, in percent, 0 to 15. Starting value 0.', 0, 15),
        marketing: num('Marketing budget in USD. Leave out to get an estimate from the development budget.', 0, 1e9),
        services: num('Services budget (QA, localization, ports and similar) in USD. Leave out to get an estimate from the development budget.', 0, 1e9),
      },
      required: ['devBudget'],
      additionalProperties: false,
    },
    annotations: { title: 'Game budget calculator', readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    run: (a) => {
      const r = gameBudget(a);
      return r.breakEvenLink ? { ...r, breakEvenLink: 'https://spritzconsulting.com' + r.breakEvenLink } : r;
    },
    summarize: (r) => {
      const usd = (n) => '$' + Math.round(n).toLocaleString('en-US');
      const e = r.estimates;
      if (!e) {
        return `Total budget: ${usd(r.totalRounded)} ` +
          `(development ${usd(r.inputs.devBudget)}, markup ${usd(r.markupAmount)}, ` +
          `marketing ${usd(r.inputs.marketing)}, services ${usd(r.inputs.services)}).`;
      }
      const span = (x) => `${usd(x.low)} to ${usd(x.high)}, typically ${usd(x.typical)} ` +
        `(${x.percentOfDevelopment.low} to ${x.percentOfDevelopment.high}% of development)`;
      const parts = [`Development ${usd(r.inputs.devBudget)} plus markup ${usd(r.markupAmount)}.`];
      parts.push(e.marketing ? `Estimated marketing: ${span(e.marketing)}.` : `Marketing: ${usd(r.inputs.marketing)}.`);
      parts.push(e.services ? `Estimated services: ${span(e.services)}.` : `Services: ${usd(r.inputs.services)}.`);
      const t = e.totalWithEstimates;
      parts.push(`Estimated total budget: ${usd(t.low)} to ${usd(t.high)}, typically ${usd(t.typical)}.`);
      parts.push(e.note);
      return parts.join(' ');
    },
  },
  {
    name: 'calculate_steam_wishlist_target',
    title: 'Steam wishlist target calculator',
    description:
      'Works out how many Steam wishlists a game needs at launch to sell a target number of copies within a given ' +
      'number of months, in three tiers: typical, strong and weak. Same model as ' +
      'spritzconsulting.com/resources/tools/steam-wishlist-target-calculator.html. ' +
      'Typical uses the copies-per-wishlist curve for 2023-25 launches from Chris Zukowski (How to Market a Game, ' +
      'launch data that readers submitted for 160 games, Oct 2026): 0.22 copies per wishlist after 1 month, 0.43 after 6, 0.70 after 12, ' +
      'straight lines in between and flat after month 12. Strong divides Typical by 1.68 and Weak multiplies by 1.68; ' +
      '1.68 is the gap GameDiscoverCo measured between games with few and many wishlists per follower (May 2026). ' +
      'Applying it in both directions is an assumption, not a measured result. Also returns the 2020-22 curve for comparison. ' +
      'This is a planning target, not a sales forecast: quality, reviews, price, genre and timing are not modelled. ' +
      'Pairs with calculate_publishing_break_even: its copies to recoup can be the unitsTarget here.',
    inputSchema: {
      type: 'object',
      properties: {
        unitsTarget: num('Copies the game must sell, for example the copies needed to recoup a budget.', 0, 1e8),
        months: num('Months after launch by which the copies must be sold, 1 to 52. Default 5. The curve has data only up to 12.', 1, 52),
        currentWishlists: num('Wishlists the game has today. Leave out if unknown.', 0, 1e9),
        prelaunch: { type: 'boolean', description: 'True if the Steam page is not live yet, so the game starts from zero wishlists.' },
      },
      required: ['unitsTarget'],
      additionalProperties: false,
    },
    annotations: { title: 'Steam wishlist target calculator', readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    run: (a) => wishlistTarget(a),
    summarize: (r) => {
      const f = (n) => n.toLocaleString('en-US');
      const w = r.wishlistsNeeded;
      let t = `To sell ${f(r.inputs.unitsTarget)} copies within ${r.inputs.months} months: ${f(w.typical)} launch wishlists (typical), ` +
        `${f(w.strong)} (strong conversion), ${f(w.weak)} (weak conversion). Copies per wishlist used: ${r.copiesPerWishlist.toFixed(3)}.`;
      if (r.gap) t += r.gap.reached ? ' The current wishlists already reach the typical target.' : ` ${f(r.gap.remaining)} more wishlists needed for the typical target.`;
      if (r.beyondCurve) t += ' Past 12 months the curve is held flat, so treat the result with more caution.';
      return t;
    },
  },
];

const TOOL_BY_NAME = new Map(TOOLS.map((t) => [t.name, t]));

function publicTool(t) {
  const { run, summarize, ...rest } = t;
  return rest;
}

function validateArgs(schema, args) {
  if (args === undefined || args === null) args = {};
  if (typeof args !== 'object' || Array.isArray(args)) return 'Arguments must be an object.';
  for (const key of Object.keys(args)) {
    if (!(key in schema.properties)) return `Unknown argument "${key}".`;
  }
  for (const key of schema.required || []) {
    if (args[key] === undefined) return `Missing required argument "${key}".`;
  }
  for (const [key, spec] of Object.entries(schema.properties)) {
    const v = args[key];
    if (v === undefined) continue;
    if (spec.type === 'boolean') {
      if (typeof v !== 'boolean') return `"${key}" must be true or false.`;
      continue;
    }
    if (typeof v !== 'number' || !Number.isFinite(v)) return `"${key}" must be a number.`;
    if (v < spec.minimum || v > spec.maximum) return `"${key}" must be between ${spec.minimum} and ${spec.maximum}.`;
  }
  return null;
}

const rpcResult = (id, result) => ({ jsonrpc: '2.0', id, result });
const rpcError = (id, code, message) => ({ jsonrpc: '2.0', id: id === undefined ? null : id, error: { code, message } });

// Returns a response object, or null for notifications (no reply).
function handleMessage(msg) {
  if (!msg || typeof msg !== 'object' || msg.jsonrpc !== '2.0' || typeof msg.method !== 'string') {
    return rpcError(msg && msg.id, -32600, 'Invalid Request');
  }
  const isNotification = msg.id === undefined;
  if (isNotification) return null;

  switch (msg.method) {
    case 'initialize': {
      const asked = msg.params && msg.params.protocolVersion;
      const protocolVersion = SUPPORTED_PROTOCOLS.includes(asked) ? asked : SUPPORTED_PROTOCOLS[0];
      return rpcResult(msg.id, {
        protocolVersion,
        capabilities: { tools: { listChanged: false } },
        serverInfo: SERVER_INFO,
        instructions:
          'Calculators from Spritz Consulting for game publishing deals. All money is in USD. ' +
          'Results are estimates from the factors you pass in, not forecasts of sales.',
      });
    }
    case 'ping':
      return rpcResult(msg.id, {});
    case 'tools/list':
      return rpcResult(msg.id, { tools: TOOLS.map(publicTool) });
    case 'tools/call': {
      const params = msg.params || {};
      const tool = TOOL_BY_NAME.get(params.name);
      if (!tool) return rpcError(msg.id, -32602, `Unknown tool "${params.name}".`);
      const problem = validateArgs(tool.inputSchema, params.arguments);
      if (problem) {
        return rpcResult(msg.id, { isError: true, content: [{ type: 'text', text: problem }] });
      }
      const result = tool.run(params.arguments || {});
      return rpcResult(msg.id, {
        content: [{ type: 'text', text: tool.summarize(result) }],
        structuredContent: result,
      });
    }
    default:
      return rpcError(msg.id, -32601, `Method not found: ${msg.method}`);
  }
}

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Accept, Authorization, Mcp-Protocol-Version, Mcp-Session-Id',
  'Access-Control-Max-Age': '86400',
};

function respond(status, body) {
  const headers = { ...CORS, 'Cache-Control': 'no-store' };
  if (body === undefined) return new Response(null, { status, headers });
  headers['Content-Type'] = 'application/json; charset=utf-8';
  return new Response(JSON.stringify(body), { status, headers });
}

// Constant-time string compare so the token cannot be guessed from response timing.
function safeEqual(a, b) {
  const enc = new TextEncoder();
  const x = enc.encode(a), y = enc.encode(b);
  let diff = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) diff |= (x[i] || 0) ^ (y[i] || 0);
  return diff === 0;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    // Clients that look up a favicon on the Worker's own host (the workers.dev staging URL)
    // get the site's favicon. On spritzconsulting.com the route is /mcp* only, so this never runs there.
    if (url.pathname === '/favicon.ico') {
      return new Response(null, { status: 302, headers: { Location: SITE + '/favicon.ico', 'Cache-Control': 'public, max-age=86400' } });
    }
    if (url.pathname !== '/mcp' && url.pathname !== '/mcp/') return respond(404, { error: 'Not found' });

    if (request.method === 'OPTIONS') return respond(204);
    if (request.method === 'GET') {
      return new Response(null, { status: 405, headers: { ...CORS, Allow: 'POST, OPTIONS', 'Cache-Control': 'no-store' } });
    }
    if (request.method !== 'POST') {
      return new Response(null, { status: 405, headers: { ...CORS, Allow: 'POST, OPTIONS', 'Cache-Control': 'no-store' } });
    }

    if (env && env.AUTH_TOKEN) {
      const m = /^Bearer (.+)$/.exec(request.headers.get('Authorization') || '');
      if (!m || !safeEqual(m[1], env.AUTH_TOKEN)) {
        return new Response(JSON.stringify(rpcError(null, -32001, 'Unauthorized')), {
          status: 401,
          headers: { ...CORS, 'Content-Type': 'application/json; charset=utf-8', 'WWW-Authenticate': 'Bearer', 'Cache-Control': 'no-store' },
        });
      }
    }

    const declared = parseInt(request.headers.get('Content-Length') || '0', 10);
    if (declared > MAX_BODY_BYTES) return respond(413, rpcError(null, -32600, 'Request too large'));
    const raw = await request.text();
    if (raw.length > MAX_BODY_BYTES) return respond(413, rpcError(null, -32600, 'Request too large'));

    let payload;
    try {
      payload = JSON.parse(raw);
    } catch {
      return respond(400, rpcError(null, -32700, 'Parse error'));
    }

    if (Array.isArray(payload)) {
      if (payload.length === 0 || payload.length > MAX_BATCH) return respond(400, rpcError(null, -32600, 'Invalid batch size'));
      const replies = payload.map(handleMessage).filter((r) => r !== null);
      return replies.length ? respond(200, replies) : respond(202);
    }

    const reply = handleMessage(payload);
    return reply === null ? respond(202) : respond(200, reply);
  },
};
