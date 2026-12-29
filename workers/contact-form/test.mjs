// Run: node workers/contact-form/test.mjs
import assert from 'node:assert/strict';
import worker from './worker.js';

console.log = () => {};
async function send({ kvFails = false, answer = '{"ok":true}', ip = '1.1.1.1', kv = new Map() } = {}) {
  const puts = [], mails = [], pending = [];
  globalThis.fetch = async (url, init) => { mails.push(JSON.parse(init.body)); return new Response(answer); };
  const env = {
    NOTIFY_WEBHOOK_URL: 'https://mail.test/', NOTIFY_SECRET: 's',
    CONTACT_SUBMISSIONS: {
      async get(k) { return kv.get(k) ?? null; },
      async put(k, v, o) { if (kvFails) throw new Error('KV put() limit exceeded'); kv.set(k, v); puts.push({ k, v, ttl: o && o.expirationTtl }); },
    },
  };
  const body = JSON.stringify({ email: 'a@b.co', message: 'hello' });
  const res = await worker.fetch(new Request('https://spritzconsulting.com/api/contact', { method: 'POST', headers: { 'CF-Connecting-IP': ip }, body }), env, { waitUntil: (p) => pending.push(p) });
  const mailsAtAnswer = pending.length;
  await Promise.all(pending);
  return { status: res.status, saves: puts.filter((p) => p.k.startsWith('submission:')), mails, background: mailsAtAnswer };
}

// Saved once, deleted after 24 months, email sent in the background.
let r = await send();
assert.deepEqual([r.status, r.saves.length, r.saves[0].ttl, r.mails.length, r.background], [200, 1, 730 * 86400, 1, 1]);

// The email fails: the visitor still gets a success and the record says so, with the same expiry.
r = await send({ answer: '{"ok":false,"error":"unauthorized"}' });
assert.deepEqual([r.status, r.saves.length, r.saves[1].ttl, JSON.parse(r.saves[1].v).notified], [200, 2, 730 * 86400, false]);

// KV refuses writes: the email carries the message; if that fails too, the visitor sees an error.
r = await send({ kvFails: true });
assert.deepEqual([r.status, r.mails.length], [200, 1]);
assert.equal((await send({ kvFails: true, answer: 'no' })).status, 503);

// Three messages per address per window.
const kv = new Map(), codes = [];
for (let i = 0; i < 4; i++) codes.push((await send({ kv })).status);
assert.deepEqual(codes, [200, 200, 200, 429]);

console.info('all passed');
