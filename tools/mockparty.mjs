// A stand-in for the party and party-code server functions, for local runs and tests. It keeps accounts, linked
// screens, purchases, access codes and free tries in memory and answers the TV's "what may I play?" the way
// supabase/functions/party does, using the same ticket code (supabase/functions/party/ticket.js) and a signing key made
// for the run. Nothing here talks to the real server, and no key is kept.
//
// In a test:   const srv = await mockParty(); await srv.route(ctx, { tickets: 'on' });   (test/ticket-e2e.mjs)
// By hand:     node tools/mockparty.mjs 8790   then open tv.html?local=1&tk=1 with js/config.js pointed at it
import fs from 'node:fs';
import http from 'node:http';
import { ownedFrom, makeTicket, loadKey, okGame, okPrint } from '../supabase/functions/party/ticket.js';

const src = fs.readFileSync(new URL('../supabase/functions/party/index.ts', import.meta.url), 'utf8');
const list = name => [...new RegExp(`\\nconst ${name} = \\[(.*?)\\]`, 's').exec(src)[1].matchAll(/"([a-z_]+)"/g)].map(m => m[1]);
const num = name => +new RegExp(`\\b${name} = (\\d+)`).exec(src)[1];
const PACKS = list('PACKS'), LAUNCH = list('LAUNCH'), PLAY_AT_ONCE = num('PLAY_AT_ONCE'), ADMIN_AT_ONCE = num('ADMIN_AT_ONCE'), MAX_TRIES = num('MAX_TRIES');
const MIN = 60e3, DAY = 864e5;

