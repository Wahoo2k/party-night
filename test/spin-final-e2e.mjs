// Light It Up (was Spin & Solve) final round in a local browser: TV, one phone and a bot. Jumps to the end of the last puzzle by editing
// the TV's saved state, then plays the final round from the phone. Run with the local server on :8765.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const base = 'http://localhost:8765/';
const out = process.argv[2] || '/tmp';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const ctx = await b.newContext({ viewport: { width: 1280, height: 720 } });
const errors = [];
const tv = await ctx.newPage(); tv.on('pageerror', e => errors.push('tv ' + e.message));
await tv.goto(base + 'tv.html?local=1&plainbots=1'); await tv.waitForSelector('.code');
await tv.evaluate(() => localStorage.clear()); await tv.reload(); await tv.waitForSelector('.code');
const code = (await tv.textContent('.code')).trim();
const me = await ctx.newPage(); me.on('pageerror', e => errors.push('me ' + e.message));
await me.setViewportSize({ width: 390, height: 800 });
await me.goto(base + 'play.html?local=1'); await me.fill('#code', code); await me.fill('#name', 'Tom'); await me.click('#join');
await me.waitForSelector("text=You're in");
await tv.click('[data-host=addbot]');
await tv.evaluate(() => document.querySelector('.gcard[data-game=spin]').click()); await tv.click('[data-host=start]');
const st = () => tv.evaluate(() => JSON.parse(localStorage.getItem('pg-host')).state);
for (let i = 0; i < 60; i++) { const s = await st(); if (s && s.phase === 'spin') break; await tv.waitForTimeout(500); }
for (let i = 0; i < 120; i++) { const pages = ctx.pages().slice(1); let busy = false; for (const pg of pages) if (await pg.$('.listenbar')) busy = true; if (!busy && i > 2) break; await tv.waitForTimeout(250); }   // the host finishes the rules first
// jump to the end of the last puzzle
await tv.evaluate(() => { const h = JSON.parse(localStorage.getItem('pg-host')); const s = h.state; s.r = s.puzzles.length - 1; s.phase = 'roundEnd'; s.round += 5; s.deadline = Date.now() + 1500; const ids = Object.keys(s.total); s.total[ids[0]] = 2500; s.total[ids[1]] = 800; localStorage.setItem('pg-host', JSON.stringify(h)); });
await tv.reload();
// Last Light (6 Dec): bets first, then the board lights itself one letter at a time. Nobody is given or picks a letter;
// an answer locked in early pays the bet three times over, then double, then even.
const checks = []; const ok = (c, m) => { checks.push((c ? 'ok: ' : 'FAIL: ') + m); if (!c) errors.push(m); };
for (let i = 0; i < 60; i++) { const s = await st(); if (s && s.phase === 'finalBet') break; if (s?.phase === 'roundEnd' && i > 20) await tv.click('[data-host=next]').catch(() => {}); await tv.waitForTimeout(500); }
ok((await st()).phase === 'finalBet', 'the last puzzle opens on the bets');
await me.waitForSelector('#bf');
await me.screenshot({ path: out + '/p-final-bet.png' }); await tv.screenshot({ path: out + '/tv-final-bet.png' });
ok(await me.isDisabled('#bf [type=submit]'), 'the bet button is off until there is an amount');
await me.click('#bf [data-b]:last-of-type'); ok(!(await me.isDisabled('#bf [type=submit]')), 'the bet button wakes up after All in'); await me.click('#bf [type=submit]');
for (let i = 0; i < 60; i++) { if ((await st()).phase === 'finalSolve') break; await tv.waitForTimeout(500); }
ok((await st()).phase === 'finalSolve', 'then straight to the lights');
ok(!(await me.$('[data-fl]')) && !/pick/i.test(await me.textContent('#app')), 'no letter picking anywhere on the phone');
await me.waitForSelector('#ff', { timeout: 40000 });   // the host explains first
const ans = await tv.evaluate(async () => { const h = JSON.parse(localStorage.getItem('pg-host')); return (await import('./js/games/spin.js')).PUZZLES[h.state.fz].a; });
const first = await st(); ok(first.final.seq.length >= 4 && first.final.lit >= 1, 'a shuffled order of letters to light (' + first.final.seq.length + ')');
ok(await me.isDisabled('#ff button'), 'the answer button is off until something is typed');
// type half an answer, wait for two more letters to light: the typing box must stay, with what was typed and the focus
await me.type('#fsol', 'half an ans');
const litWas = (await st()).final.lit, patWas = await me.textContent('.pattern');
for (let i = 0; i < 40 && (await st()).final.lit < litWas + 2; i++) await tv.waitForTimeout(500);
ok((await st()).final.lit >= litWas + 2, 'letters keep lighting by themselves');
ok((await me.inputValue('#fsol')) === 'half an ans' && await me.evaluate(() => document.activeElement?.id === 'fsol'), 'the typing box keeps its text and the keyboard while letters light');
ok((await me.textContent('.pattern')) !== patWas, 'the pattern on the phone fills in as letters light');
const f1 = (await st()).final, lit1 = await tv.$$eval('.tile, .lt, [class*=tile]', els => els.length).catch(() => 0);
await tv.screenshot({ path: out + '/tv-final-light.png' }); await me.screenshot({ path: out + '/p-final-light.png' });
const pays = +(await me.textContent('[data-pays]')).replace('×', ''), paysTv = +(await tv.textContent('.paybar .on')).replace('×', '');
ok(pays === paysTv && [1, 2, 3].includes(pays), 'phone and TV agree what a right answer pays now (×' + pays + ')');
await me.fill('#fsol', ans.toLowerCase()); ok(!(await me.isDisabled('#ff button')), 'the answer button wakes up after typing');
const total0 = Object.values((await st()).total)[0], payAtLock = +(await me.textContent('[data-pays]')).replace('×', '');
await me.click('#ff button'); await me.waitForTimeout(700);
await me.screenshot({ path: out + '/p-final-locked.png' }); await tv.screenshot({ path: out + '/tv-final-locked.png' });
ok(/Answer locked/.test(await me.textContent('#app')), 'the phone says the answer is locked');
ok(new RegExp('×' + payAtLock).test(await tv.textContent('.roster')) || payAtLock === 1, 'the TV shows when Tom locked in (×' + payAtLock + '), not what he typed');
ok(!(await tv.textContent('#app')).toUpperCase().includes(ans), 'the answer is not on the TV before the reveal');
await tv.click('[data-host=next]');
for (let i = 0; i < 40; i++) { const p = (await st()).phase; if (p === 'finalReveal' && i === 2) await tv.screenshot({ path: out + '/tv-final-reveal.png' }); if (p === 'over') break; await tv.click('[data-host=next]').catch(() => {}); await tv.waitForTimeout(700); }
const e = await st(); console.log('end', e.phase, JSON.stringify(e.total), JSON.stringify(e.final.done));
const tom = Object.keys(e.total)[0];
ok(e.phase === 'over', 'the game ends after the final');
ok(e.total[tom] === total0 + 2500 * payAtLock && e.final.done[tom].mult === payAtLock, 'all in on 2,500, right at ×' + payAtLock + ': ' + (total0 + 2500 * payAtLock) + ' (got ' + e.total[tom] + ')');
console.log(checks.join('\n')); console.log(errors.length ? 'FAILED: ' + errors.join(' | ') : 'ok spin-final-e2e');
await b.close(); process.exit(errors.length ? 1 : 0);
