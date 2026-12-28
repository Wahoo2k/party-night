// Play tickets: the server's half (supabase/functions/party/ticket.js) makes them, the browser's half (js/ticket.js)
// reads them. Keys are made here for the run; none is kept.
import assert from 'node:assert';
import { ownedFrom, ticketFacts, signTicket, makeTicket, loadKey, okPrint, okGame, GRACE_DAYS, END_SLACK_HOURS, TRY_HOURS, LATE_DAYS } from '../supabase/functions/party/ticket.js';
import { checkTicket, readTicket, whyNot, needsTicket, hostPrint, SKEW, MODE } from '../js/ticket.js';
import { TICKETS, TICKET_KEYS } from '../js/config.js';
import { FREE, PACKS, ANY_PACK } from '../js/packs.js';

const DAY = 864e5, HOUR = 36e5, T0 = Date.parse('2026-12-24T20:00:00Z'), sec = ms => Math.floor(ms / 1000);
async function newSigner(kid) {
  const kp = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
  const priv = await crypto.subtle.exportKey('jwk', kp.privateKey), pub = await crypto.subtle.exportKey('jwk', kp.publicKey);
  return { signer: await loadKey(JSON.stringify({ ...priv, kid })), pub: { kty: 'EC', crv: 'P-256', x: pub.x, y: pub.y } };
}
const A = await newSigner('t1'), B = await newSigner('t2');
const keys = { t1: A.pub };
const tvKey = { x: 'tvkeyx', y: 'tvkeyy' }, hk = await hostPrint(tvKey), otherHk = await hostPrint({ x: 'other', y: 'tv' });
assert.ok(okPrint(hk) && hk !== otherHk, 'a screen\'s print is short, stable and its own');
const LAUNCH = ['gamenight', 'family', 'bignight'], SERVER_PACKS = [...LAUNCH, 'mystery', 'showtime', 'quiet', 'stakes', 'wild'];
const own = rows => ownedFrom(rows, SERVER_PACKS, LAUNCH, T0);
const ticket = async (input, s = A) => (await makeTicket(s.signer, { hk, now: T0, ...input })).ticket;
const paidGame = PACKS.find(p => p.id === 'gamenight').games[0], otherPaid = PACKS.find(p => p.id === 'family').games[0], held = PACKS.find(p => p.id === 'quiet').games[0];
const at = ms => sec(T0 + ms);

// ---- as committed, nothing is switched on ----
assert.equal(TICKETS, 'off', 'tickets are off until Tom turns them on');
assert.deepEqual(TICKET_KEYS, {}, 'no key is shipped until Tom makes one');
assert.equal(MODE, 'off');

// ---- what an account owns (the same answers as before the move into ticket.js) ----
assert.deepEqual(own([]), { packs: [], pass: false, passEnds: null, passItem: null });
assert.deepEqual(own([{ item: 'family', status: 'paid', period_end: null }]).packs, ['family']);
assert.deepEqual(own([{ item: 'bundle', status: 'paid', period_end: null }]).packs, LAUNCH);
assert.deepEqual(own([{ item: 'everything', status: 'paid', period_end: null }]).packs, SERVER_PACKS);
assert.equal(own([{ item: 'pass_night', status: 'paid', period_end: new Date(T0 + DAY).toISOString() }]).pass, true, 'a weekend pass that is running');
assert.equal(own([{ item: 'pass_night', status: 'paid', period_end: new Date(T0 - 1000).toISOString() }]).pass, false, 'a weekend pass that has ended');
assert.equal(own([{ item: 'pass_year', status: 'active', period_end: new Date(T0 - 2 * DAY).toISOString() }]).pass, true, 'a subscription two days late is still honoured');
assert.equal(own([{ item: 'pass_year', status: 'active', period_end: new Date(T0 - 4 * DAY).toISOString() }]).pass, false, 'four days late is not');
assert.equal(own([{ item: 'pass_gift', status: 'active', period_end: new Date(T0 + 30 * DAY).toISOString() }]).pass, true, 'a gifted pass');

