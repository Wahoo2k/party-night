// The server functions, really run: each one against a throwaway Postgres on this computer, with stand-ins for sign-in,
// Stripe and email (test/_server.mjs). What a customer is promised and what the limits promise us (27 Dec 2026).
// Where Postgres or the "postgres" package is missing (GitHub's test run has no package) only the first part runs, and it says so:
//   npm i --prefix /tmp/lab postgres@3.4.5 && node test/server.test.js
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { canRun, startServer } from './_server.mjs';

const read = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8'), FN = ['party', 'party-stripe', 'party-ops', 'party-mail', 'party-code', 'party-words', 'party-testflags'];
for (const f of FN) assert.ok(!/error: e instanceof Error \? e\.message/.test(read(`supabase/functions/${f}/index.ts`)), f + ': a database or Stripe error is never read out to whoever asked');
{ // A tester flag's picture is a picture: only a picture's own letters are saved, and the admin page escapes it as everything else.
  const m = /\/\^data:image\\\/jpeg;base64,.*?\$\//.exec(read('supabase/functions/party-testflags/index.ts')); assert.ok(m, 'party-testflags checks the whole picture');
  const ok = new RegExp(m[0].slice(1, -1)); assert.ok(ok.test('data:image/jpeg;base64,/9j/4AAQ==')); assert.ok(!ok.test('data:image/jpeg;base64,not a picture'));
  assert.ok(!/src="\$\{r\.img\}"/.test(read('site/admin.js')), 'the admin page escapes the picture');
}
if (!canRun()) { console.log('ok server (first part only: Postgres or the "postgres" package is not here)'); process.exit(0); }

const s = await startServer(), { db } = s, quiet = console.error; console.error = () => {};
const tvid = n => ('tv' + n + 'x'.repeat(30)).slice(0, 24), HUNG = Symbol('hung'), many = (n, f) => Promise.all(Array.from({ length: n }, (_, i) => f(i)));
const inTime = p => Promise.race([p, new Promise(r => setTimeout(r, 5000, HUNG))]);
const me = async who => (await s.call('party', { action: 'me' }, { as: who.token })).body;
const count = async t => (await db.unsafe('select count(*)::int as n from ' + t))[0].n;
let bad = 0; const test = async (name, f) => { try { await f(); console.log('  ok', name); } catch (e) { bad++; console.log('  FAILED', name, '\n    ', e.message.split('\n').slice(0, 6).join('\n     ')); } };

