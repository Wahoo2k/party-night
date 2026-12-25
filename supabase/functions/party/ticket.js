// The play ticket: a short signed note from the server that says what one screen may play, and until when.
// The TV asks for it (action "tv"), keeps the newest one, and hands it to the phones in its room with each paid game.
// Plain JavaScript with nothing from Deno or Node in it, so the function, the unit tests (test/ticket.test.js) and the
// stand-in server for local runs (tools/mockparty.mjs) all run this same file.
//
// A ticket is two parts joined by a dot: the facts (JSON, base64url) and the server's signature over them.
//   v    1
//   kid  which signing key made it (the matching public key is in js/config.js TICKET_KEYS)
//   hk   the screen it was made for (a short print of the TV's own public key, js/ticket.js hostPrint)
//   i    when it was made, x: when it stops counting. Seconds, by the server's clock.
//   p    the packs the linked account owns
//   a    1 when every game is open (a pass on the account, or an access code on the screen); ax: when that ends
//   t    a game on its free try on this screen; tx: when that try ends
const te = new TextEncoder();
const b64u = bytes => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

// Grace (Tom to confirm, see BACKLOG): a screen that cannot reach the server keeps playing what its last ticket says
// for this many days. The TV asks again every time it opens, on the menu and each minute of a paid game, so the
// clock only runs while the server is out of reach.
export const GRACE_DAYS = 7;
// A pass that runs out during a game still lets that game finish.
export const END_SLACK_HOURS = 6;
// A free try, once started, stays open on that screen for the evening (a wrong start, a reload or a second go at it
// do not use it up); after that the game is locked there.
export const TRY_HOURS = 12;
// A subscription that is a few days late is still honoured (the same three days the account page gives).
export const LATE_DAYS = 3;
const HOUR = 3600e3, DAY = 24 * HOUR;

export const okPrint = s => typeof s === 'string' && /^[A-Za-z0-9_-]{16,44}$/.test(s);
export const okGame = s => typeof s === 'string' && /^[a-z][a-z0-9]{1,19}$/.test(s);

// What an account can play right now, from its rows in party.purchases (status paid, active or past_due).
export function ownedFrom(rows, PACKS, LAUNCH, now = Date.now()) {
  const packs = new Set(); let pass = false, passEnds = null, passItem = null;
  for (const r of rows) {
    const end = r.period_end ? new Date(r.period_end).getTime() : 0;
    if (r.item === 'everything') PACKS.forEach(p => packs.add(p));
    else if (r.item === 'bundle') LAUNCH.forEach(p => packs.add(p));
    else if (PACKS.includes(r.item)) packs.add(r.item);
    else if (r.item === 'pass_night') { if (r.period_end && end > now && !pass) { pass = true; passEnds = r.period_end; passItem = r.item; } }   // a weekend pass: paid once, ends on its date
    else if (r.status !== 'paid' && (!r.period_end || end > now - LATE_DAYS * DAY)) { pass = true; passEnds = r.period_end; passItem = r.item; }
  }
  return { packs: [...packs], pass, passEnds, passItem };
}

// The facts for one screen. own: ownedFrom()'s answer, or null for a screen no account is linked to.
// screenUntil: when the screen's access code runs out. tryGame and tryFrom: a free try and when it first started.
export function ticketFacts({ kid, hk, own = null, screenUntil = null, tryGame = null, tryFrom = null, now = Date.now() }) {
  const sec = ms => Math.floor(ms / 1000), x = now + GRACE_DAYS * DAY;
  /** @type {{ v: number, kid: string, hk: string, i: number, x: number, p: string[], a?: number, ax?: number, t?: string, tx?: number }} */
  const f = { v: 1, kid, hk, i: sec(now), x: sec(x), p: own ? [...own.packs].sort() : [] };
  let allEnd = 0;   // when "every game" ends: the later of the account's pass and the screen's code
  if (own?.pass) allEnd = own.passEnds ? new Date(own.passEnds).getTime() + (own.passItem === 'pass_night' ? 0 : LATE_DAYS * DAY) + END_SLACK_HOURS * HOUR : Infinity;
  const scr = screenUntil ? new Date(screenUntil).getTime() : 0;
  if (scr > now) allEnd = Math.max(allEnd, scr + END_SLACK_HOURS * HOUR);
  if (allEnd > now) { f.a = 1; if (allEnd < x) f.ax = sec(allEnd); }
  const from = tryFrom ? new Date(tryFrom).getTime() : 0;
  if (!f.a && okGame(tryGame) && from && now < from + TRY_HOURS * HOUR) { f.t = tryGame; f.tx = sec(from + TRY_HOURS * HOUR); }
  return f;
}

// The signing key is kept as one secret, PARTY_TICKET_KEY: a private P-256 key in JWK form with a "kid" of our own.
// No secret, or one that cannot be read: no tickets are made and everything else works as before.
export async function loadKey(text) {
  try {
    const jwk = JSON.parse(text || '');
    if (jwk.kty !== 'EC' || jwk.crv !== 'P-256' || !jwk.d || !/^[A-Za-z0-9_-]{1,16}$/.test(jwk.kid || '')) return null;
    const key = await crypto.subtle.importKey('jwk', { kty: 'EC', crv: 'P-256', x: jwk.x, y: jwk.y, d: jwk.d }, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
    return { kid: jwk.kid, key };
  } catch { return null; }
}
export async function signTicket(facts, signer) {
  const body = b64u(te.encode(JSON.stringify(facts)));
  const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, signer.key, te.encode(body));
  return body + '.' + b64u(sig);
}
// What the "tv" action adds for a screen that speaks tickets: { ticket, facts }, or null. Never throws: a ticket that
// cannot be made is left out, and the screen goes on with what it has.
export async function makeTicket(signer, input) {
  if (!signer || !okPrint(input.hk)) return null;
  try { const facts = ticketFacts({ ...input, kid: signer.kid }); return { ticket: await signTicket(facts, signer), facts }; } catch { return null; }
}
