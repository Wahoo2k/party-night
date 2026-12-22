// Picks up a new version by itself. A TV app can sit open on the menu for days, so the page it loaded goes stale.
// Every few minutes, while no game is running, this asks the server whether the page's own files have changed.
// If so (seen twice in a row) it refreshes the browser's copies of every file the page uses and reloads. Never during a game.
// 20 Dec (Tom: updates often didn't show up on the TV): the starting point is now the copy this page actually runs
// (the browser's cached file), not the server's answer at the first check. A page opened from the browser's cache just
// before a release used to take the new version as its own and never reload.
const KEYS = ['css/app.css', 'js/tv.js', 'js/ui.js', 'js/play.js', 'js/games/index.js', 'js/games/list.js'];
const stamp = r => r.ok ? (r.headers.get('etag') || r.headers.get('last-modified') || '') : '';
const tag = async u => stamp(await fetch(u, { method: 'HEAD', cache: 'no-store' }));
// What the browser holds for a file (what this page loaded), without asking the server.
const held = async u => { const r = await fetch(u, { cache: 'force-cache' }); try { r.body?.cancel(); } catch {} return stamp(r); };

// Fetch fresh copies of every file this page uses, then reload: the reload then runs the new version throughout.
// The server's answer it reloaded for is kept for the next page, so a server that labels its files differently from the
// browser's copy can cause one extra reload at most, never a loop.
export async function freshReload() {
  try { sessionStorage.setItem('cc-fresh', (await Promise.all(KEYS.map(tag))).join('|')); } catch {}
  const mine = performance.getEntriesByType('resource').map(e => e.name).filter(n => n.startsWith(location.origin) && /\.(js|css)(\?|$)/.test(n));
  await Promise.all([...new Set([...mine, ...KEYS.map(k => new URL(k, location.href).href)])].map(u => fetch(u, { cache: 'reload' }).catch(() => {})));
  location.reload();
}

export function watchFresh(idle, every = 180000) {
  if (new URLSearchParams(location.search).has('local')) return;
  let first = null, busy = false, seen = '';
  const check = async () => {
    if (busy || document.hidden || !idle()) return; busy = true;
    try {
      if (first === null) { try { const v = sessionStorage.getItem('cc-fresh'); sessionStorage.removeItem('cc-fresh'); if (v?.replace(/\|/g, '')) first = v; } catch {} }
      if (first === null) { const was = (await Promise.all(KEYS.map(held))).join('|'); if (was.replace(/\|/g, '')) first = was; }
      const now = (await Promise.all(KEYS.map(tag))).join('|');
      if (!now.replace(/\|/g, '')) return;
      if (first === null) { first = now; return; }
      if (now === first || !idle()) { seen = ''; return; }
      // The same new version on two checks in a row (a single odd answer from one server is not a release).
      if (seen !== now) { seen = now; return; }
      if (idle()) await freshReload();
    } catch { /* offline: try again next time */ } finally { busy = false; }
  };
  check(); setInterval(check, every); document.addEventListener('visibilitychange', check);
}

// Which version this screen is running (22 Dec: Tom's onn showed an old game list after several force closes, and
// nobody could tell what it had). The browser records the size of every file it loaded; the size of the three files
// that change with almost every release tells the version apart, and is sent with each "TV opened" count.
const MARKS = ['js/tv.js', 'js/packs.js', 'js/games/index.js'];
const pathOf = u => { try { return new URL(u).pathname.replace(/^\//, ''); } catch { return ''; } };
export function running() {
  const by = {};
  for (const e of performance.getEntriesByType('resource')) { const p = pathOf(e.name); if (MARKS.includes(p) && !by[p]) by[p] = { size: e.decodedBodySize || 0, net: e.transferSize > 0 }; }
  return by;
}
// "tv 395829 packs 12577 games 8840" (+ "cached" when any came from the browser's store rather than the server).
export function runningLabel() {
  const r = running(), s = MARKS.map(m => `${m.split('/').pop().replace('.js', '').replace('index', 'games')} ${r[m]?.size || '?'}`).join(' ');
  return s + (MARKS.some(m => r[m] && !r[m].net) ? ' cached' : '');
}
// Is this the newest version? Compares the loaded sizes with the server's files now. Also returns the server's date.
export async function newest() {
  const r = running();
  const now = await Promise.all(MARKS.map(async m => { const x = await fetch(m, { cache: 'no-store' }); return { len: new TextEncoder().encode(await x.text()).length, at: x.headers.get('last-modified') || '' }; }));
  const known = MARKS.every(m => r[m]?.size);
  return { known, same: known && MARKS.every((m, i) => r[m].size === now[i].len), at: now.map(x => Date.parse(x.at)).filter(Boolean).sort().pop() || 0 };
}