const tom = await s.person('tom@x.test', { admin: true });
await test('only a confirmed address counts as an admin\'s', async () => {
  const fake = await s.person('boss@x.test', { admin: true, confirmed: false });
  assert.equal((await s.call('party', { action: 'mint', grants: 'everything' }, { as: fake.token })).status, 403); assert.equal((await s.call('party', { action: 'gifts' }, { as: fake.token })).status, 403);
  assert.equal((await me(fake)).admin, false); assert.equal(await count('party.gift_codes'), 0);
  await s.call('party', { action: 'link', tv: tvid('F') }, { as: fake.token }); assert.equal((await s.call('party', { action: 'tv', tv: tvid('F') })).body.admin, false);
  assert.equal((await s.call('party', { action: 'mint', grants: 'everything' }, { as: tom.token })).status, 200);
});
await test('only admins reach the admin actions', async () => {
  const c = await s.person('cust@x.test');
  for (const as of [undefined, 'made-up', c.token]) {
    for (const action of ['overview', 'setflags', 'grant', 'revoke', 'refund']) assert.equal((await s.call('party-ops', { action, id: 1, email: 'cust@x.test', what: 'everything' }, { as })).status, 403, action);
    for (const action of ['list', 'img']) assert.equal((await s.call('party-testflags', { action, id: 1 }, { as })).status, 403, action);
    for (const action of ['gifts', 'mint']) assert.ok([401, 403].includes((await s.call('party', { action, grants: 'everything' }, { as })).status), action);
  }
});
await test('the admin page opens whatever numbers were counted', async () => {
  for (const st of [1e12, -1e12, 1.5, '1']) await s.call('party-ops', { action: 'ev', sid: 'a', events: [{ k: 'fps', g: 'x', d: { ms: 1000, f: 1, st } }] });
  await db`insert into party.events (kind, game, data) values ('fps', 'x', '{"ms":1000,"f":1,"st":1000000000000}')`;   // one that got in before the fix
  const r = await s.call('party-ops', { action: 'overview', who: 'all' }, { as: tom.token }); assert.equal(r.status, 200); assert.equal(r.body.totals.full, false);
});
await test('counts, words and answers have limits, per caller and in all', async () => {
  await db`truncate party.events`;
  for (let i = 0; i < 60; i++) await s.call('party-ops', { action: 'ev', sid: 'a', events: Array(25).fill({ k: 'report', label: 'x'.repeat(500) }) }, { ip: '198.51.100.7', headers: { 'x-forwarded-for': '10.0.0.' + i } });
  assert.ok(await count('party.events') <= 400, 'counts from one address in a minute');
  await s.call('party-ops', { action: 'ev', sid: 'b', events: [{ k: 'view' }] }, { ip: '198.51.100.8' }); assert.ok((await db`select 1 from party.events where sid = 'b'`).length, 'everybody else is still counted');
  for (let i = 0; i < 60; i++) { await s.call('party-words', { action: 'add', tv: 'made-up-' + i, cat: 'cat' + i, words: Array.from({ length: 40 }, (_, k) => 'word ' + k) }); await s.call('party', { action: 'survey', q: 'made up question ' + i, answers: Array.from({ length: 40 }, (_, k) => ({ t: 'answer ' + k })) }); }
  assert.ok(await count('party.word_seen') <= 1500 && await count('party.survey_answers') <= 1500);
  // Many addresses: the size stops it. 61 MB of counts, then one more.
  await db`insert into party.events (kind, label) select 'view', repeat(md5(i::text), 5) from generate_series(1, 290000) i`;
  const n = await count('party.events'); assert.equal((await s.call('party-ops', { action: 'ev', events: [{ k: 'view' }] }, { ip: '198.51.100.9' })).status, 200); assert.equal(await count('party.events'), n, 'full: nothing more is saved');
  assert.equal((await s.call('party-ops', { action: 'overview' }, { as: tom.token })).body.totals.full, true, 'and the admin page says so'); await db`truncate party.events`;
});
await test('access codes: tries are limited, and a one-use code opens one screen', async () => {
  await db`insert into party.screen_codes (code, max_uses) values ('REVIEWER22', 1)`; let let_in = 0;
  for (let i = 0; i < 100; i++) if ((await s.call('party-code', { action: 'use', tv: tvid('g' + i), code: 'GUESS' + i }, { ip: '198.51.100.20' })).status !== 429) let_in++;
  assert.equal(let_in, 30); const r = await many(5, i => s.call('party-code', { action: 'use', tv: tvid('r' + i), code: 'reviewer-22' }, { ip: '198.51.100.2' + (i + 1) }));
  assert.equal(r.filter(x => x.status === 200).length, 1, 'a one-use code opens one screen');
});
await test('the screen limit holds when links arrive together', async () => {
  const b = await s.person('b@x.test'), r = await many(12, i => s.call('party', { action: 'link', tv: tvid('L' + i), label: 'TV<b>' + i }, { as: b.token }));
  assert.equal(r.filter(x => x.status === 200).length, 4); assert.equal(await count(`party.tvs where user_id = '${b.id}'`), 4); assert.ok((await me(b)).tvs.every(t => /^TVb\d+$/.test(t.label)));
  const id = (await db`select tv_id from party.tvs where user_id = ${b.id} limit 1`)[0].tv_id; assert.equal((await s.call('party', { action: 'link', tv: id }, { as: b.token })).status, 200, 'linking one of them again is fine');
});
await test('gift codes: a one-use code works once, and nobody waits for ever', async () => {
  await db`insert into party.gift_codes (code, grants, max_uses) values ('ONESHOT001', 'gamenight', 1), ('PACKCODE02', 'family', 10)`;
  const p = await many(8, i => s.person(`g${i}@x.test`)), r = await inTime(Promise.all(p.map(x => s.call('party', { action: 'redeem', code: 'ONESHOT001' }, { as: x.token }))));
  assert.notEqual(r, HUNG, 'everyone gets an answer'); assert.equal(r.filter(x => x.status === 200).length, 1);
  const q = await Promise.all(p.map(x => s.call('party', { action: 'redeem', code: 'PACKCODE02' }, { as: x.token }))); assert.equal(q.filter(x => x.status === 200).length, 8);
  assert.match((await s.call('party', { action: 'redeem', code: 'PACKCODE02' }, { as: p[0].token })).body.error, /already used/);
});
await test('gift codes: two 30-day passes add up to 60 days', async () => {
  await db`insert into party.gift_codes (code, grants, days) values ('PASSCODE01', 'pass', 30), ('PASSCODE02', 'pass', 30)`; const c = await s.person('c@x.test');
  await Promise.all(['PASSCODE01', 'PASSCODE02'].map(code => s.call('party', { action: 'redeem', code }, { as: c.token })));
  assert.equal(Math.round((new Date((await me(c)).passEnds) - Date.now()) / 864e5), 60);
});
await test('email: one to an address, five an hour from a caller', async () => {
  const r = await many(30, () => s.call('party-mail', { action: 'send', email: 'stranger@x.test' }, { ip: '198.51.100.40' })); assert.equal(s.out.mail.length, 1);
  assert.ok(r.every(x => !('again' in x.body)), 'nobody is told who is on the list');
  s.out.mail.length = 0; await many(20, i => s.call('party-mail', { action: 'send', email: `p${i}@x.test` }, { ip: '198.51.100.41', headers: { 'x-forwarded-for': `10.1.1.${i}` } })); assert.equal(s.out.mail.length, 5);
  s.onMail = () => new Response('{}', { status: 500 }); assert.equal((await s.call('party-mail', { action: 'send', email: 'later@x.test' }, { ip: '198.51.100.42' })).status, 502); s.onMail = null;
  assert.equal((await s.call('party-mail', { action: 'send', email: 'later@x.test' }, { ip: '198.51.100.42' })).status, 200, 'one that could not go can be asked for again');
});
await test('tester flags: only from an admin\'s screen, only a real picture', async () => {
  await db`insert into party.tvs (tv_id, user_id) values (${tvid('ADM')}, ${tom.id})`; assert.equal((await s.call('party-testflags', { action: 'add', tv: tvid('nobody') })).status, 403);
  for (const img of ['data:image/jpeg;base64,not a picture', 'data:image/jpeg;base64,AAAA']) await s.call('party-testflags', { action: 'add', tv: tvid('ADM'), img });
  assert.deepEqual((await db`select img from party.tester_flags order by id`).map(r => r.img), [null, 'data:image/jpeg;base64,AAAA']);
});
const buy = (id, who, item, more = {}) => ({ id: 'cs_' + id, metadata: { item, user_id: who.id }, payment_status: 'paid', payment_intent: 'pi_' + id, customer: null, ...more });
await test('Stripe: only signed, fresh messages count, and each counts once', async () => {
  const u = await s.person('u@x.test'), c = buy('1', u, 'bundle'), T = 'checkout.session.completed';
  assert.equal((await s.stripe(T, c, { secret: 'guess' })).status, 400); assert.equal((await s.stripe(T, c, { at: Math.floor(Date.now() / 1000) - 400 })).status, 400); assert.equal((await s.call('party-stripe', { type: T })).status, 400);
  await s.stripe(T, { ...c, payment_status: 'unpaid' }); assert.deepEqual((await me(u)).packs, [], 'nothing before the money');
  await many(4, () => s.stripe(T, c, { id: 'evt_same' })); await s.stripe(T, c); assert.equal(await count(`party.purchases where user_id = '${u.id}'`), 1); assert.equal((await me(u)).packs.length, 3);
});
await test('Stripe: a message that could not be saved is taken again', async () => {
  const c = buy('late', { id: '00000000-0000-4000-8000-000000000001' }, 'family'); assert.equal((await s.stripe('checkout.session.completed', c, { id: 'evt_again' })).status, 500);
  await db`insert into auth.users (id, email) values ('00000000-0000-4000-8000-000000000001', 'x@x.test')`; assert.equal((await s.stripe('checkout.session.completed', c, { id: 'evt_again' })).body, 'ok'); assert.equal(await count("party.purchases where stripe_session = 'cs_late'"), 1);
});
await test('Stripe: refunds, chargebacks and won disputes', async () => {
  const u = await s.person('r@x.test'); await s.stripe('checkout.session.completed', buy('2', u, 'family'));
  await s.stripe('charge.refunded', { refunded: false, payment_intent: 'pi_2' }); assert.equal((await me(u)).packs.length, 1, 'a part refund changes nothing');
  await s.stripe('charge.dispute.created', { payment_intent: 'pi_2', status: 'warning_needs_response' }); assert.equal((await me(u)).packs.length, 1, 'nor does a question from the bank');
  await s.stripe('charge.dispute.funds_withdrawn', { payment_intent: 'pi_2' }); assert.equal((await me(u)).packs.length, 0, 'the money went back');
  await s.stripe('charge.dispute.funds_reinstated', { payment_intent: 'pi_2' }); assert.equal((await me(u)).packs.length, 1, 'we won it');
  await s.stripe('charge.refunded', { refunded: true, payment_intent: 'pi_2' }); assert.equal((await me(u)).packs.length, 0); await s.stripe('charge.dispute.funds_reinstated', { payment_intent: 'pi_2' }); assert.equal((await me(u)).packs.length, 0, 'refunded stays refunded');
  await s.stripe('charge.refunded', { refunded: true, payment_intent: 'pi_3' }); await s.stripe('checkout.session.completed', buy('3', u, 'bignight')); assert.equal((await me(u)).packs.length, 0, 'a refund heard before its purchase');
});
await test('Stripe: a pass ends when it ends, whatever order the messages come in', async () => {
  const w = await s.person('w@x.test'), sub = { id: 'sub_1', status: 'active', current_period_end: Math.floor(Date.now() / 1000) + 3e7 }, up = x => s.stripe('customer.subscription.updated', { ...sub, ...x });
  await up({}); await s.stripe('checkout.session.completed', buy('4', w, 'pass_year', { payment_intent: null, subscription: 'sub_1' })); assert.equal((await me(w)).pass, true);
  await up({ status: 'past_due' }); assert.equal((await me(w)).pass, true); await up({ status: 'unpaid' }); assert.equal((await me(w)).pass, false); await up({}); assert.equal((await me(w)).pass, true, 'paid after all');
  await s.stripe('customer.subscription.deleted', { ...sub, status: 'canceled' }); assert.equal((await me(w)).pass, false); await up({}); assert.equal((await me(w)).pass, false, 'an older message arriving late');
});
await test('prices, products and the return address are the server\'s own', async () => {
  const c = await s.person('k@x.test'), go = x => s.call('party', { action: 'checkout', back: 'https://couchcommotion.com/site/account.html', ...x }, { as: c.token }); s.out.stripe.length = 0;
  assert.equal((await go({ item: 'bundle', cents: 1, price: 1, user_id: tom.id, metadata: { item: 'everything' } })).status, 200);
  const f = s.out.stripe[0][1]; assert.equal(f['line_items[0][price_data][unit_amount]'], '2999'); assert.equal(f['metadata[user_id]'], c.id); assert.equal(f['metadata[item]'], 'bundle');
  for (const x of [{ item: 'everything' }, { item: 'pass_year' }, { item: 'mystery' }, { item: 'constructor' }, { item: 'bundle', back: 'https://evil.test/' }, { item: 'bundle', back: 'javascript:alert(1)' }]) assert.equal((await go(x)).status, 400, JSON.stringify(x));
  assert.deepEqual((await me(c)).packs, [], 'opening the "bought" page gives nothing');
  assert.equal((await me(c)).manage, false); await s.stripe('checkout.session.completed', buy('5', c, 'pass_year', { payment_intent: null, subscription: 'sub_5', customer: 'cus_5' })); assert.equal((await me(c)).manage, true, 'a subscriber has a Stripe page');
});
await test('empty and odd bodies get an answer, and other websites get no permission', async () => {
  for (const f of FN) for (const raw of ['', 'null', '[]', '7', '{"action":{}}']) { const r = await s.call(f, null, { raw }); assert.ok(r.status >= 400 && r.status < 500, `${f} ${raw}: ${r.status}`); }
  for (const f of FN.filter(x => x !== 'party-stripe')) assert.equal((await s.call(f, {}, { headers: { origin: 'https://evil.test' } })).headers.get('access-control-allow-origin'), 'https://couchcommotion.com', f);
});
console.error = quiet; await s.stop();
console.log(bad ? `${bad} FAILED` : 'ok server'); process.exit(bad ? 1 : 0);
