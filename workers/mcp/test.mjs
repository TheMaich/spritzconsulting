// Run with: node workers/mcp/test.mjs   (no dependencies)
import assert from 'node:assert/strict';
import worker from './worker.js';

let failed = 0;
async function test(name, fn) {
  try { await fn(); console.log('ok   ' + name); }
  catch (e) { failed++; console.log('FAIL ' + name + '\n     ' + (e && e.message)); }
}

const call = (body, init = {}) =>
  worker.fetch(new Request('https://spritzconsulting.com/mcp', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: typeof body === 'string' ? body : JSON.stringify(body),
    ...init,
  }));
const rpc = async (method, params, id = 1) => (await call({ jsonrpc: '2.0', id, method, params })).json();

await test('initialize echoes a supported protocol version', async () => {
  const r = await rpc('initialize', { protocolVersion: '2025-03-26', capabilities: {}, clientInfo: { name: 't', version: '1' } });
  assert.equal(r.result.protocolVersion, '2025-03-26');
  assert.ok(r.result.capabilities.tools);
});
await test('initialize advertises the Spritz icons', async () => {
  const r = await rpc('initialize', { protocolVersion: '2025-06-18' });
  const icons = r.result.serverInfo.icons;
  assert.ok(icons.length >= 1);
  for (const i of icons) assert.match(i.src, /^https:\/\/spritzconsulting\.com\/android-chrome-\d+x\d+\.png$/);
});
await test('/favicon.ico redirects to the site favicon', async () => {
  const res = await worker.fetch(new Request('https://x.workers.dev/favicon.ico'));
  assert.equal(res.status, 302);
  assert.equal(res.headers.get('location'), 'https://spritzconsulting.com/favicon.ico');
});
await test('initialize falls back to latest for an unknown version', async () => {
  const r = await rpc('initialize', { protocolVersion: '1999-01-01' });
  assert.equal(r.result.protocolVersion, '2025-06-18');
});
await test('notification gets 202 and no body', async () => {
  const res = await call({ jsonrpc: '2.0', method: 'notifications/initialized' });
  assert.equal(res.status, 202);
  assert.equal(await res.text(), '');
});
await test('tools/list returns every tool without internals', async () => {
  const r = await rpc('tools/list');
  assert.deepEqual(r.result.tools.map((t) => t.name), [
    'calculate_publishing_break_even', 'calculate_game_budget', 'calculate_steam_wishlist_target',
    'plan_simship_schedule', 'plan_console_physical_release', 'plan_launch_week',
    'project_steam_launch_wishlists', 'forecast_steam_sales',
  ]);
  for (const t of r.result.tools) {
    assert.equal(t.run, undefined);
    assert.equal(t.annotations.readOnlyHint, true);
    assert.equal(t.inputSchema.type, 'object');
  }
});
await test('break-even call matches the page maths', async () => {
  const r = await rpc('tools/call', { name: 'calculate_publishing_break_even', arguments: { srp: 29.99, budget: 150000 } });
  const sc = r.result.structuredContent;
  assert.equal(sc.netPerUnitRounded, 14.36);
  assert.equal(sc.unitsToRecoup.x1, Math.ceil(150000 / (29.99 * 0.70 * 0.80 * 0.90 * 0.95)));
  assert.match(r.result.content[0].text, /Net per copy: \$14\.36/);
});
await test('game budget call returns total and absolute link', async () => {
  const r = await rpc('tools/call', { name: 'calculate_game_budget', arguments: { devBudget: 250000, markupPct: 10, marketing: 100000, services: 75000 } });
  assert.equal(r.result.structuredContent.total, 450000);
  assert.equal(r.result.structuredContent.breakEvenLink, 'https://spritzconsulting.com/resources/tools/publishing-break-even-calculator.html?budget=450000');
});
await test('game budget without marketing and services returns estimates and the caveat', async () => {
  const r = await rpc('tools/call', { name: 'calculate_game_budget', arguments: { devBudget: 400000, markupPct: 10 } });
  const e = r.result.structuredContent.estimates;
  assert.equal(e.marketing.typical, 133000);
  assert.equal(e.services.typical, 120000);
  const text = r.result.content[0].text;
  assert.match(text, /Estimated marketing: \$80,000 to \$200,000, typically \$133,000/);
  assert.match(text, /Estimated total budget: \$620,000 to \$780,000, typically \$693,000/);
  assert.match(text, /not an offer/);
});
await test('out of range argument is a tool error, not a crash', async () => {
  const r = await rpc('tools/call', { name: 'calculate_publishing_break_even', arguments: { srp: 10, licenseFeePct: 80 } });
  assert.equal(r.result.isError, true);
  assert.match(r.result.content[0].text, /licenseFeePct/);
});
await test('missing, unknown and string arguments are rejected', async () => {
  for (const args of [{}, { srp: 10, foo: 1 }, { srp: '10' }, { srp: NaN }]) {
    const r = await rpc('tools/call', { name: 'calculate_publishing_break_even', arguments: args });
    assert.equal(r.result.isError, true, JSON.stringify(args));
  }
});
await test('unknown tool and unknown method are JSON-RPC errors', async () => {
  assert.equal((await rpc('tools/call', { name: 'nope', arguments: {} })).error.code, -32602);
  assert.equal((await rpc('nope')).error.code, -32601);
});
await test('malformed JSON gives parse error 400', async () => {
  const res = await call('{not json');
  assert.equal(res.status, 400);
  assert.equal((await res.json()).error.code, -32700);
});
await test('batch returns an array, notifications dropped', async () => {
  const res = await call([
    { jsonrpc: '2.0', id: 1, method: 'ping' },
    { jsonrpc: '2.0', method: 'notifications/initialized' },
    { jsonrpc: '2.0', id: 2, method: 'tools/list' },
  ]);
  const body = await res.json();
  assert.equal(body.length, 2);
});
await test('oversized body is refused', async () => {
  const res = await call('x'.repeat(20000));
  assert.equal(res.status, 413);
});
await test('GET is 405, OPTIONS is 204 with CORS, other paths 404', async () => {
  assert.equal((await worker.fetch(new Request('https://spritzconsulting.com/mcp'))).status, 405);
  const o = await worker.fetch(new Request('https://spritzconsulting.com/mcp', { method: 'OPTIONS' }));
  assert.equal(o.status, 204);
  assert.equal(o.headers.get('access-control-allow-origin'), '*');
  assert.equal((await worker.fetch(new Request('https://spritzconsulting.com/other', { method: 'POST' }))).status, 404);
});
await test('responses are never cached', async () => {
  const res = await call({ jsonrpc: '2.0', id: 1, method: 'ping' });
  assert.equal(res.headers.get('cache-control'), 'no-store');
});

