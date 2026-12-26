// A game never starts below its minimum (26 Dec, Who Said That? went from three players to four). On a customer's screen: three
// people wait for a fourth; somebody leaving on the ready screen sends the room back to the join screen; a
// game already going carries on without them; and Play again with too few goes back to the join screen too. Needs the local server.
import { chromium, CHROME } from '../tools/pw.mjs';
import { freshCustomer, pickGame } from './_setup.mjs';
const base = process.env.BASE || 'http://localhost:8765/', b = await chromium.launch({ executablePath: CHROME });
const errs = [], ok = (c, m) => { if (c) console.log('ok: ' + m); else errs.push(m); };
const ctx = await b.newContext({ viewport: { width: 1280, height: 720 } }); await freshCustomer(ctx);
await ctx.addInitScript(() => { try { localStorage.setItem('pg-own', JSON.stringify({ linked: true, admin: false, packs: ['bignight'], pass: false, screen: false, at: Date.now() })); } catch { /* about:blank */ } });   // the pack is bought, so Play again isn't locked
const tv = await ctx.newPage(); tv.on('pageerror', e => errs.push('tv ' + e.message));
await tv.goto(base + 'tv.html?local=1&intro=1'); await pickGame(tv, 'whosaid');
const host = () => tv.evaluate(() => JSON.parse(localStorage.getItem('pg-host'))), code = (await host()).code;
const join = async name => { const p = await ctx.newPage(); p.on('pageerror', e => errs.push(name + ' ' + e.message)); await p.setViewportSize({ width: 375, height: 667 }); await p.goto(base + 'play.html?local=1'); await p.fill('#code', code); await p.fill('#name', name); await p.click('#join'); await tv.waitForTimeout(700); return p; };
const leave = async p => { await p.evaluate(() => { const l = document.querySelector('#leave'); if (l) return l.click(); const f = document.querySelector('#lfleave'); f.click(); f.click(); }); await tv.waitForTimeout(1500); };
const lobby = () => tv.evaluate(() => ({ need: document.querySelector('.ringmid')?.innerText || '', facts: document.querySelector('.pfacts')?.innerText || '', off: !!document.querySelector('[data-host=start]')?.disabled }));
const start = async () => { await tv.evaluate(() => document.querySelector('[data-host=start]').click()); await tv.waitForSelector('.introready', { timeout: 20000 }); await tv.waitForTimeout(800); };
const st = () => tv.evaluate(() => window.__st()?.phase || null), shot = n => process.env.SHOT && tv.screenshot({ path: `${process.env.SHOT}-${n}.png` });

const ps = []; for (const n of ['Ann', 'Bob', 'Cat']) ps.push(await join(n));
let l = await lobby(); await shot('three');
ok(/4.12 players/.test(l.facts), `the join screen says 4 to 12 (${l.facts})`);
ok(l.off && /need 1 more/.test(l.need), `three people: one more needed, no start (${l.need})`);
ok(/4.12 players|at least 4/.test(await ps[0].textContent('body')) || !/3.12/.test(await ps[0].textContent('body')), 'no phone says three');
ps.push(await join('Dan')); l = await lobby(); ok(!l.off, 'four people can start');

await start(); await leave(ps[3]); await tv.keyboard.press('Enter'); await tv.waitForTimeout(1500);
l = await lobby(); ok((await st()) === null && l.off && /need 1 more/.test(l.need), `left on the ready screen: back to the join screen (${await st()}, ${l.need})`);

ps[3] = await join('Dan'); await start(); await tv.keyboard.press('Enter'); await tv.waitForTimeout(2500);
ok((await st()) === 'answer', `four people play (${await st()})`);
await leave(ps[3]); await tv.waitForTimeout(6000);
ok((await st()) === 'answer', 'a game already going carries on without them'); await shot('left');
for (const p of ps.slice(0, 3)) { await p.waitForSelector('#a0', { timeout: 30000 }); await p.fill('#a0', 'Tacos'); await p.fill('#a1', 'Napping'); await p.click('#af .btn'); }
await tv.waitForFunction(() => window.__st()?.phase === 'guess', null, { timeout: 20000 }).then(() => ok(true, 'it does not wait for the one who left'), () => errs.push('stuck waiting for the one who left'));
await tv.evaluate(() => { const s = window.__st(); s.phase = 'over'; s.eventId = (s.eventId || 0) + 1; });
await ps[0].waitForSelector('[data-rm=again]', { timeout: 40000, state: 'attached' }); await tv.waitForTimeout(3000);
await ps[0].evaluate(() => document.querySelector('[data-rm=again]').click()); await tv.waitForTimeout(1500);
l = await lobby(); await shot('again');
ok((await st()) === null && l.off && /3 players in/.test(l.need) && /need 1 more/.test(l.need), `Play again with three: back to the join screen (${await st()}, ${l.need})`);

console.log(errs.length ? 'FAIL minimum-e2e ' + errs.join('; ') : 'ok minimum-e2e'); await b.close(); process.exit(errs.length ? 1 : 0);
