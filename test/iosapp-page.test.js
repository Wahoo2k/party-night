// The iPhone app never sits on a blank screen (Tom, 10 and 25 Dec): the rules in iosapp/watch.js, with a clock of our own.
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { createRequire } from 'node:module';
const { makeWatch, PROBE } = createRequire(import.meta.url)('../iosapp/watch.js');
const URL_ = 'https://couchcommotion.com/start.html';
// page: what the web view would answer right now. null = nothing there, or frozen.
function app(page = null) {
  let now = 0, id = 0; const jobs = new Map(), a = { state: 'loading', seen: ['loading'], built: 0, page };
  const w = a.w = makeWatch({
    show: s => { a.state = s; a.seen.push(s); },
    ask: () => { if (a.page) { const m = { t: 'here', url: URL_, ...a.page }; jobs.set(++id, [now + 5, () => w.heard(m)]); } },
    rebuild: () => { a.built++; a.onBuild?.(); },
    set: (f, ms) => { jobs.set(++id, [now + ms, f]); return id; }, clear: i => jobs.delete(i),
  });
  a.pass = ms => { const end = now + ms; for (;;) { const n = [...jobs].filter(([, [t]]) => t <= end).sort((x, y) => x[1][0] - y[1][0])[0]; if (!n) break; jobs.delete(n[0]); now = n[1][0]; n[1][1](); } now = end; };
  a.up = () => w.heard({ t: 'up', url: URL_ });
  w.begin(); return a;
}
let a = app(); a.up(); a.pass(1e6); assert.deepEqual([a.state, a.built], ['up', 0], 'a normal start is left alone');

a = app(); a.pass(14000); assert.deepEqual([a.state, a.built], ['loading', 1], 'no page: built again by itself');
a.up(); a.pass(1e6); assert.deepEqual([a.state, a.built], ['up', 1]);
a = app(); a.pass(60000); assert.deepEqual([a.state, a.built], ['slow', 1], 'still none: says so, with a button');
a.w.retry(); assert.deepEqual([a.state, a.built], ['loading', 2]); a.up(); assert.equal(a.state, 'up');

a = app({ drawn: false }); a.pass(13000); assert.deepEqual([a.state, a.built], ['loading', 0], 'a slow page is not thrown away');
a.pass(10000); assert.deepEqual([a.state, a.built], ['slow', 0], 'a page whose code never starts'); a.up(); assert.equal(a.state, 'up', 'late is fine');
a = app({ drawn: true, url: 'about:blank' }); a.pass(14000); assert.equal(a.built, 1, 'the empty first page does not count');

a = app(); a.w.loaded(); a.pass(14000); assert.deepEqual([a.state, a.built], ['up', 0], 'a loaded page that cannot talk to the app is shown, not covered');
a = app(); a.w.failed(); assert.equal(a.state, 'loading'); a.pass(2000); assert.equal(a.built, 1, 'one quiet try');
a.w.failed(); assert.equal(a.state, 'failed'); a.pass(9000); assert.deepEqual([a.state, a.built], ['failed', 2], 'keeps trying behind the message');
a.up(); assert.equal(a.state, 'up', 'and carries on when the connection is back');
a = app(); a.w.failed(); a.up(); assert.equal(a.state, 'loading', 'an error page is not the game');

a = app(); a.w.ended(); assert.equal(a.built, 1, 'ended during the start'); for (let i = 0; i < 9; i++) a.w.ended(); assert.deepEqual([a.state, a.built], ['slow', 1], 'no endless loop');
a = app(); a.up(); a.w.app('background'); a.w.ended(); a.pass(1e6); assert.equal(a.built, 0, 'not in the background'); a.w.app('active'); assert.equal(a.built, 1);
a = app(); a.up(); a.w.app('background'); a.page = { drawn: true }; a.w.app('active'); a.pass(1e5); assert.deepEqual([a.state, a.built], ['up', 0], 'a living page stays');
a = app(); a.up(); a.w.app('background'); a.w.app('active'); a.pass(3100); assert.deepEqual([a.state, a.built], ['loading', 1], 'a frozen one does not');
// Reopening it: the couch comes up at once, never plain blue.
a = app(); a.up(); a.w.app('background'); a.w.ended(); assert.equal(a.state, 'loading', 'ended while away: covered before anyone looks'); a.w.app('active'); assert.deepEqual([a.state, a.built], ['loading', 1]); a.up(); a.pass(1e5); assert.deepEqual([a.state, a.built], ['up', 1]);
a = app(); a.up(); a.w.app('background'); a.w.app('active'); a.pass(600); assert.deepEqual([a.state, a.built], ['loading', 0], 'no answer in half a second: covered');
a.page = { drawn: true }; a.w.heard({ t: 'here', url: URL_, drawn: true }); a.pass(1e5); assert.deepEqual([a.state, a.built], ['up', 0], 'a late answer still counts, nothing is rebuilt');
a = app(); a.up(); a.w.app('background'); a.page = { drawn: true }; a.seen.length = 0; a.w.app('active'); a.pass(1e5); assert.deepEqual(a.seen, [], 'a page that is fine: no flicker');
a = app(); a.pass(5000); a.w.app('background'); a.pass(1e6); a.w.app('active'); a.pass(1000); assert.equal(a.built, 0, 'time in the background does not count');
a = app(); a.up(); a.page = { drawn: true }; a.w.moving(); a.pass(1e5); assert.deepEqual([a.state, a.built], ['up', 0], 'a tap that leads nowhere');

// The piece that runs in the page.
const run = (el, isApp, painted = true) => { const sent = []; let f; const doc = { body: isApp ? { innerText: 'title' } : el, getElementById: () => (isApp ? el : null) };
  const PerformanceObserver = { supportedEntryTypes: ['paint'] }, performance = { getEntriesByName: () => (painted ? [1] : []) };
  const window = { PerformanceObserver, ReactNativeWebView: { postMessage: m => sent.push(JSON.parse(m)) } }; window.top = window;
  vm.runInNewContext(PROBE, { window, PerformanceObserver, performance, document: doc, location: { href: URL_ }, setInterval: g => { f = g; return 1; }, clearInterval: () => { f = null; }, JSON }); f?.(); return sent; };
assert.equal(run({ innerText: ' Join a game' })[0].t, 'up');
assert.equal(run({ innerText: '' }).length, 0);
assert.equal(run({ innerText: 'Join a game' }, false, false).length, 0, 'there, but not painted yet');
assert.equal(run({ id: 'app', innerText: '', querySelector: () => null }, true).length, 0, 'the title alone is not the game');
assert.equal(run({ id: 'app', innerText: '', querySelector: () => ({}) }, true).length, 1);
console.log('ok iPhone app: never a blank screen');