await test('with AUTH_TOKEN set, POST needs the right bearer token', async () => {
  const env = { AUTH_TOKEN: 's3cret-token' };
  const body = JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'ping' });
  const mk = (auth) => new Request('https://x.workers.dev/mcp', { method: 'POST', body, headers: auth ? { Authorization: auth } : {} });
  assert.equal((await worker.fetch(mk(null), env)).status, 401);
  assert.equal((await worker.fetch(mk('Bearer wrong'), env)).status, 401);
  assert.equal((await worker.fetch(mk('Bearer s3cret-token-x'), env)).status, 401);
  assert.equal((await worker.fetch(mk('Bearer s3cret-token'), env)).status, 200);
  const pre = await worker.fetch(new Request('https://x.workers.dev/mcp', { method: 'OPTIONS' }), env);
  assert.equal(pre.status, 204);
});
await test('without AUTH_TOKEN the endpoint is open', async () => {
  const res = await worker.fetch(new Request('https://x/mcp', { method: 'POST', body: '{"jsonrpc":"2.0","id":1,"method":"ping"}' }), {});
  assert.equal(res.status, 200);
});

await test('wishlist target call matches the page model', async () => {
  const r = await rpc('tools/call', { name: 'calculate_steam_wishlist_target', arguments: { unitsTarget: 10447, months: 5, currentWishlists: 8000 } });
  const sc = r.result.structuredContent;
  const rate = 0.22 + 0.21 * 4 / 5;
  assert.equal(sc.wishlistsNeeded.typical, Math.ceil(10447 / rate));
  assert.equal(sc.gap.remaining, Math.ceil(10447 / rate - 8000));
  assert.match(r.result.content[0].text, /launch wishlists \(typical\)/);
});
await test('wishlist target rejects a non boolean prelaunch and months over 52', async () => {
  for (const args of [{ unitsTarget: 1000, prelaunch: 'yes' }, { unitsTarget: 1000, months: 60 }]) {
    const r = await rpc('tools/call', { name: 'calculate_steam_wishlist_target', arguments: args });
    assert.equal(r.result.isError, true, JSON.stringify(args));
  }
});