export async function mockParty() {
  const kp = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
  const priv = await crypto.subtle.exportKey('jwk', kp.privateKey), pubJwk = await crypto.subtle.exportKey('jwk', kp.publicKey);
  const signer = await loadKey(JSON.stringify({ ...priv, kid: 'local' }));
  const db = { tvs: new Map(), purchases: new Map(), admins: new Set(), tvPasses: new Map(), screenCodes: new Map(), tries: new Map() };
  const srv = {
    db, kid: 'local', pub: { kty: 'EC', crv: 'P-256', x: pubJwk.x, y: pubJwk.y },
    down: false,      // true: every call fails, as when the server cannot be reached
    old: false,       // true: answers as the server did before tickets (no signing key set)
    shift: 0,         // moves the server's clock, in milliseconds (to make old tickets, or let a try run out)
    calls: [],        // every request body, for tests to look at
    now: () => Date.now() + srv.shift,
    // ---- setting up a case ----
    link(tv, user) { db.tvs.set(tv, { user, playing_at: 0 }); },
    buy(user, item, { status = 'paid', days = null } = {}) { (db.purchases.get(user) || db.purchases.set(user, []).get(user)).push({ item, status, period_end: days === null ? null : new Date(srv.now() + days * DAY).toISOString() }); },
    refund(user, item) { for (const r of db.purchases.get(user) || []) if (r.item === item) r.status = 'refunded'; },
    playing(tv, user) { db.tvs.set(tv, { user, playing_at: srv.now() }); },
    screenCode(code, days = 30) { db.screenCodes.set(code, days); },
    // ---- the functions ----
    async party(b) {
      srv.calls.push(b);
      if (b.action !== 'tv') return [400, { error: 'Unknown action.' }];
      const tv = typeof b.tv === 'string' && /^[A-Za-z0-9_-]{20,64}$/.test(b.tv) ? b.tv : null;
      if (!tv) return [400, { error: 'bad tv id' }];
      const now = srv.now(), row = db.tvs.get(tv);
      if (row && b.playing === true) row.playing_at = now;
      const own = row ? ownedFrom((db.purchases.get(row.user) || []).filter(r => ['paid', 'active', 'past_due'].includes(r.status)), PACKS, LAUNCH, now) : null;
      let extra = {};
      if (!srv.old && okPrint(b.hk)) {
        const until = db.tvPasses.get(tv), screenUntil = until > now ? new Date(until).toISOString() : null;
        let tryGame = null, tryFrom = null;
        if (okGame(b.want) && !own?.pass && !screenUntil) {
          const k = tv + '|' + b.want;
          if (!db.tries.has(k) && [...db.tries.keys()].filter(x => x.startsWith(tv + '|')).length < MAX_TRIES) db.tries.set(k, now);
          if (db.tries.has(k)) { tryGame = b.want; tryFrom = new Date(db.tries.get(k)).toISOString(); }
        }
        const made = await makeTicket(signer, { hk: b.hk, own, screenUntil, tryGame, tryFrom, now });
        if (made) extra = { ticket: made.ticket, now, ...(tryGame ? { try: made.facts.t === tryGame ? 'open' : 'used' } : {}) };
      }
      if (!row) return [200, { linked: false, packs: [], pass: false, ...extra }];
      const admin = db.admins.has(row.user), atOnce = admin ? ADMIN_AT_ONCE : PLAY_AT_ONCE;
      const others = [...db.tvs].filter(([id, t]) => id !== tv && t.user === row.user && t.playing_at > now - 3 * MIN).length;
      return [200, { linked: true, admin, ...own, busy: others >= atOnce, atOnce, ...extra }];
    },
    async code(b) {
      const tv = String(b.tv || ''), now = srv.now();
      if (b.action === 'check') { const u = db.tvPasses.get(tv); return [200, { pass: u > now, until: u > now ? new Date(u).toISOString() : null }]; }
      if (b.action === 'use') {
        const days = db.screenCodes.get(String(b.code || '').toUpperCase());
        if (!days) return [400, { error: 'That code is not right.' }];
        db.tvPasses.set(tv, now + days * DAY);
        return [200, { pass: true, until: new Date(now + days * DAY).toISOString() }];
      }
      return [400, { error: 'Unknown action.' }];
    },
    // ---- in a Playwright test: the pages' calls to the server come here, and js/config.js is served with this
    // run's public key and the wanted setting ('off', 'watch' or 'on') ----
    async route(ctx, { tickets = 'on' } = {}) {
      const answer = fn => async r => {
        if (srv.down) return r.abort();
        let b = {}; try { b = JSON.parse(r.request().postData() || '{}'); } catch { /* empty */ }
        const [status, body] = await fn(b);
        return r.fulfill({ status, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(body) });
      };
      await ctx.route(/\/functions\/v1\/party$/, answer(srv.party));
      await ctx.route(/\/functions\/v1\/party-code$/, answer(srv.code));
      await ctx.route(/\/functions\/v1\/party-ops$/, r => r.abort());
      await ctx.route(/\/js\/config\.js(\?.*)?$/, async r => {
        const res = await r.fetch();
        const body = (await res.text()).replace(/export const TICKET_KEYS = \{\};/, `export const TICKET_KEYS = ${JSON.stringify({ [srv.kid]: srv.pub })};`).replace(/export const TICKETS = '\w+';/, `export const TICKETS = '${tickets}';`);
        if (!body.includes(srv.pub.x)) throw new Error('js/config.js has changed shape: mockparty could not put its key in');
        return r.fulfill({ response: res, body });
      });
    },
  };
  return srv;
}

// By hand: a small web server on the given port.
if (import.meta.url === `file://${process.argv[1]}`) {
  const port = +process.argv[2] || 8790, srv = await mockParty();
  http.createServer((req, res) => {
    const head = { 'Access-Control-Allow-Origin': req.headers.origin || '*', 'Access-Control-Allow-Headers': 'authorization, content-type, apikey, x-client-info', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Content-Type': 'application/json' };
    if (req.method === 'OPTIONS') return res.writeHead(200, head).end('ok');
    let text = ''; req.on('data', d => (text += d)); req.on('end', async () => {
      let b = {}; try { b = JSON.parse(text); } catch { /* empty */ }
      const [status, body] = await (req.url.endsWith('/party-code') ? srv.code(b) : srv.party(b));
      res.writeHead(status, head).end(JSON.stringify(body));
    });
  }).listen(port, '127.0.0.1', () => console.log(`Stand-in party server on http://127.0.0.1:${port}/functions/v1/party\nPublic key for this run: ${JSON.stringify({ [srv.kid]: srv.pub })}`));
}
