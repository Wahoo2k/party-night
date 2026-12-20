// How a game starts (Tom, 20 Dec): the title, the sample round by itself, then a ready screen that waits,
// with Start and How to play on the TV and on every phone. Sides: everyone taps Ready instead.
import { chromium, CHROME } from '../tools/pw.mjs';
const out = process.env.SHOTS || 'test';
const b = await chromium.launch({ executablePath: CHROME });
const errors = []; const ok = (c, m) => { if (!c) errors.push(m); };
const ctx = await b.newContext({ viewport: { width: 1280, height: 720 } });
const tv = await ctx.newPage(); tv.on('pageerror', e => errors.push('tv ' + e.message));
await tv.goto((process.env.BASE || 'http://localhost:8765/') + 'tv.html?local=1&intro=1'); await tv.waitForSelector('.gcard');
for (let i = 0; i < 4; i++) await tv.click('[data-host=addbot]');
const code = await tv.evaluate(() => JSON.parse(localStorage.getItem('pg-host')).code);
const join = async name => { const p = await ctx.newPage(); await p.setViewportSize({ width: 390, height: 780 }); p.on('pageerror', e => errors.push('phone ' + e.message)); await p.goto((process.env.BASE || 'http://localhost:8765/') + 'play.html?local=1'); await p.fill('#code', code); await p.fill('#name', name); await p.click('#join'); await p.waitForSelector("text=You're in"); return p; };
const a = await join('Ann'), c = await join('Cy');
await tv.evaluate(() => document.querySelector('.gcard[data-game=werewolf]').click()); await tv.click('[data-host=start]');
// Since 19 Dec every game plays its sample round first, on the TV and on every phone; Skip (on the TV or any phone)
// leads to the rules.
await tv.waitForSelector('.walkbar', { timeout: 8000 }).then(() => {}, () => errors.push('the sample round did not open before the rules'));
ok(await tv.locator('[data-host=skipwalk]').count() === 1, 'the sample round can be skipped on the TV');
await a.waitForSelector('.psample .sampleph .panel', { timeout: 8000 }).then(() => {}, () => errors.push('the phone does not show the sample screen'));
ok(await a.locator('.psample #skipwalk').count() === 1, 'the phone has a Skip button');
await a.click('#skipwalk');
await tv.waitForSelector('.intro');
const st = () => tv.evaluate(() => { const h = JSON.parse(localStorage.getItem('pg-host')); return { state: !!h.state, intro: !!h.intro }; });
ok((await st()).intro && !(await st()).state, 'intro shows before the game starts');
ok((await tv.locator('.intro .introline').textContent()).trim().split(' ').length >= 4 && await tv.locator('.introsteps li').count() === 0, 'the TV shows one short line, not a list of steps');
await a.waitForSelector('#rdy'); ok(await a.locator('.pintro .pline').count() === 1 && await a.locator('.pintro details li').count() >= 3, 'the phone shows the line, with every step one tap away');
await tv.waitForTimeout(4500); await tv.screenshot({ path: `${out}/intro-tv.png` }); await a.screenshot({ path: `${out}/intro-phone.png` });
ok(await a.locator('#howto').count() === 1 && await tv.locator('.intro [data-host=demo]').count() === 1, 'How to play is on the TV and the phone');
await c.click('#howto'); await tv.waitForSelector('.walkbar', { timeout: 8000 }).then(() => {}, () => errors.push('How to play on a phone did not run the sample round'));
await tv.waitForTimeout(800); await tv.click('[data-host=skipwalk]'); await tv.waitForSelector('.intro'); await tv.waitForTimeout(1000);
ok(!(await st()).state, 'the game waits on the ready screen'); await a.click('#rdy'); await tv.waitForTimeout(1200);
ok((await st()).state && !(await st()).intro, 'Start on any phone starts the game');
// the second time too: the title, the sample round, the ready screen; Back during the title goes back
const quit = async () => { await tv.mouse.move(40, 40); await tv.mouse.move(60, 60); await tv.click('[data-host=endgame]'); await tv.click('[data-host=endgame]'); await tv.waitForTimeout(600); };
const pick = async g => { await tv.evaluate(id => document.querySelector(`.gcard[data-game=${id}]`)?.click(), g); await tv.waitForTimeout(400); await tv.click('[data-host=start]'); };
await quit(); await pick('werewolf'); await tv.waitForTimeout(600);
await tv.evaluate(() => window.partyBack()); await tv.waitForTimeout(400); ok(!(await st()).intro && !(await st()).state, 'Back during the title goes to the join screen');
await tv.waitForTimeout(3500); ok(!(await st()).intro && !(await st()).state, 'and stays there'); await tv.click('[data-host=start]');
await tv.waitForSelector('.walkbar', { timeout: 12000 }).then(() => {}, () => errors.push('the second time: no sample round')); await tv.waitForTimeout(800); await tv.click('[data-host=skipwalk]'); await tv.waitForSelector('.intro');
await tv.waitForTimeout(1000); ok(await tv.evaluate(() => document.activeElement?.dataset?.host) === 'start', 'the remote is on Start'); await tv.keyboard.press('Enter'); await tv.waitForTimeout(1200);
ok((await st()).state, 'Start on the TV starts the game');
// Play again: the title and the ready screen, no sample round
await tv.evaluate(() => { const st = window.__st(); st.phase = 'over'; st.winner = 'village'; st.eventId = (st.eventId || 0) + 1; }); await a.waitForSelector('[data-rm=again]', { timeout: 40000, state: 'attached' }); await a.evaluate(() => document.querySelector('[data-rm=again]').click()); await tv.waitForTimeout(500);
ok((await st()).intro && !(await st()).state, 'Play again opens with the title'); await tv.waitForSelector('.intro', { timeout: 12000 }); ok(await tv.locator('.walkbar').count() === 0, 'Play again: no sample round');
await tv.waitForTimeout(1000); await tv.keyboard.press('Enter'); await tv.waitForTimeout(1200); ok((await st()).state, 'Play again starts from the ready screen');
// sides: one Ready is not enough
await quit(); await pick('bowl'); await a.waitForSelector('#skipwalk, #rdy', { timeout: 12000 }); if (await a.locator('#skipwalk').count()) await a.click('#skipwalk');
ok(!(await tv.evaluate(() => JSON.parse(localStorage.getItem('pg-host')).players.some(p => p.away))), 'a phone that only watched is not marked away');
await a.waitForSelector('#rdy'); await tv.waitForTimeout(1000); await a.click('#rdy'); await tv.waitForTimeout(800); ok(!(await st()).state, 'sides: one Ready is not enough'); await c.click('#rdy'); await tv.waitForTimeout(1200); ok((await st()).state, 'sides: everyone Ready starts it');
console.log(errors.length ? 'FAIL\n' + errors.join('\n') : 'ok intro-e2e'); await b.close(); process.exit(errors.length ? 1 : 0);
