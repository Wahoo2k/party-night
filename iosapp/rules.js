// What the App Store edition may open, and how it reads a TV's code. Plain JavaScript so test/iosapp.test.js can check it.
// The app is a controller and nothing else: it shows the phone's half of a game (play.html) and, inside that page, the
// picture of the TV that is already running the game (watch.html). The game screen, the shop and the account pages never
// open in the app, whatever the website does.
const HOSTS = ['couchcommotion.com', 'www.couchcommotion.com'];
const SITE = 'https://couchcommotion.com';
const PRIVACY = SITE + '/site/privacy.html';

function parse(url) {
  // React Native's own URL is incomplete, so this reads the few parts needed by hand.
  const m = /^(https?):\/\/([^/?#]+)([^?#]*)(\?[^#]*)?/i.exec(String(url || ''));
  if (!m) return null;
  const q = {};
  (m[4] || '').slice(1).split('&').forEach(kv => {
    if (!kv) return;
    const i = kv.indexOf('='), k = i < 0 ? kv : kv.slice(0, i), v = i < 0 ? '' : kv.slice(i + 1);
    try { q[decodeURIComponent(k)] = decodeURIComponent(v); } catch { q[k] = v; }
  });
  return { https: m[1].toLowerCase() === 'https', host: m[2].toLowerCase(), path: m[3] || '/', q };
}
const page = u => (!u || !u.https || !HOSTS.includes(u.host) ? '' : /^\/play(\.html)?$/.test(u.path) ? 'play' : /^\/watch(\.html)?$/.test(u.path) ? 'watch' : 'other');
const cleanCode = c => String(c || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4);

// 'in' stays in the app, 'out' goes to the phone's browser, 'no' is dropped.
function where(url, top = true) {
  if (/^about:(blank|srcdoc)/.test(String(url))) return top ? 'no' : 'in';
  const u = parse(url), p = page(u);
  if (!top) return p === 'watch' ? 'in' : 'no';
  if (p === 'play') return 'host' in u.q ? 'no' : 'in';
  if (p) return u.path === '/site/privacy.html' ? 'out' : 'no';   // nothing in the app leads to our shop, not even in Safari
  return /^(https:|mailto:)/i.test(String(url)) ? 'out' : 'no';
}
// A room code from the TV's QR code, a couchcommotion.com link or couchcommotion://join?code=ABCD. '' when there is none.
function roomIn(text) {
  const own = /^couchcommotion:\/\/join\/?\?(?:.*&)?code=([A-Za-z]{4})(?:&|$)/i.exec(String(text || ''));
  if (own) return own[1].toUpperCase();
  const u = parse(text);
  return page(u) === 'play' && /^[A-Za-z]{4}$/.test(u.q.code || '') ? u.q.code.toUpperCase() : '';
}
const isOurs = text => { const u = parse(text); return !!u && HOSTS.includes(u.host); };
const roomUrl = code => `${SITE}/play.html?code=${cleanCode(code)}`;

module.exports = { where, roomIn, isOurs, roomUrl, cleanCode, PRIVACY };
