// Leaving mid-game (23 Dec): one phone taps Leave, one drops off, and the room doesn't sit through their clocks; the seat,
// the score and the turn are there when they come back. Closest Wins: everyone answers, then everyone bets.
import { chromium, CHROME } from '../tools/pw.mjs';
import { ownEverything, pickGame, listened } from './_setup.mjs';
const base = process.env.BASE || 'http://localhost:8765/', b = await chromium.launch({ executablePath: CHROME }), cx = await b.newContext({ viewport: { width: 1280, height: 720 } });
await ownEverything(cx);
const errs = [], ok = (c, m) => { if (!c) errs.push(m); console.log(c ? 'ok  ' : 'FAIL', m); };
const tv = await cx.newPage(); tv.on('pageerror', e => errs.push('tv ' + e.message));
await tv.goto(base + 'tv.html?local=1&away=8'); await tv.waitForSelector('.code'); const code = (await tv.textContent('.code')).trim();
const join = async (name, pg) => { const p = pg || await cx.newPage(); p.on('pageerror', e => errs.push(name + ' ' + e.message)); await p.setViewportSize({ width: 390, height: 844 }); await p.goto(`${base}play.html?local=1&pid=${name}&code=${code}`); await p.fill('#name', name).catch(() => {}); await p.click('#join').catch(() => {}); await p.waitForTimeout(500); return p; };
const ann = await join('Ann'), bob = await join('Bob');
const st = () => tv.evaluate(() => { const s = window.__st(); return s && { phase: s.phase, round: s.round, left: Math.round((s.deadline - Date.now()) / 1000), players: s.players.length }; });
const seats = () => tv.evaluate(() => JSON.parse(localStorage.getItem('pg-host')).players.map(p => [p.name, !!p.away]));
ok((await seats()).length === 2, 'two phones in');
await pickGame(tv, 'estimate'); await tv.click('[data-host=start]'); await tv.waitForFunction(() => window.__st()?.phase === 'answer', null, { timeout: 20000 }); await listened(ann);
const guess = async p => { await p.waitForSelector('#app input', { timeout: 20000 }); await p.fill('#app input', '50'); await p.click('#app button.btn:not(.ghost)'); };
// 1. Bob taps Leave. Ann answers: the step ends in seconds, not after its whole clock.
await bob.click('#leavefab .lfbtn'); await bob.click('#lfleave'); await bob.click('#lfleave'); await tv.waitForTimeout(700);
ok((await seats()).find(p => p[0] === 'Bob')?.[1] === true, 'Bob is marked as gone at once, seat kept');
const a = await st(); await tv.waitForTimeout(6000); const a2 = await st();
ok(a2.phase === 'answer' && a2.round === a.round, 'Ann is still thinking: nothing is cut short');
await guess(ann); const t0 = Date.now(); await tv.waitForFunction(() => window.__st()?.phase !== 'answer', null, { timeout: 20000 }).catch(() => {});
ok((await st()).phase !== 'answer', `the step ended ${Math.round((Date.now() - t0) / 1000)} s after Ann's answer (${a2.left} s were on the clock)`);
// 2. Bob comes back to the same seat.
await join('Bob', bob); await tv.waitForTimeout(1500);
const s2 = await seats(); ok(s2.length === 2 && s2.find(p => p[0] === 'Bob')?.[1] === false, 'Bob is back in the same seat ' + JSON.stringify(s2));
ok(!/spectat|watching/i.test(await bob.evaluate(() => document.querySelector('#app').innerText)), 'and playing, not watching');
console.log(errs.length ? 'errors ' + JSON.stringify(errs) : 'all good'); await b.close(); process.exit(errs.length ? 1 : 0);
