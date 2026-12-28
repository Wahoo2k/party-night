// Play tickets, end to end, in one browser against the stand-in server (tools/mockparty.mjs): the TV asks the server
// what it may play, sends the ticket with a paid game, and a real phone page reads it before it shows the game.
// Needs the local server:  python3 tools/serve.py 8765   then   node test/ticket-e2e.mjs [whole]
// "whole" also plays one paid game and one free game from the first screen to the podium (a few minutes).
import { chromium, CHROME } from '../tools/pw.mjs';
import { mockParty } from '../tools/mockparty.mjs';
import { readTicket } from '../js/ticket.js';
const base = process.env.BASE || 'http://localhost:8765/', WHOLE = process.argv.includes('whole');
// Parts can be run one at a time: node test/ticket-e2e.mjs only=free,paid   (free paid try pass grace gift screens code clock mixed)
const only = (process.argv.find(a => a.startsWith('only=')) || '').slice(5).split(',').filter(Boolean), want = part => !only.length || only.includes(part);
const errors = [], notes = [];
const ok = (c, m) => { notes.push((c ? 'ok: ' : 'FAIL: ') + m); console.log(notes.at(-1)); if (!c) errors.push(m); };
const b = await chromium.launch({ executablePath: CHROME });
const TV = 'tvtesttvtesttvtesttvtest01', DAY = 864e5, HOUR = 36e5;
const HELD = /Not ready on this screen/;

