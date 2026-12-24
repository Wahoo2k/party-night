// What this TV may play. The TV has a private id of its own; an account is linked to it from a phone (the website's
// account page), and the server then says which packs that account owns. Nothing is locked unless the shop is on.
import { SUPABASE_URL, SUPABASE_KEY } from './config.js';
import { FREE, ON_SALE as PACKS, SELLING, IN_APP, ANY_PACK, ANY_PACK_OUT, packOf, baseOf } from './packs.js';
import { store, DEMO } from './ui.js';
import { MODE, readTicket, whyNot, hostPrint, needsTicket } from './ticket.js';

const q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : new URLSearchParams();
export const SHOP = !DEMO && (SELLING || q.has('shop'));
export const PARTY_FN = SUPABASE_URL + '/functions/v1/party', PARTY_KEY = SUPABASE_KEY;
const WEEK = 7 * 864e5;

export function tvId() {
  let id = store.get('pg-tv');
  if (!id) { const a = new Uint8Array(18); crypto.getRandomValues(a); id = [...a].map(x => 'abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789'[x % 55]).join('') + Date.now().toString(36); store.set('pg-tv', id); }
  return id;
}
let own = store.get('pg-own') || { linked: false, packs: [], pass: false, screen: false, at: 0 };
let busy = false;   // this account is already playing paid games on as many screens as one purchase covers
export const tooMany = () => busy;
export const owned = () => own;
// A TV that can't reach the server keeps what it last knew for a week, so a flaky connection doesn't lock a paid game.
const fresh = () => Date.now() - (own.at || 0) < WEEK;
const hasByAccount = id => fresh() && (own.pass || own.screen || (ANY_PACK.includes(baseOf(id)) ? own.packs.length > 0 : own.packs.includes(packOf(id)?.id)));   // a free-with-any-pack game opens with any pack
// Play tickets (js/ticket.js). While they are 'on', what this screen may play is what its newest ticket says, read by
// the server's clock (skew: how far this screen's clock is from it), so a TV with the wrong date still plays.
const serverNow = () => (Date.now() + (own.skew || 0)) / 1000;
let factsOf = ['', null];
const facts = t => (factsOf[0] === t ? factsOf[1] : (factsOf = [t, t ? readTicket(t) : null])[1]);
const byTicket = (t, id) => !!t && !whyNot(facts(t), id, null, serverNow());
// Owned means opened by a pack, a pass or an access code; a free try that is running does not count as owned.
const ownedFacts = t => { const f = facts(t); return f && f.t ? { ...f, t: undefined } : f; };
const has = id => (MODE === 'on' ? !!own.ticket && !whyNot(ownedFacts(own.ticket), id, null, serverNow()) : hasByAccount(id));
export const TICKET_MODE = MODE;
// The ticket to send with this game's screens: the newest one, or the one kept for a free try that is running.
export const ticketFor = id => (MODE === 'off' || !needsTicket(id) ? '' : byTicket(own.ticket, id) ? own.ticket : byTicket(own.tryTk, id) ? own.tryTk : '');
// True when this game must go out with a ticket and this screen has none for it yet.
export const ticketMissing = id => MODE !== 'off' && SHOP && needsTicket(id) && !ticketFor(id);
// Before a paid game starts: make sure there is a ticket for it, asking the server when there is not (a free try
// always asks once). Answers '' when ready, 'used' when this screen's free try is over, else 'offline'.
export async function ticketReady(id) {
  if (MODE === 'off' || !needsTicket(id) || ticketFor(id)) return '';
  const said = await refreshOwn(false, baseOf(id));
  return ticketFor(id) ? '' : said === 'used' ? 'used' : 'offline';
}
// Each game this TV has not bought can be played once for free; after that it is locked until it is bought.
let tried = store.get('pg-tried') || {};
export const canTry = id => (id = baseOf(id), SHOP && !FREE.includes(id) && !has(id) && !tried[id]);
export const markTried = id => { id = baseOf(id); if (canTry(id)) { tried = { ...tried, [id]: Date.now() }; store.set('pg-tried', tried); } };
export const locked = id => (id = baseOf(id), SHOP && !FREE.includes(id) && (!has(id) ? !!tried[id] : busy));
// The games this TV has bought (not the free ones), for the "Yours" row.
export const ownedGames = () => (SHOP && fresh() && !own.pass && !own.screen && own.packs.length < PACKS.length ? [...PACKS.filter(p => own.packs.includes(p.id)).flatMap(p => p.games), ...(ANY_PACK_OUT && own.packs.length ? ANY_PACK : [])] : [])   // with a pass or every pack, everything is yours and the row says nothing;
// An access code typed on this screen (Settings) opens every game here for a while, with no account: for app-store
// reviewers and demos. The server keeps the pass; this asks whether it is still good.
const CODE_FN = SUPABASE_URL + '/functions/v1/party-code';
async function screenPass(was) {
  try { const r = await fetch(CODE_FN, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ action: 'check', tv: tvId() }) }); return r.ok ? !!(await r.json()).pass : !!was; } catch { return !!was; }
}
export async function useCode(code) {
  try {
    const r = await fetch(CODE_FN, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ action: 'use', tv: tvId(), code }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) return { error: j.error || 'That did not work. Try again.' };
    own = { ...own, screen: true, at: Date.now() }; store.set('pg-own', own);
    if (MODE !== 'off') await refreshOwn();   // the ticket that says so
    return { until: j.until };
  } catch { return { error: 'Could not reach the server. Check the connection and try again.' }; }
}
// playing: true while a paid game is running here, so the server can count the account's busy screens.
// want: a game this screen is about to start on its free try. Answers what the server said about that try.
export async function refreshOwn(playing = false, want = '') {
  if (!SHOP) return own;
  let tryIs = '';
  try {
    const hk = MODE === 'off' ? '' : await hostPrint(store.get('pg-host-keys')?.pub).catch(() => '');
    const r = await fetch(PARTY_FN, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: SUPABASE_KEY }, body: JSON.stringify({ action: 'tv', tv: tvId(), playing, name: screenName(), ...(hk ? { hk } : {}), ...(hk && want ? { want } : {}) }) });
    if (r.ok) {
      const j = await r.json(), f = typeof j.ticket === 'string' ? readTicket(j.ticket) : null;
      own = { linked: !!j.linked, admin: !!j.admin, packs: j.packs || [], pass: !!j.pass, screen: await screenPass(own.screen), at: Date.now(),
        ...(f ? { ticket: j.ticket, skew: (Number(j.now) || f.i * 1000) - Date.now(), ...(f.t ? { tryTk: j.ticket } : own.tryTk ? { tryTk: own.tryTk } : {}) } : own.ticket ? { ticket: own.ticket, skew: own.skew, ...(own.tryTk ? { tryTk: own.tryTk } : {}) } : {}) };
      busy = !!j.busy; store.set('pg-own', own);
      if (want && j.try === 'used') { tryIs = 'used'; if (!has(want) && !tried[want]) { tried = { ...tried, [want]: Date.now() }; store.set('pg-tried', tried); } }
    }
  } catch { /* offline: keep what we knew */ }
  return want ? tryIs : own;
}
// g: the locked game that sent them, so the admin page can tell which games sell.
// From a store app the code opens the same page in its link-only form: sign in and link, with nothing for sale.
export const accountUrl = (want, g) => new URL(IN_APP ? `site/account.html?tv=${tvId()}&applink=1&name=${encodeURIComponent(screenName())}` : `site/account.html?tv=${tvId()}&name=${encodeURIComponent(screenName())}${want ? '&want=' + want : ''}${g ? '&g=' + g : ''}`, new URL('..', import.meta.url)).href;
// A plain description of this screen for the account page's list ("onn 4K Pro, TV app", "Chrome on a Mac"), made
// from the browser's own description of itself. Nothing personal: device model and browser only.
export function screenName(ua = typeof navigator !== 'undefined' ? navigator.userAgent || '' : '') {
  const app = /CouchCommotionPhone/.test(ua) ? 'Android app' : /CouchCommotionTV|PartyNightTV/.test(ua) ? 'TV app' : /CouchCommotionApp|PartyNightPhone/.test(ua) ? 'iPhone app' : '';
  const and = /Android [\d.]+;\s*(?:[a-z]{2}[-_][a-z]{2};\s*)?([^;)]+?)(?:\s+Build\/|\))/i.exec(ua);
  let device = '';
  if (/AFT[A-Z]/.test(ua)) device = 'Fire TV';
  else if (and && and[1].trim().length > 1 && !/^K$/i.test(and[1].trim())) device = and[1].trim().replace(/_/g, ' ');
  else if (/Android/.test(ua)) device = /TV|AFT|BRAVIA|Chromecast|GoogleTV/i.test(ua) ? 'Android TV' : 'Android device';
  else if (/iPad/.test(ua)) device = 'iPad';
  else if (/iPhone/.test(ua)) device = 'iPhone';
  else if (/CrOS/.test(ua)) device = 'Chromebook';
  else if (/Macintosh/.test(ua)) device = typeof navigator !== 'undefined' && navigator.maxTouchPoints > 1 ? 'iPad' : 'Mac';
  else if (/Windows/.test(ua)) device = 'Windows PC';
  else if (/Linux/.test(ua)) device = 'Linux computer';
  const browser = app ? '' : /Edg\//.test(ua) ? 'Edge' : /Firefox\//.test(ua) ? 'Firefox' : /Silk\//.test(ua) ? 'Silk' : /Chrome\//.test(ua) ? 'Chrome' : /Safari\//.test(ua) ? 'Safari' : 'Browser';
  return (app ? `${device || 'TV'}, ${app}` : `${browser} on ${/^[AEIOU]/.test(device) ? 'an' : 'a'} ${device || 'computer'}`).slice(0, 40);
}
export const isPaid = id => SHOP && !FREE.includes(id) && has(id);
export { PACKS, IN_APP };
