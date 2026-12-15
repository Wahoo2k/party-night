// Usage counts for the admin page: which games get played and finished, what devices people use, where the site
// loses them, and what breaks. No names, no email, nothing typed in a game: an event is a kind, a few short labels
// and a random id for this browser. Off in local test mode, in the website's demo, and on localhost.
import { SUPABASE_URL } from './config.js';

const OPS = SUPABASE_URL + '/functions/v1/party-ops';
const loc = typeof location !== 'undefined' ? location : null, q = new URLSearchParams(loc ? loc.search : '');
const OFF = !loc || q.has('local') || q.has('demo') || /^(localhost|127\.|\[::1\])/.test(loc.hostname) || loc.protocol === 'file:';
const get = k => { try { return localStorage.getItem(k); } catch { return null; } };
const set = (k, v) => { try { localStorage.setItem(k, v); } catch { /* private window */ } };

// Our own testing: events from this device are marked "team" so the admin page can leave them out. A device is team
// for good once it hosts on a screen linked to an admin account, opens the admin page, or opens any page with ?team
// (?team=off undoes it). A phone in a room hosted by such a screen is team only while it is in that room.
if (q.has('team')) set('cc-team', q.get('team') === 'off' ? '' : '1');
let roomTeam = false;
export const isTeam = () => roomTeam || get('cc-team') === '1';
export function markTeam(on = true) { const cur = get('cc-team'); if (cur === null || (cur === '1') !== !!on) set('cc-team', on ? '1' : ''); }
export function teamRoom(on) { roomTeam = !!on; }

function sid() {
  let id = get('cc-sid');
  if (!id) { const a = new Uint8Array(12); crypto.getRandomValues(a); id = [...a].map(x => x.toString(36).padStart(2, '0')).join('').slice(0, 20); set('cc-sid', id); }
  return id;
}

// What kind of device this is, from the browser's own description of itself. "app" says whether the page is running
// inside one of our apps (the iPhone companion app or the Android/TV app) or in an ordinary browser.
export function device(ua = navigator.userAgent, touch = navigator.maxTouchPoints || 0) {
  const app = /CouchCommotionApp|PartyNightPhone/.test(ua) ? 'ios-app' : /PartyNightTV|CouchCommotionTV/.test(ua) ? 'android-app' : 'browser';
  const ipad = /iPad/.test(ua) || (/Macintosh/.test(ua) && touch > 1);
  const os = /iPhone|iPod/.test(ua) || ipad ? 'iOS' : /AFT[A-Z0-9]+|Fire TV|; KF[A-Z]+/.test(ua) ? 'Fire OS' : /Android/.test(ua) ? 'Android' : /Tizen/.test(ua) ? 'Samsung TV' : /Web0S|webOS/.test(ua) ? 'LG TV' : /Roku/.test(ua) ? 'Roku'
    : /CrOS/.test(ua) ? 'ChromeOS' : /Windows/.test(ua) ? 'Windows' : /Macintosh/.test(ua) ? 'Mac' : /Linux/.test(ua) ? 'Linux' : 'Other';
  const tv = /AFT[A-Z0-9]+|Fire TV|Tizen|Web0S|webOS|Roku|BRAVIA|GoogleTV|Google TV|Chromecast|CrKey|SMART-TV|SmartTV|Android TV|; TV\b/i.test(ua);
  const dev = tv ? 'tv' : ipad || (/Android/.test(ua) && !/Mobile/.test(ua)) ? 'tablet' : /iPhone|iPod|Mobi/.test(ua) ? 'phone' : 'computer';
  return { dev, os, app };
}

let queue = [], timer = 0, flagsNow = null;
const flagSubs = [];
function gotFlags(f) { if (!f) return; flagsNow = f; set('cc-flags', JSON.stringify({ ...f, at: Date.now() })); flagSubs.forEach(fn => { try { fn(f); } catch { /* a listener's problem */ } }); }
function flush(leaving) {
  clearTimeout(timer); timer = 0;
  if (!queue.length) return;
  const body = JSON.stringify({ action: 'ev', sid: sid(), events: queue.splice(0, 25) });
  // text/plain keeps the browser from asking the server's permission first, and works as a page closes.
  if (leaving && navigator.sendBeacon) { navigator.sendBeacon(OPS, new Blob([body], { type: 'text/plain' })); return; }
  fetch(OPS, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body, keepalive: true }).then(r => (r.ok ? r.json() : null)).then(j => gotFlags(j?.flags)).catch(() => {});
}
// k: the kind of event. f: g (game id), n (a number), page, label, d (a small object). Device fields ride along.
export function track(k, f = {}) {
  if (OFF) return;
  queue.push({ k, ...f, ...device(), ...(isTeam() ? { t: 1 } : {}) });
  if (queue.length >= 20) flush(); else if (!timer) timer = setTimeout(flush, 1500);
}
if (!OFF && typeof addEventListener === 'function') addEventListener('pagehide', () => flush(true));
// Send what is queued now, as the page goes to the background: a TV app sent behind the home screen stops its timers,
// so the last game step's frame rates waited for a timer that never ran (15 Dec: the onn's end-of-game step went missing).
export function flushNow() { if (!OFF) flush(true); }

// Problems: uncaught errors, a few per page at most, each message once.
export function watchErrors(place, gameOf = () => null) {
  if (OFF) return;
  const seen = new Set();
  const report = msg => { msg = String(msg || '').slice(0, 150); if (!msg || seen.has(msg) || seen.size >= 8) return; seen.add(msg); track('error', { page: place, label: msg, g: gameOf() || undefined }); };
  addEventListener('error', e => { if (e.message && e.message !== 'Script error.') report(`${e.message} (${String(e.filename || '').split('/').pop()}:${e.lineno || 0})`); });
  addEventListener('unhandledrejection', e => report('Promise: ' + (e.reason?.message || e.reason)));
}

// What the admin page has switched: games turned off and a banner message. Last known values are used at once; a
// fresh copy is fetched in the background, at most every ten minutes.
export function flags(onChange) {
  if (onChange) flagSubs.push(onChange);
  if (!flagsNow) { try { flagsNow = JSON.parse(get('cc-flags') || 'null'); } catch { flagsNow = null; } }
  if (!OFF && !(flagsNow && Date.now() - (flagsNow.at || 0) < 600000) && !(Date.now() - (flags.asked || 0) < 60000)) {
    flags.asked = Date.now();
    fetch(OPS, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ action: 'flags' }) }).then(r => (r.ok ? r.json() : null)).then(gotFlags).catch(() => {});
  }
  return { off: Array.isArray(flagsNow?.off) ? flagsNow.off : [], banner: flagsNow?.banner?.text || '' };
}
