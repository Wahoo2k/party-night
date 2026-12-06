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
await tv.click('[data-game=spin]'); await tv.click('[data-host=start]');
const st = () => tv.evaluate(() => JSON.parse(localStorage.getItem('pg-host')).state);
for (let i = 0; i < 60; i++) { const s = await st(); if (s && s.phase === 'spin') break; await tv.waitForTimeout(500); }
for (let i = 0; i < 120; i++) { const pages = ctx.pages().slice(1); let busy = false; for (const pg of pages) if (await pg.$('.listenbar')) busy = true; if (!busy && i > 2) break; await tv.waitForTimeout(250); }   // the host finishes the rules first
// jump to the end of the last puzzle
await tv.evaluate(() => { const h = JSON.parse(localStorage.getItem('pg-host')); const s = h.state; s.r = s.puzzles.length - 1; s.phase = 'roundEnd'; s.round += 5; s.deadline = Date.now() + 1500; const ids = Object.keys(s.total); s.total[ids[0]] = 2500; s.total[ids[1]] = 800; localStorage.setItem('pg-host', JSON.stringify(h)); });
await tv.reload();
// The final (as of 5 Dec): bets first, then five letters dealt to everyone on the TV and three more of your own, then the solve.
const checks = []; const ok = (c, m) => { checks.push((c ? 'ok: ' : 'FAIL: ') + m); if (!c) errors.push(m); };
for (let i = 0; i < 60; i++) { const s = await st(); if (s && s.phase === 'finalBet') break; if (s?.phase === 'roundEnd' && i > 20) await tv.click('[data-host=next]').catch(() => {}); await tv.waitForTimeout(500); }
ok((await st()).phase === 'finalBet', 'the final opens on the bets');
await me.waitForSelector('#bf');
await me.screenshot({ path: out + '/p-final-bet.png' });
ok(await me.isDisabled('#bf [type=submit]'), 'the bet button is off until there is an amount');
await me.click('#bf [data-b]:last-of-type'); ok(!(await me.isDisabled('#bf [type=submit]')), 'the bet button wakes up after All in'); await me.click('#bf [type=submit]');
for (let i = 0; i < 60; i++) { if ((await st()).phase === 'finalPick') break; await tv.waitForTimeout(500); }
ok((await st()).phase === 'finalPick', 'then the letters');
await tv.waitForTimeout(3500);
await tv.screenshot({ path: out + '/tv-final-pick.png' });
const shared = (await st()).final.shared || [];
ok(shared.length === 5 && shared.filter(l => 'AEIOU'.includes(l)).length === 1, 'five letters for everyone: four consonants and a vowel (' + shared.join(' ') + ')');
await me.waitForSelector('[data-fl]');
ok(await me.isDisabled('[data-flock]'), 'the lock button is off until three letters are picked');
const free = await me.$$eval('[data-fl]:not([disabled])', els => els.map(e => e.dataset.fl));
ok(shared.every(l => !free.includes(l)), 'the dealt letters cannot be picked again');
for (const l of free.slice(0, 3)) await me.click(`[data-fl="${l}"]`);
await me.screenshot({ path: out + '/p-final-letters.png' });
ok(!(await me.isDisabled('[data-flock]')), 'the lock button wakes up at three'); await me.click('[data-flock]');
for (let i = 0; i < 40; i++) { if ((await st()).phase === 'finalSolve') break; await tv.waitForTimeout(500); }
await me.waitForSelector('#fsol');
await tv.waitForTimeout(1500);
await me.screenshot({ path: out + '/p-final-solve.png' }); await tv.screenshot({ path: out + '/tv-final-solve.png' });
const s = await st(); const PZ = await tv.evaluate(async () => (await import('./js/games/spin.js')).PUZZLES);
ok(await me.isDisabled('#ff button'), 'the answer button is off until something is typed');
await me.type('#fsol', PZ[s.fz].a, { delay: 30 }); ok(!(await me.isDisabled('#ff button')), 'the answer button wakes up after typing'); await me.click('#ff button');
for (let i = 0; i < 40; i++) { if ((await st()).phase === 'finalReveal') break; await tv.waitForTimeout(500); }
await tv.waitForTimeout(2500); await tv.screenshot({ path: out + '/tv-final-reveal1.png' });
await tv.waitForTimeout(5000); await tv.screenshot({ path: out + '/tv-final-reveal2.png' }); await me.screenshot({ path: out + '/p-final-result.png' });
for (let i = 0; i < 30; i++) { if ((await st()).phase === 'over') break; await tv.waitForTimeout(500); }
await tv.waitForTimeout(2500); await tv.screenshot({ path: out + '/tv-over-1.png' }); console.log('ceremony shown', await tv.$('.ceremony') !== null);
await tv.waitForTimeout(4000); await tv.screenshot({ path: out + '/tv-over-2.png' }); await tv.waitForTimeout(9000); await tv.screenshot({ path: out + '/tv-over-3.png' }); console.log('endscreen', await tv.evaluate(() => { const e = document.getElementById('endscreen'); return e ? [...e.querySelectorAll('.endcard,.nvline,.aftcards')].map(x => x.className + ':' + x.getBoundingClientRect().height + ':' + getComputedStyle(x).display).join(' | ') : 'none'; }));
const e = await st(); console.log('end', e.phase, JSON.stringify(e.total), JSON.stringify(e.final.done));
const tom = Object.keys(e.total)[0];
ok(e.phase === 'over', 'the game ends after the final');
ok(e.total[tom] === 5000, 'all in on 2,500 and right: 5,000 (got ' + e.total[tom] + ')');
console.log(checks.join('\n')); console.log(errors.length ? 'FAILED: ' + errors.join(' | ') : 'ok spin-final-e2e');
await b.close(); process.exit(errors.length ? 1 : 0);
