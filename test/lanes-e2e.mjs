// Private lines between the TV and each phone (js/lanes.js), with the real connection library against a stand-in server
// (tools/fakert.mjs): lost connections, reloads, late joins, old pages, a full room, lost messages, refused lines.
//   node test/lanes-e2e.mjs [names…]    (local server on :8765). OLD=http://localhost:8766/ serves a copy of the site from
// before private lines for the "old page" checks; without it they use this copy with the new part taken out.
import { chromium, CHROME } from '../tools/pw.mjs';
import { fakeRealtime } from '../tools/fakert.mjs';
import { ownEverything } from './_setup.mjs';
const base = process.env.BASE || 'http://localhost:8765/', OLD = process.env.OLD || '';
const b = await chromium.launch({ executablePath: CHROME, args: ['--autoplay-policy=no-user-gesture-required', '--mute-audio'] });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let bad = 0; const lines = [];
async function until(what, fn, ms = 25000) { const t = Date.now(); let v; while (Date.now() - t < ms) { try { v = await fn(); } catch { v = false; } if (v) return ((Date.now() - t) / 1000).toFixed(1); await sleep(150); } throw new Error('never: ' + what); }

// A room: TV and phones, each its own device. on(): the switch. Phones play by themselves once a game runs.
async function room({ on = true, game = 'trivia', lat = 30 } = {}) {
  const rt = fakeRealtime({ lat }), R = { rt, phones: [], errs: [], code: Array.from({ length: 4 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ'[Math.floor(Math.random() * 24)]).join('') };
  const ctxs = []; let made = 0;
  async function dev(who, vp, old) {
    const ctx = await b.newContext({ viewport: vp }); ctxs.push(ctx); await rt.attach(ctx, who); await ownEverything(ctx); await ctx.route('**/functions/v1/**', r => r.abort()); await ctx.route(/\.(mp3|mp4|webm)(\?|$)/, r => r.abort());
    if (old && !OLD) await ctx.route('**/js/lanes.js*', async r => { const res = await r.fetch(); await r.fulfill({ response: res, body: (await res.text()).replace('lane: tries < TRIES ? 1 : undefined', 'lane: undefined').replace("if (m?.t === 'lane')", 'if (false)') }); });
    const p = await ctx.newPage(); p.on('pageerror', e => R.errs.push(who + ': ' + e.message.slice(0, 140))); return p;
  }
  R.tvUrl = (lanes = on, old = false) => (old && OLD ? OLD : base) + 'tv.html?local=1&autoplay=1' + (lanes ? '&lanes=1' : '');
  R.tv = await dev('tv', { width: 960, height: 540 });
  await R.tv.goto(base + 'robots.txt');
  await R.tv.evaluate(([code, id]) => { localStorage.setItem('pg-intro', '1'); localStorage.setItem('pg-host', JSON.stringify({ code, players: [], gameId: id, state: null, settings: {}, opts: {} })); }, [R.code, game]);
  await R.tv.goto(R.tvUrl()); await R.tv.waitForSelector('.code');
  await R.tv.evaluate(g => document.querySelector(`.gcard[data-game=${g}]`)?.click(), game);
  R.join = async (old = false) => {
    const i = made++, who = 'p' + i, p = await dev(who, { width: 390, height: 844 }, old), o = { who, p, old };
    await p.goto(`${old && OLD ? OLD : base}play.html?local=1&autoplay=1&code=${R.code}`); await p.fill('#name', ['Ann', 'Bob', 'Cat', 'Dan', 'Eve', 'Fay', 'Gus', 'Hal', 'Ida', 'Jon', 'Kim', 'Lou', 'Mae', 'Ned', 'Ona', 'Pip', 'Quin', 'Roy', 'Sue', 'Ted'][i]); await p.click('#join'); R.phones.push(o);
    o.pid = await until('pid', () => p.evaluate(c => { for (let k = 0; k < sessionStorage.length; k++) if (sessionStorage.key(k) === 'pg-pid-' + c) return JSON.parse(sessionStorage.getItem('pg-pid-' + c)); return null; }, R.code)) && await p.evaluate(c => JSON.parse(sessionStorage.getItem('pg-pid-' + c)), R.code);
    return o;
  };
  R.host = () => R.tv.evaluate(() => JSON.parse(localStorage.getItem('pg-host')));
  R.onLine = o => { const t = rt.on(o.who); return t.length === 1 && t[0].startsWith(R.code + '~v~'); };
  R.onRoom = o => { const t = rt.on(o.who); return t.length === 1 && t[0] === R.code; };
  R.allOnLines = (ms) => until('every phone on its own line', () => R.phones.every(R.onLine), ms);
  // Showing exactly what the TV last sent this phone.
  R.synced = o => Promise.all([o.p.evaluate(() => window.__view()), R.tv.evaluate(pid => window.__sent(pid), o.pid)]).then(([a, z]) => !!a && a === z);
  R.allSynced = (ms = 25000) => until('every phone shows what the TV sent', async () => (await Promise.all(R.phones.map(R.synced))).every(Boolean), ms);
  R.start = async () => { await R.tv.click('[data-host=start]'); await until('game started', () => R.tv.evaluate(() => !!window.__st())); };
  R.close = async () => { for (const c of ctxs) await c.close(); if (R.errs.length) throw new Error('page errors: ' + [...new Set(R.errs)].join(' | ')); };
  return R;
}
const eq = (a, z, what) => { if (a !== z) throw new Error(`${what}: ${JSON.stringify(a)}, wanted ${JSON.stringify(z)}`); };
const T = {
  async 'a game on private lines'() {
    const R = await room(); for (let i = 0; i < 3; i++) await R.join();
    await R.allOnLines(); await R.allSynced(); await R.start(); await sleep(8000);
    const from = Date.now(); await sleep(6000);
    const l = R.rt.log.filter(x => x.t > from); eq(l.filter(x => x.topic === R.code).length, 0, 'messages on the shared channel mid-game');
    eq(l.every(x => x.n === 2), true, 'every message costs two'); if (!l.some(x => x.kind === 'act') && !R.rt.log.some(x => x.kind === 'act' && x.topic !== R.code)) throw new Error('no press reached the TV on a line');
    await R.allSynced(); await R.close();
  },
  async 'phone loses its connection'() {
    const R = await room(); for (let i = 0; i < 3; i++) await R.join(); await R.allOnLines(); await R.start(); await sleep(3000);
    R.rt.cut('p1', 7000); await sleep(7000); const s = await until('back in step', async () => R.onLine(R.phones[1]) && await R.synced(R.phones[1]), 40000);
    eq((await R.host()).players.length, 3, 'players'); await R.close(); return `back ${s} s after the signal returned`;
  },
  async 'TV loses its connection'() {
    const R = await room(); for (let i = 0; i < 3; i++) await R.join(); await R.allOnLines(); await R.start(); await sleep(3000);
    R.rt.cut('tv', 7000); await sleep(7000); await R.allOnLines(60000); const s = await R.allSynced(40000); eq((await R.host()).players.length, 3, 'players'); await R.close(); return `in step ${s} s after lines were back`;
  },
  async 'phone reloads'() {
    const R = await room(); for (let i = 0; i < 3; i++) await R.join(); await R.allOnLines(); await R.start(); await sleep(3000);
    await R.phones[1].p.reload(); const s = await until('same seat, on its line, in step', async () => R.onLine(R.phones[1]) && await R.synced(R.phones[1]));
    eq((await R.host()).players.length, 3, 'players'); await R.close(); return `${s} s`;
  },
  async 'late joiner'() {
    const R = await room(); for (let i = 0; i < 3; i++) await R.join(); await R.allOnLines(); await R.start(); await sleep(2000);
    await R.join(); await R.allOnLines(); await R.allSynced(); const h = await R.host(); eq(h.players.length + h.audience.length, 4, 'people in the room'); await R.close();
  },
  async 'TV reloads'() {
    const R = await room(); for (let i = 0; i < 3; i++) await R.join(); await R.allOnLines(); await R.start(); await sleep(3000);
    const t = Date.now(); await R.tv.reload(); await until('TV drawn', () => R.tv.evaluate(() => !!window.__st?.())); await R.allSynced(); const s = ((Date.now() - t) / 1000).toFixed(1); await R.allOnLines(); eq((await R.host()).players.length, 3, 'players'); await R.close(); return `phones in step ${s} s after the reload began`;
  },
  async 'switched off mid-game, then on'() {
    const R = await room(); for (let i = 0; i < 3; i++) await R.join(); await R.allOnLines(); await R.start(); await sleep(3000);
    await R.tv.goto(R.tvUrl(false)); const s = await until('phones back on the shared channel', () => R.phones.every(R.onRoom), 40000); await R.allSynced(); await sleep(4000); eq((await R.host()).players.length, 3, 'players');
    await R.tv.goto(R.tvUrl(true)); await R.allOnLines(); await R.allSynced(); await R.close(); return `back on the shared channel in ${s} s`;
  },
  async 'old TV page, new phones'() {
    const R = await room({ on: false }); await R.tv.goto(R.tvUrl(false, true)); if (OLD) { await R.tv.evaluate(([c]) => localStorage.setItem('pg-host', JSON.stringify({ code: c, players: [], gameId: 'trivia', state: null, settings: {}, opts: {} })), [R.code]); await R.tv.reload(); await R.tv.waitForSelector('.code'); await R.tv.evaluate(() => document.querySelector('.gcard[data-game=trivia]')?.click()); }
    for (let i = 0; i < 3; i++) await R.join(); await R.start(); await sleep(8000);
    eq(R.phones.every(R.onRoom), true, 'phones on the shared channel'); eq(R.rt.log.some(x => x.topic.includes('~v~')), false, 'anything on a line'); if (!R.rt.log.some(x => x.kind === 'act')) throw new Error('no presses'); await R.close();
  },
  async 'old phone among new ones'() {
    const R = await room(); await R.join(); await R.join(true); await R.join(); await until('two on lines, one on the shared channel', () => R.onLine(R.phones[0]) && R.onRoom(R.phones[1]) && R.onLine(R.phones[2]));
    await R.start(); await until('a press from the old phone', () => R.rt.log.some(x => x.kind === 'act' && x.who === 'p1' && x.topic === R.code), 60000); eq((await R.host()).players.length, 3, 'players');
    await until('new phones in step', async () => (await R.synced(R.phones[0])) && (await R.synced(R.phones[2]))); await R.close();
  },
  async 'line refused'() {
    const R = await room(); R.rt.refuse = (who, topic) => topic.includes('~v~') && who === 'p1'; for (let i = 0; i < 3; i++) await R.join(); await R.start(); await sleep(12000);
    eq(R.rt.on('p1').includes(R.code), true, 'the refused phone stays on the shared channel'); await R.allSynced(); await R.close();
  },
  async 'one message in seven lost'() {
    const R = await room(); for (let i = 0; i < 4; i++) await R.join(); await R.allOnLines(); await R.start(); R.rt.drop = () => Math.random() < 0.15; await sleep(25000); R.rt.drop = null;
    const s = await R.allSynced(30000); await R.allOnLines(40000); eq((await R.host()).players.length, 4, 'players'); await R.close(); return `in step ${s} s after losses stopped`;
  },
  async 'new room code, removed, left'() {
    const R = await room(); for (let i = 0; i < 3; i++) await R.join(); await R.allOnLines(); const was = R.code;
    await R.tv.evaluate(async () => { for (const h of ['menu', 'settings', 'set:room', 'newcode']) { document.querySelector(`[data-host="${h}"]`).click(); await new Promise(r => setTimeout(r, 400)); } });
    await until('new code', async () => (R.code = (await R.host()).code) !== was); await until('three in the new room', async () => (await R.host()).players.length === 3); await R.allOnLines();
    await R.phones[2].p.evaluate(() => { const l = document.querySelector('#leave, #lfleave'); l.click(); l.click(); }); await until('one left', async () => (await R.host()).players.length === 2);
    eq(R.rt.on('p2').length, 0, 'channels held by the phone that left');
    const kid = await R.host().then(h => h.players[1].pid); await R.tv.evaluate(async pid => { document.querySelector('[data-host=menu]')?.click(); await new Promise(r => setTimeout(r, 400)); document.querySelector('.gcard[data-game=trivia]').click(); await new Promise(r => setTimeout(r, 500)); for (const h of ['edit:' + pid, 'kick']) { document.querySelector(`[data-host="${h}"]`).click(); await new Promise(r => setTimeout(r, 300)); } }, kid);
    await until('the removed phone is told and off every channel', async () => (await Promise.all(R.phones.slice(0, 2).map(async o => (await o.p.textContent('#app')).includes('You were removed') && !R.rt.on(o.who).length))).some(Boolean)); eq((await R.host()).players.length, 1, 'players'); await R.close();
  },
  async 'the switch in Settings'() {
    const R = await room({ on: false }); for (let i = 0; i < 2; i++) await R.join(); await sleep(1500); eq(R.phones.every(R.onRoom), true, 'off to begin with');
    const flip = () => R.tv.evaluate(async () => { for (const h of ['menu', 'settings', 'set:test', 'lanes']) { document.querySelector(`[data-host="${h}"]`)?.click(); await new Promise(r => setTimeout(r, 500)); } });
    await flip(); await R.allOnLines(40000); await R.allSynced(); eq((await R.host()).settings.lanes, true, 'the setting');
    await R.tv.reload(); await R.tv.waitForSelector('#app *'); await sleep(2000); await R.allOnLines(); eq((await R.host()).settings.lanes, true, 'kept after a reload');
    await flip(); const s = await until('back on the shared channel', () => R.phones.every(R.onRoom), 40000); eq((await R.host()).players.length, 2, 'players'); await R.close(); return `off again in ${s} s`;
  },
  async 'full room'() {
    const R = await room({ game: 'crowd' }); for (let i = 0; i < 20; i += 5) await Promise.all([0, 1, 2, 3, 4].map(async k => { await sleep(k * 60); return R.join(); }));
    await R.allOnLines(60000); await R.start(); await sleep(10000); const h = await R.host(); eq(h.players.length + h.audience.length, 20, 'people in the room'); await R.allSynced(60000); const n = R.rt.on('tv').length; await R.close(); return `${h.players.length} playing, ${h.audience.length} watching, TV on ${n} channels`;
  },
};
const want = process.argv.slice(2), q = Object.keys(T).filter(k => !want.length || want.some(w => k.includes(w)));
await Promise.all(Array.from({ length: +process.env.AT_ONCE || 3 }, async () => { while (q.length) { const k = q.shift(), t = Date.now(); try { const note = await T[k](); console.log(`ok   ${k}${note ? ' · ' + note : ''}`); } catch (e) { bad++; console.log(`FAIL ${k}: ${String(e.message || e).slice(0, 400)} (${Math.round((Date.now() - t) / 1000)} s)`); } } }));
await b.close(); console.log(bad ? `${bad} failed` : 'lanes-e2e passed'); process.exit(bad ? 1 : 0);
