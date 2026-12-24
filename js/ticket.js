// Play tickets, the browser's half. The server signs a short note of what one screen may play (the other half is
// supabase/functions/party/ticket.js, which lists the fields). The TV keeps the newest and sends it with each paid
// game; a phone reads it before it shows that game. Free games never need one.
import { TICKET_KEYS, TICKETS } from './config.js';
import { FREE, ANY_PACK, SELLING, packOf, baseOf } from './packs.js';

const subtle = globalThis.crypto?.subtle;
const te = new TextEncoder();
const unb64u = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const b64u = bytes => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const LOCALHOST = typeof location !== 'undefined' && /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
const q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : new URLSearchParams();
// On a developer's own computer (localhost) tickets stay off, so the local tools and tests run without a server;
// ?tk=1 there turns them on as config.js has them. Nothing in the address can turn them off anywhere else.
export const MODE = LOCALHOST && !q.has('tk') ? 'off' : TICKETS;
// Phone clocks are set by the network; this much slack covers one that is a little out.
export const SKEW = 600;

// A short print of a TV's public key (js/secure.js): the ticket names the screen it was made for with it.
export async function hostPrint(pub) {
  if (!subtle || !pub?.x || !pub?.y) return '';
  return b64u(await subtle.digest('SHA-256', te.encode(pub.x + '.' + pub.y))).slice(0, 22);
}
// The facts in a ticket, unchecked: for the TV, which only needs to know what it was told.
export function readTicket(t) {
  try { const f = JSON.parse(new TextDecoder().decode(unb64u(String(t).split('.')[0]))); return f && f.v === 1 && Array.isArray(f.p) ? f : null; } catch { return null; }
}
// The facts in a ticket, once the signature is checked against a key we ship. null when it is not ours.
const keyCache = new Map(), seen = new Map();
export function checkTicket(t, keys = TICKET_KEYS) {
  if (typeof t !== 'string' || t.length > 2000 || !subtle) return Promise.resolve(null);
  if (keys === TICKET_KEYS && seen.has(t)) return seen.get(t);
  const p = (async () => {
    const [body, sig] = t.split('.'), f = readTicket(t), jwk = f && Object.prototype.hasOwnProperty.call(keys, f.kid) ? keys[f.kid] : null;
    if (!sig || !jwk) return null;
    if (!keyCache.has(jwk)) keyCache.set(jwk, subtle.importKey('jwk', { kty: 'EC', crv: 'P-256', x: jwk.x, y: jwk.y }, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']));
    return (await subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, await keyCache.get(jwk), unb64u(sig), te.encode(body))) ? f : null;
  })().catch(() => null);
  if (keys === TICKET_KEYS) { if (seen.size > 20) seen.clear(); seen.set(t, p); }
  return p;
}
// Does a game need a ticket at all? Free games never do, and nothing does while the shop is off.
export const needsTicket = id => SELLING && typeof id === 'string' && !FREE.includes(baseOf(id));
// Why these facts do not open this game on this screen right now, or '' when they do.
// hk: the print of the TV the phone is talking to. now: seconds.
export function whyNot(f, id, hk, now = Date.now() / 1000) {
  if (!f) return 'none';
  if (hk !== null && f.hk !== hk) return 'screen';
  if (now > f.x + SKEW) return 'old';
  id = baseOf(id);
  if (f.a && now <= (f.ax ?? f.x) + SKEW) return '';
  if (ANY_PACK.includes(id) ? f.p.length > 0 : f.p.includes(packOf(id)?.id)) return '';
  if (f.t === id && now <= f.tx + SKEW) return '';
  return 'game';
}
