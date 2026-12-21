// Keeps pictures, fonts and sounds on the device after the first time they are used, so they do not download again
// every visit. Code and pages are never kept: they always come fresh from the network, so an update shows up
// straight away. A kept file is shown at once and checked against the server in the background once it
// is an hour old (a cheap "has it changed?" request), so new art or a re-recorded line shows on the next visit.
const CACHE = 'cc-media-4', HOUR = 60 * 60 * 1000;   // bump the number to throw away every kept file at once
// Sounds come from R2 (js/media.js) on the live site; they are kept the same way as files from this site.
const MEDIA_HOSTS = ['media.couchcommotion.com'];
const MEDIA = /\/(art|audio)\/.+\.(jpg|jpeg|png|svg|webp|mp3|mp4|woff2)$/i;
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('cc-media-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
const age = r => { const d = Date.parse(r.headers.get('date') || ''); return d ? Date.now() - d : Infinity; };
// A game box's address carries a fingerprint of its picture (js/boxv.js): a new picture has a new address, so a kept one
// is never asked for again. (The site's server calls every file changed after each release, so asking meant downloading
// every box again.) Keeping a new version of a file drops the older ones.
const FIXED = /\/art\/.+\?v=[0-9a-f]{8}$/;
async function whole(url) {
  const cache = await caches.open(CACHE), hit = await cache.match(url);
  const refresh = () => fetch(url, { cache: 'no-cache' }).then(r => { if (r.ok && r.status === 200) { const kept = r.clone(); (!hit && url.includes('?v=') ? cache.delete(url, { ignoreSearch: true }) : Promise.resolve()).then(() => cache.put(url, kept)).catch(() => {}); } return r; });
  if (hit) { if (!FIXED.test(url) && age(hit) > HOUR) refresh().catch(() => {}); return hit; }
  return refresh();
}
// Sound players ask for a slice of the file ("bytes 0 to the end"); Safari insists on getting a slice back.
async function slice(req, url) {
  const full = await whole(url); if (!full.ok) return full;
  const buf = await full.clone().arrayBuffer(), m = /bytes=(\d*)-(\d*)/.exec(req.headers.get('range') || '');
  if (!m) return full;
  const size = buf.byteLength, start = m[1] ? +m[1] : Math.max(0, size - +m[2]), end = m[1] && m[2] ? Math.min(+m[2], size - 1) : size - 1;
  if (start >= size || start > end) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } });
  return new Response(buf.slice(start, end + 1), { status: 206, headers: { 'Content-Type': full.headers.get('content-type') || 'application/octet-stream', 'Content-Range': `bytes ${start}-${end}/${size}`, 'Content-Length': String(end - start + 1), 'Accept-Ranges': 'bytes' } });
}
// Code and pages are always checked with the server (a cheap "has it changed?" request), never taken from the
// browser's own short-term store: right after a release that store could hand over an old file next to a new one, and
// a page built from mismatched files does not start (30 Nov: a TV page stuck on "Connecting…").
const CODE = /\.(js|mjs|css|html|json)$|\/$/i;
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const u = new URL(req.url); const other = u.origin !== location.origin; if (other && !MEDIA_HOSTS.includes(u.hostname)) return;
  if (other && !MEDIA.test(u.pathname)) return;
  if (CODE.test(u.pathname) && !MEDIA.test(u.pathname)) { e.respondWith(fetch(req, { cache: 'no-cache' }).catch(() => fetch(req))); return; }
  if (!MEDIA.test(u.pathname)) return;
  // Kept by the whole address, so a picture asked for with a new ?v= is fetched fresh (8 Dec: TVs kept showing the
  // old spotted goats after art/goats.png?v=2, because the ?v= was dropped here).
  const url = u.origin + u.pathname + u.search;
  e.respondWith((req.headers.has('range') ? slice(req, url) : whole(url)).catch(() => fetch(req)));
});