// One TV and one phone in a room. tickets: js/config.js's setting for this run. clock: how far the TV's clock is out.
async function room(srv, { tickets = 'on', clock = 0, settings = { short: true } } = {}) {
  const ctx = await b.newContext({ viewport: { width: 960, height: 540 } });
  await srv.route(ctx, { tickets });
  const tv = await ctx.newPage(), bad = [];
  const watch = (p, who) => { p.on('pageerror', e => bad.push(who + ' ' + e.message.slice(0, 160))); };
  watch(tv, 'tv');
  if (clock) await tv.addInitScript(d => { const now = Date.now.bind(Date); Date.now = () => now() + d; }, clock);
  await tv.goto(base + 'robots.txt');
  await tv.evaluate(([id, set]) => { localStorage.clear(); localStorage.setItem('pg-tv', JSON.stringify(id)); localStorage.setItem('pg-intro', '1');
    const code = Array.from({ length: 4 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ'[Math.floor(Math.random() * 24)]).join('');
    localStorage.setItem('pg-host', JSON.stringify({ code, players: [], gameId: 'quick', state: null, settings: set })); }, [TV, settings]);
  // Opening the TV page again puts away any game that was running, as a fresh sitting would.
  const open = async () => {
    await tv.goto(base + 'robots.txt');
    await tv.evaluate(() => { const h = JSON.parse(localStorage.getItem('pg-host')); localStorage.setItem('pg-host', JSON.stringify({ ...h, state: null, intro: null, screen: 'menu' })); });
    await tv.goto(base + 'tv.html?local=1&plainbots=1&autoplay=1&tk=1'); await tv.waitForSelector('.code'); await tv.waitForTimeout(700); };
  await open();
  const code = (await tv.textContent('.code')).trim();
  const ph = await ctx.newPage(); watch(ph, 'phone');
  const join = async () => { await ph.goto(`${base}play.html?local=1&autoplay=1&tk=1&code=${code}`); await ph.fill('#name', 'Kate').catch(() => {}); await ph.click('#join').catch(() => {}); await ph.waitForTimeout(600); };
  await join();
  const H = () => tv.evaluate(() => JSON.parse(localStorage.getItem('pg-host')));
  const st = () => tv.evaluate(() => window.__st?.()?.phase || '');
  const tvText = async () => (await tv.evaluate(() => document.querySelector('#app').innerText)).replace(/\s+/g, ' ');
  const phText = async () => (await ph.evaluate(() => document.querySelector('#app').innerText)).replace(/\s+/g, ' ');
  const badge = id => tv.evaluate(g => { const c = document.querySelector(`.gcard[data-game=${g}]`); return !c ? 'none' : /🔒/.test(c.innerText) || c.querySelector('.glock') ? 'lock' : /Free try/.test(c.innerText) ? 'try' : /Free/.test(c.innerText) ? 'free' : 'open'; }, id);
  const menu = async () => { for (let i = 0; i < 4 && (await H()).screen !== 'menu'; i++) { await tv.evaluate(() => document.querySelector('[data-host=menu]')?.click() || window.partyBack()); await tv.waitForTimeout(500); } };
  const pick = async id => { await menu(); for (let i = (await H()).players.length; i < 4; i++) { await tv.click('[data-host=addbot]').catch(() => {}); await tv.waitForTimeout(120); }
    await tv.evaluate(g => document.querySelector(`.gcard[data-game=${g}]`).click(), id); await tv.waitForTimeout(600); };
  // Press start (and whatever the walkthrough asks) until the game is running, or give up after `ms`.
  const start = async (ms = 25000) => { const t0 = Date.now();
    while (Date.now() - t0 < ms && !(await st())) { await ph.click('#hsok', { timeout: 80 }).catch(() => {}); await ph.click('#rdy', { timeout: 80 }).catch(() => {});
      await tv.evaluate(() => document.querySelector('[data-host=start]:not([disabled]), [data-host=skipintro], [data-host=go]')?.click()); await tv.waitForTimeout(500); }
    return !!(await st()); };
  // The phone's own screen for the running game: it has drawn something that is not the hold card or the lobby.
  const phonePlays = async (ms = 20000) => { const t0 = Date.now(); let t = '';
    while (Date.now() - t0 < ms) { t = await phText(); if (HELD.test(t)) return false; if (t && !/You're in|Joining|No answer/.test(t) && await st()) { await ph.waitForTimeout(700); return !HELD.test(await phText()); } await ph.waitForTimeout(250); }
    return false; };
  // Play to the podium the way tools/playthrough.mjs does: the phone answers like a bot, Next is pressed on a step that waits.
  const finish = async (cap = 600000) => { const t0 = Date.now(); let last = '', at = Date.now(), held = false;
    while (Date.now() - t0 < cap) { const p = await st(); if (p === 'over') return { over: true, held, secs: Math.round((Date.now() - t0) / 1000) };
      if (HELD.test(await phText())) held = true;
      if (p !== last) { last = p; at = Date.now(); }
      await ph.click('#hsok', { timeout: 60 }).catch(() => {}); await ph.click('#rdy', { timeout: 60 }).catch(() => {});
      if (!p) await tv.evaluate(() => document.querySelector('[data-host=start]:not([disabled]), [data-host=skipintro], [data-host=go]')?.click());
      else if (Date.now() - at > 20000) { await tv.evaluate(() => document.querySelector('[data-host=next]')?.click()); at = Date.now(); }
      await tv.waitForTimeout(400); }
    return { over: false, held, secs: Math.round((Date.now() - t0) / 1000), phase: await st() }; };
  const own = () => tv.evaluate(() => JSON.parse(localStorage.getItem('pg-own')));
  return { ctx, tv, ph, code, H, st, tvText, phText, badge, pick, start, phonePlays, finish, own, open, join, menu, bad, close: () => ctx.close() };
}
const asked = srv => srv.calls.filter(c => c.action === 'tv');

// ---- a free game: no account, the server out of reach from the first moment ----
if (want('free')) {
  const srv = await mockParty(); srv.down = true;
  const r = await room(srv);
  ok((await r.badge('quick')) === 'free', 'free game with no server: marked Free');
  await r.pick('quick'); ok(await r.start(), 'free game with no server: starts');
  ok(await r.phonePlays(), 'free game with no server: the phone plays');
  ok(!(await r.own())?.ticket && asked(srv).length === 0, 'free game: nothing came from the server and nothing was needed');
  if (WHOLE) { const f = await r.finish(); ok(f.over && !f.held, `free game played to the podium with no server (${f.secs}s${f.over ? '' : ', stopped at ' + f.phase})`); }
  ok(!r.bad.length, 'free game: no page errors' + (r.bad.length ? ': ' + r.bad.join(' | ') : ''));
  await r.close();
}
// ---- paid: an account that bought Game Night, linked to this screen ----
if (want('paid')) {
  const srv = await mockParty(); srv.link(TV, 'u1'); srv.buy('u1', 'gamenight');
  const r = await room(srv);
  const f = readTicket((await r.own()).ticket || '');
  ok(!!f && f.p.join() === 'gamenight' && !f.a, 'paid: the screen holds a ticket for the pack it owns');
  ok((await r.badge('trivia')) === 'open' && (await r.badge('funny')) === 'try', 'paid: its pack is open, another pack is on its free try');
  const before = asked(srv).length;
  await r.pick('trivia'); const t0 = Date.now(); ok(await r.start(), 'paid: the game starts');
  ok(asked(srv).filter(c => c.want).length === 0, 'paid: starting an owned game asks the server nothing extra');
  ok(await r.phonePlays(), 'paid: the phone plays');
  // the server goes away mid-game; the phone is reloaded and comes back to its seat
  srv.down = true; await r.join();
  ok(await r.phonePlays(), 'server down mid-game: a phone that reloads still plays');
  if (WHOLE) { const g = await r.finish(); ok(g.over && !g.held, `paid game played to the podium, server down from the first round (${g.secs}s${g.over ? '' : ', stopped at ' + g.phase})`); }
  // server down at start: the TV page is opened again with the server still away
  await r.open(); await r.join();
  ok((await r.badge('trivia')) === 'open', 'server down at start: the owned pack is still open');
  await r.pick('trivia'); ok(await r.start() && await r.phonePlays(), 'server down at start: the game starts and the phone plays');
  ok(!r.bad.length, 'paid: no page errors' + (r.bad.length ? ': ' + r.bad.join(' | ') : ''));
  await r.close();
}
// ---- nothing bought: the free try, then locked ----
if (want('try')) {
  const srv = await mockParty();
  const r = await room(srv);
  ok((await r.badge('trivia')) === 'try', 'unpaid: a paid game is on its free try');
  await r.pick('trivia'); ok(await r.start(), 'unpaid: the free try starts');
  ok(asked(srv).filter(c => c.want === 'trivia').length === 1, 'unpaid: the free try asked the server once');
  ok(await r.phonePlays(), 'unpaid: the phone plays the free try');
  // the try has run its time on the server; the same screen asks again
  srv.shift = 13 * HOUR;
  await r.open(); await r.join(); await r.pick('trivia'); await r.start(4000);
  ok(!(await r.st()) && /Link|unlock|Unlock|not on this screen|Pack|pack/.test(await r.tvText()), 'unpaid: after the try the game is locked and the screen says how to open it');
  ok(!HELD.test(await r.phText()), 'unpaid: the phone just waits in the lobby');
  await r.menu(); ok((await r.badge('quick')) === 'free', 'unpaid: free games stay open');
  await r.close();
}
// ---- nothing bought, and the server cannot be reached: a free try waits for it ----
if (want('try')) {
  const srv = await mockParty(); srv.down = true;
  const r = await room(srv);
  await r.pick('trivia'); await r.start(4000);
  ok(!(await r.st()) && /needs the internet/.test(await r.tvText()), 'free try with no server: the screen says the game needs the internet');
  srv.down = false; ok(await r.start() && await r.phonePlays(), 'free try: starts once the server is back');
  await r.close();
}
// ---- a weekend pass: running, then ended ----
if (want('pass')) {
  const srv = await mockParty(); srv.link(TV, 'u2'); srv.buy('u2', 'pass_night', { days: 2 });
  const r = await room(srv);
  ok((await r.badge('trivia')) === 'open' && (await r.badge('funny')) === 'open', 'weekend pass: every game is open');
  await r.pick('funny'); ok(await r.start() && await r.phonePlays(), 'weekend pass: a game starts and the phone plays');
  srv.shift = 3 * DAY;   // the pass has ended (the try below is this screen's first, so it still gets one)
  await r.open(); await r.join();
  ok((await r.badge('trivia')) === 'try', 'expired pass: games go back to their free try');
  await r.close();
}
// ---- a screen that has not reached the server for longer than the grace period ----
if (want('grace')) {
  const srv = await mockParty(); srv.link(TV, 'u3'); srv.buy('u3', 'gamenight');
  srv.shift = -8 * DAY;   // the last time this screen reached the server was eight days ago
  const r = await room(srv);
  await r.tv.evaluate(() => { const o = JSON.parse(localStorage.getItem('pg-own')); localStorage.setItem('pg-own', JSON.stringify({ ...o, skew: 0, at: o.at - 8 * 864e5 })); });   // (the clocks agreed then, as they do now)
  srv.down = true; await r.open(); await r.join();
  ok((await r.badge('trivia')) !== 'open', 'past the grace period with no server: the pack is no longer open');
  await r.pick('trivia'); await r.start(4000);
  ok(!(await r.st()) && /needs the internet/.test(await r.tvText()), 'past the grace period: the screen asks for the internet');
  srv.shift = 0; srv.down = false; ok(await r.start() && await r.phonePlays(), 'past the grace period: one answer from the server and it plays again');
  await r.close();
}
// ---- gifted: a pack from a gift code, and a pass from one ----
if (want('gift')) {
  const srv = await mockParty(); srv.link(TV, 'u4'); srv.buy('u4', 'family');
  const r = await room(srv);
  ok((await r.badge('funny')) === 'open' && (await r.badge('trivia')) === 'try', 'gifted pack: that pack is open');
  await r.pick('funny'); ok(await r.start() && await r.phonePlays(), 'gifted pack: the phone plays');
  await r.close();
  const srv2 = await mockParty(); srv2.link(TV, 'u5'); srv2.buy('u5', 'pass_gift', { status: 'active', days: 30 });
  const r2 = await room(srv2);
  await r2.pick('spin'); ok(await r2.start() && await r2.phonePlays(), 'gifted pass: any game plays');
  await r2.close();
}
// ---- too many screens: two other screens of the account are in a paid game ----
if (want('screens')) {
  const srv = await mockParty(); srv.link(TV, 'u6'); srv.buy('u6', 'gamenight'); srv.playing('othertvothertvothertv001', 'u6'); srv.playing('othertvothertvothertv002', 'u6');
  const r = await room(srv);
  await r.pick('trivia'); await r.start(3000);
  ok(!(await r.st()) && /in use elsewhere/i.test(await r.tvText()), 'too many screens: the third screen is told the account is in use');
  await r.menu(); await r.pick('quick'); ok(await r.start() && await r.phonePlays(), 'too many screens: free games still play');
  await r.close();
}
// ---- an access code on the screen (reviewers, demos), no account ----
if (want('code')) {
  const srv = await mockParty(); srv.db.tvPasses.set(TV, Date.now() + 30 * DAY);
  const r = await room(srv);
  ok(readTicket((await r.own()).ticket || '')?.a === 1, 'access code: the ticket opens every game');
  await r.pick('spin'); ok(await r.start() && await r.phonePlays(), 'access code: the phone plays');
  await r.close();
}
// ---- the TV's clock is wrong ----
for (const [what, clock] of want('clock') ? [['40 days fast', 40 * DAY], ['40 days slow', -40 * DAY]] : []) {
  const srv = await mockParty(); srv.link(TV, 'u7'); srv.buy('u7', 'gamenight');
  const r = await room(srv, { clock });
  ok((await r.badge('trivia')) === 'open', `TV clock ${what}: the owned pack is open`);
  await r.pick('trivia'); ok(await r.start() && await r.phonePlays(), `TV clock ${what}: the game starts and the phone plays`);
  srv.down = true; await r.open(); await r.join(); await r.pick('trivia');
  ok(await r.start() && await r.phonePlays(), `TV clock ${what}, server away: still plays`);
  await r.close();
}
// ---- older and newer sides together ----
if (want('mixed')) {
  // a TV page from before tickets (js/config.js as committed: off) with the new server
  const srv = await mockParty(); srv.link(TV, 'u8'); srv.buy('u8', 'gamenight');
  const r = await room(srv, { tickets: 'off' });
  ok(asked(srv).length > 0 && asked(srv).every(c => !('hk' in c) && !('want' in c)), 'older TV: asks the way it always has');
  ok(!(await r.own()).ticket && (await r.own()).packs.join() === 'gamenight', 'older TV, new server: gets the answer it always got');
  await r.pick('trivia'); ok(await r.start() && await r.phonePlays(), 'older TV, new server: plays');
  await r.close();
  // 'watch': new pages with a server that does not make tickets yet
  const old = await mockParty(); old.old = true; old.link(TV, 'u9'); old.buy('u9', 'gamenight');
  const w = await room(old, { tickets: 'watch' });
  ok((await w.badge('trivia')) === 'open', 'watch, older server: the owned pack is open as before');
  await w.pick('trivia'); ok(await w.start() && await w.phonePlays(), 'watch, older server: plays');
  await w.menu(); await w.pick('funny'); ok(await w.start() && await w.phonePlays(), 'watch, older server: a free try plays too');
  await w.close();
  // 'watch' with the new server: tickets go out, nothing is held
  const srv3 = await mockParty();
  const w3 = await room(srv3, { tickets: 'watch' });
  await w3.pick('trivia'); ok(await w3.start() && await w3.phonePlays(), 'watch, new server: a free try plays');
  ok(asked(srv3).some(c => c.want === 'trivia'), 'watch, new server: the try was asked for');
  await w3.close();
}
await b.close();
console.log(`\n${notes.filter(n => n.startsWith('ok')).length} passed, ${errors.length} failed`);
if (errors.length) { console.log('FAILED:\n' + errors.join('\n')); process.exit(1); }
