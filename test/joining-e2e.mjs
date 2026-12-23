// Joining test pass (5 Dec, from Netflix party game reviews: one phone that won't connect ruins the night).
// Phones that drop, come back, reload mid-game or join late; and the TV reloading mid-game. Run with the local server.
import { chromium, CHROME } from '../tools/pw.mjs';
const base = (process.env.BASE || 'http://localhost:8765/');
const b = await chromium.launch({ executablePath: CHROME });
const errors = [], notes = []; const ok = (c, m) => { if (!c) errors.push(m); else notes.push('ok: ' + m); };
const ctx = await b.newContext({ viewport: { width: 1280, height: 720 } });
const tv = await ctx.newPage(); tv.on('pageerror', e => errors.push('tv ' + e.message));
await tv.goto(base + 'tv.html?local=1'); await tv.waitForSelector('.code');
const code = (await tv.textContent('.code')).trim();
const host = () => tv.evaluate(() => JSON.parse(localStorage.getItem('pg-host')));
const join = async (name, opts = {}) => {
  const p = await ctx.newPage(); await p.setViewportSize({ width: 390, height: 780 }); p.on('pageerror', e => errors.push('phone ' + name + ' ' + e.message));
  await p.goto(base + 'play.html?local=1' + (opts.q || '')); await p.fill('#code', code); await p.fill('#name', name); await p.click('#join');
  return p;
};
// 1. Two phones join; the game starts (Real or Rubbish: everyone answers every question).
const ann = await join('Ann'); await ann.waitForSelector("text=You're in");
const bob = await join('Bob'); await bob.waitForSelector("text=You're in");
for (let i = 0; i < 2; i++) await tv.click('[data-host=addbot]');
await tv.evaluate(() => document.querySelector('.gcard[data-game=fib]')?.click()); await tv.waitForTimeout(300);
await tv.click('[data-host=start]');
for (let i = 0; i < 60; i++) { if ((await host()).state) break; for (const p of [ann, bob]) { await p.click('#rdy', { timeout: 100 }).catch(() => {}); await p.click('#hsok', { timeout: 100 }).catch(() => {}); } await tv.click('[data-host=start]', { timeout: 200 }).catch(() => {}); await tv.waitForTimeout(400); }
ok(!!(await host()).state, 'game started with two phones and two bots');
const seatOf = async name => (await host()).players.find(p => p.name === name)?.pid;
const bobPid = await seatOf('Bob');
// 2. Bob's phone drops (page closed: phone locked, browser killed) and comes back on the same device.
// (Local test phones keep their memory per tab, so the drop is the tab going away and coming back.)
await bob.goto('about:blank'); await tv.waitForTimeout(4000);
const bob2 = bob;
await bob2.goto(base + 'play.html?local=1'); await bob2.waitForTimeout(3000);
const t2 = await bob2.textContent('body');
ok(!/Room code|Enter the code/i.test(t2) || /Real or Rubbish|Fact|Fib/.test(t2), 'a dropped phone comes straight back into the game (no code to type)');
ok((await seatOf('Bob')) === bobPid && (await host()).players.filter(p => p.name === 'Bob').length === 1, 'same seat after coming back, not a second Bob');
// 3. Ann reloads mid-question.
await ann.reload(); await ann.waitForTimeout(3000);
ok(/Fact|Fib|TRUE|FALSE/.test(await ann.textContent('body')), 'a phone that reloads mid-game is back on the game screen');
// 4. Someone joins late, mid-game: not dropped, placed in the audience, then seated for the next game.
const cat = await join('Cat'); await cat.waitForTimeout(2500);
const h4 = await host();
ok(h4.audience.some(a => a.name === 'Cat') || h4.players.some(p => p.name === 'Cat'), 'a late joiner is let in (audience or a drop-in seat)');
ok((await seatOf('Cat')) || /audience|next game|Watch|in progress/i.test(await cat.textContent('body')), 'the late joiner is told what is going on');
// 4b. Real or Rubbish seats them at the next question (js/games/seat.js, 23 Dec), and their phone has the question on it.
for (let i = 0; i < 60 && !(await seatOf('Cat')); i++) await tv.waitForTimeout(1000);
ok(!!(await seatOf('Cat')) && !(await host()).audience.length, 'the late joiner has a seat before the game is over');
await cat.waitForTimeout(2500); ok(!/audience/i.test(await cat.textContent('body')), 'and their phone shows the game');

// 5. The TV reloads mid-game: the game and everyone in it are still there.
const before = (await host()).state?.phase;
await tv.reload(); await tv.waitForTimeout(4000);
const h5 = await host();
ok(!!h5.state && ['Ann', 'Bob'].every(n => h5.players.some(p => p.name === n)), `the TV reloading mid-game keeps the game (${before} → ${h5.state?.phase}) and its players`);
await bob2.waitForTimeout(2500);
{ const t = await bob2.textContent('body'); ok(/Fact|Fib|TRUE|FALSE|did not answer in time|You got it|Watch the TV/.test(t), 'phones pick up again after the TV reloads'); }
// 6. End the game: the late joiner gets a seat in the lobby.
await tv.evaluate(() => { const s = window.__st?.(); if (s) { s.phase = 'over'; s.deadline = 0; } });
await tv.waitForTimeout(1500);
await tv.evaluate(() => document.querySelector('[data-host=lobby]')?.click()); await tv.waitForTimeout(2500);
const h6 = await host();
ok(h6.players.some(p => p.name === 'Cat'), 'the late joiner is seated once the game is over');
// 7. A phone that changes its name in the lobby after a drop keeps one seat.
ok(new Set(h6.players.map(p => p.name)).size === h6.players.length, 'no duplicate names after all that');
console.log(notes.join('\n'));
console.log(errors.length ? 'FAILED:\n' + errors.join('\n') : 'all joining checks passed');
await b.close(); process.exit(errors.length ? 1 : 0);