// The schedule tools use today's date, so pick dates well ahead of any run date.
const tool = (name, args) => rpc('tools/call', { name, arguments: args });
await test('simship call returns a dated schedule', async () => {
  const r = await tool('plan_simship_schedule', { releaseDate: '2031-10-14', platforms: ['pc', 'switch'] });
  assert.notEqual(r.result.isError, true, JSON.stringify(r.result));
  const m = r.result.structuredContent.milestones;
  assert.equal(m.at(-1).label, 'Release date');
  assert.ok(m.some((x) => x.label === 'Build submission' && x.platform === 'PC / Steam'));
  assert.match(r.result.content[0].text, /Oct 14, 2031: Release date/);
});
await test('simship rejects an unknown platform, a bad date and a past date', async () => {
  for (const args of [{ releaseDate: '2031-10-14', platforms: ['dreamcast'] }, { releaseDate: '14/10/2031', platforms: ['pc'] }, { releaseDate: '2001-01-01', platforms: ['pc'] }]) {
    const r = await tool('plan_simship_schedule', args);
    assert.equal(r.result.isError, true, JSON.stringify(args));
  }
});
await test('physical release call lists the rating bodies for the territories', async () => {
  const r = await tool('plan_console_physical_release', { releaseDate: '2031-10-14', territories: ['eu-uk', 'jp'] });
  const labels = r.result.structuredContent.milestones.map((x) => x.label);
  for (const l of ['CERO submission (JP)', 'PEGI submission (EU)', 'USK submission (DE)', 'Physical gold master ready']) assert.ok(labels.includes(l), l);
  assert.ok(!labels.includes('ESRB submission (NA)'));
});
await test('launch week call adds the Steam deadlines only with Steam', async () => {
  const withSteam = await tool('plan_launch_week', { releaseDate: '2031-03-12', platforms: ['steam'] });
  const without = await tool('plan_launch_week', { releaseDate: '2031-03-12', platforms: ['xbox'] });
  const has = (r) => r.result.structuredContent.actions.some((a) => a.action.startsWith('Latest date to submit the Steam build'));
  assert.equal(has(withSteam), true);
  assert.equal(has(without), false);
});
await test('launch outlook call validates bursts and returns three scenarios', async () => {
  const ok = await tool('project_steam_launch_wishlists', { followers: 3000, launchDate: '2031-05-01', followersLast30: 300, wishlistTarget: 50000, bursts: [{ date: '2031-02-20', followers: 2000, type: 'next-fest' }] });
  const sc = ok.result.structuredContent.scenarios;
  assert.ok(sc.low.wishlists < sc.base.wishlists && sc.base.wishlists < sc.high.wishlists);
  const bad = await tool('project_steam_launch_wishlists', { followers: 3000, launchDate: '2031-05-01', bursts: [{ date: '2031-02-20', followers: 2000, type: 'rocket' }] });
  assert.equal(bad.result.isError, true);
  assert.match(bad.result.content[0].text, /bursts\[0\]\.type/);
});
await test('sales forecast call matches the page model', async () => {
  const r = await tool('forecast_steam_sales', { wishlists: 30000, price: 19.99, actualWeek1: 4000 });
  const sc = r.result.structuredContent;
  assert.equal(sc.preLaunch.week1, 3000);
  assert.equal(sc.postLaunch.status, 'On track');
  assert.match(r.result.content[0].text, /Week 1 about 3,000 copies/);
});

if (failed) { console.log(`\n${failed} failed`); process.exit(1); }
console.log('\nall passed');