// ---- a ticket is only good with our signature ----
{
  const t = await ticket({ own: own([{ item: 'gamenight', status: 'paid', period_end: null }]) });
  assert.ok(t.length < 500, 'a ticket is small: ' + t.length);
  const f = await checkTicket(t, keys);
  assert.deepEqual([f.v, f.kid, f.hk, f.p, f.i, f.x], [1, 't1', hk, ['gamenight'], sec(T0), sec(T0 + GRACE_DAYS * DAY)]);
  assert.deepEqual(readTicket(t), f, 'the TV reads the same facts');
  const [body, sig] = t.split('.');
  const more = btoa(JSON.stringify({ ...f, p: ['gamenight', 'family'], a: 1 })).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  assert.equal(await checkTicket(more + '.' + sig, keys), null, 'changed facts do not pass');
  assert.equal(await checkTicket(body + '.' + sig.slice(0, -4) + 'AAAA', keys), null, 'a changed signature does not pass');
  assert.equal(await checkTicket(body, keys), null, 'no signature does not pass');
  assert.equal(await checkTicket(await ticket({ own: own([]) }, B), keys), null, 'a key we do not ship does not pass');
  assert.equal(await checkTicket(await ticket({ own: own([]) }, { signer: { kid: 't1', key: B.signer.key } }), keys), null, 'another key under our key\'s name does not pass');
  assert.equal(await checkTicket(t, {}), null, 'with no keys shipped nothing passes');
  for (const junk of ['', 'x', '.', 'a.b.c', null, 7, 'e30.e30', 'x'.repeat(5000)]) assert.equal(await checkTicket(junk, keys), null);
  assert.equal(await checkTicket(await ticket({ own: own([]) }, B), { t1: A.pub, t2: B.pub }) !== null, true, 'a second key can be added (changing keys without a gap)');
}
// ---- what a ticket opens ----
const facts = async input => checkTicket(await ticket(input), keys);
{
  // bought one pack
  const f = await facts({ own: own([{ item: 'gamenight', status: 'paid', period_end: null }]) });
  assert.equal(whyNot(f, paidGame, hk, at(0)), '', 'paid: the pack\'s games open');
  assert.equal(whyNot(f, otherPaid, hk, at(0)), 'game', 'another pack\'s games do not');
  assert.equal(whyNot(f, ANY_PACK[0], hk, at(0)), '', 'the free-with-any-pack game opens with any pack');
  assert.equal(whyNot(f, paidGame, otherHk, at(0)), 'screen', 'a ticket made for one screen says nothing about another');
  assert.equal(whyNot(f, paidGame, hk, at(GRACE_DAYS * DAY - HOUR)), '', 'grace: still good near the end of the week with no server');
  assert.equal(whyNot(f, paidGame, hk, at(GRACE_DAYS * DAY + SKEW * 1000 + 1000)), 'old', 'after the grace it has to be renewed');
  assert.equal(whyNot(f, paidGame, hk, at(-3 * HOUR)), '', 'a phone whose clock is behind still plays');
  assert.equal(whyNot(null, paidGame, hk, at(0)), 'none');
  // nothing bought
  const none = await facts({ own: own([]) }), unlinked = await facts({ own: null });
  for (const g of [paidGame, otherPaid, held, ANY_PACK[0]]) { assert.equal(whyNot(none, g, hk, at(0)), 'game'); assert.equal(whyNot(unlinked, g, hk, at(0)), 'game'); }
  // refunded or expired purchases are simply not in the rows the server reads, so they give the same ticket as nothing bought
}
{
  // gifted: a pack to keep, or a pass for a while
  const pack = await facts({ own: own([{ item: 'family', status: 'paid', period_end: null, gift_code: 'X' }]) });
  assert.equal(whyNot(pack, otherPaid, hk, at(0)), '');
  const end = T0 + 30 * DAY, pass = await facts({ own: own([{ item: 'pass_gift', status: 'active', period_end: new Date(end).toISOString() }]) });
  assert.equal(pass.a, 1); assert.equal(pass.ax, undefined, 'a pass that outlasts the ticket needs no end of its own');
  for (const g of [paidGame, otherPaid, held]) assert.equal(whyNot(pass, g, hk, at(6 * DAY)), '', 'a pass opens every game');
}
{
  // weekend pass: every game until it ends (and long enough after to finish the game), packs owned stay for the week
  const end = T0 + 2 * HOUR;
  const f = await facts({ own: own([{ item: 'pass_night', status: 'paid', period_end: new Date(end).toISOString() }, { item: 'gamenight', status: 'paid', period_end: null }]) });
  assert.equal(f.ax, sec(end + END_SLACK_HOURS * HOUR));
  assert.equal(whyNot(f, otherPaid, hk, at(HOUR)), '', 'weekend pass: open while it runs');
  assert.equal(whyNot(f, otherPaid, hk, at(2 * HOUR + 30 * 60e3)), '', 'a game under way when it ends can finish');
  assert.equal(whyNot(f, otherPaid, hk, at((2 + END_SLACK_HOURS) * HOUR + SKEW * 1000 + 1000)), 'game', 'expired: closed after that');
  assert.equal(whyNot(f, paidGame, hk, at(3 * DAY)), '', 'the pack bought outright is not touched by the pass ending');
  const late = await facts({ own: own([{ item: 'pass_year', status: 'past_due', period_end: new Date(T0 - DAY).toISOString() }]) });
  assert.equal(late.ax, sec(T0 - DAY + LATE_DAYS * DAY + END_SLACK_HOURS * HOUR), 'a late subscription ends when the account page says it does');
}
{
  // an access code on the screen, no account
  const f = await facts({ own: null, screenUntil: new Date(T0 + 30 * DAY).toISOString() });
  assert.equal(whyNot(f, held, hk, at(DAY)), '');
  const done = await facts({ own: null, screenUntil: new Date(T0 - 1000).toISOString() });
  assert.equal(whyNot(done, held, hk, at(0)), 'game');
}
{
  // a free try: that game only, for the evening
  const f = await facts({ own: null, tryGame: paidGame, tryFrom: new Date(T0 - HOUR).toISOString() });
  assert.deepEqual([f.t, f.tx], [paidGame, sec(T0 + (TRY_HOURS - 1) * HOUR)]);
  assert.equal(whyNot(f, paidGame, hk, at(HOUR)), '');
  assert.equal(whyNot(f, otherPaid, hk, at(HOUR)), 'game', 'a try opens one game');
  assert.equal(whyNot(f, paidGame, hk, at(TRY_HOURS * HOUR)), 'game', 'and ends');
  const used = await facts({ own: null, tryGame: paidGame, tryFrom: new Date(T0 - (TRY_HOURS + 1) * HOUR).toISOString() });
  assert.equal(used.t, undefined, 'a try that is over is not written again');
  assert.equal((await facts({ own: null, tryGame: 'no such game!', tryFrom: new Date(T0).toISOString() })).t, undefined);
}
// ---- free games never need one; everything else does ----
for (const g of FREE) assert.equal(needsTicket(g), false, g + ' is free');
for (const p of PACKS) for (const g of p.games) assert.equal(needsTicket(g), true, g + ' is in a pack');
// ---- the server leaves tickets out rather than fail ----
assert.equal(await makeTicket(null, { hk, own: null, now: T0 }), null, 'no signing key: no ticket');
assert.equal(await makeTicket(A.signer, { hk: '', own: null, now: T0 }), null, 'an older screen sends no print: no ticket');
assert.equal(await makeTicket(A.signer, { hk: 'short', own: null, now: T0 }), null);
for (const bad of ['', 'nope', '{}', JSON.stringify({ kty: 'EC', crv: 'P-256', x: 'a', y: 'b' })]) assert.equal(await loadKey(bad), null, 'a secret that is not a signing key is ignored');
assert.ok(okGame('trivia') && !okGame('Trivia') && !okGame('a') && !okGame('x'.repeat(30)) && !okGame(7));
console.log('ok ticket');
