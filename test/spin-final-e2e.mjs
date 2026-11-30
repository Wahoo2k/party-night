// Spin & Solve final round in a local browser: TV, one phone and a bot. Jumps to the end of the last puzzle by editing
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
for (let i = 0; i < 60; i++) { const s = await st(); if (s && s.phase === 'finalPick') break; if (s?.phase === 'roundEnd' && i > 20) await tv.click('[data-host=next]').catch(() => {}); await tv.waitForTimeout(500); }
console.log('phase', (await st()).phase);
await tv.waitForTimeout(3500);
await tv.screenshot({ path: out + '/tv-final-pick.png' });
await me.waitForSelector('[data-f]');
for (const l of ['D', 'M', 'C', 'A']) await me.click(`[data-f="${l}"]`);
await me.screenshot({ path: out + '/p-final-letters.png' });
await me.click('[data-flock]');
await me.waitForSelector('#bf');
await me.screenshot({ path: out + '/p-final-bet.png' });
console.log('bet button off at first', await me.isDisabled('#bf [type=submit]'));
await me.click('[data-b]:last-child'); console.log('bet button on after All in', !(await me.isDisabled('#bf [type=submit]'))); await me.click('#bf [type=submit]');
for (let i = 0; i < 40; i++) { if ((await st()).phase === 'finalSolve') break; await tv.waitForTimeout(500); }
await me.waitForSelector('#fsol');
await tv.waitForTimeout(1500);
await me.screenshot({ path: out + '/p-final-solve.png' }); await tv.screenshot({ path: out + '/tv-final-solve.png' });
const s = await st(); const PZ = await tv.evaluate(async () => (await import('./js/games/spin.js')).PUZZLES);
console.log('answer button off at first', await me.isDisabled('#ff button'));
await me.type('#fsol', PZ[s.fz].a, { delay: 30 }); console.log('answer button on after typing', !(await me.isDisabled('#ff button'))); await me.click('#ff button');
for (let i = 0; i < 40; i++) { if ((await st()).phase === 'finalReveal') break; await tv.waitForTimeout(500); }
await tv.waitForTimeout(2500); await tv.screenshot({ path: out + '/tv-final-reveal1.png' });
await tv.waitForTimeout(5000); await tv.screenshot({ path: out + '/tv-final-reveal2.png' }); await me.screenshot({ path: out + '/p-final-result.png' });
for (let i = 0; i < 30; i++) { if ((await st()).phase === 'over') break; await tv.waitForTimeout(500); }
await tv.waitForTimeout(2500); await tv.screenshot({ path: out + '/tv-over-1.png' }); console.log('ceremony shown', await tv.$('.ceremony') !== null);
await tv.waitForTimeout(4000); await tv.screenshot({ path: out + '/tv-over-2.png' }); await tv.waitForTimeout(9000); await tv.screenshot({ path: out + '/tv-over-3.png' }); console.log('endscreen', await tv.evaluate(() => { const e = document.getElementById('endscreen'); return e ? [...e.querySelectorAll('.endcard,.nvline,.aftcards')].map(x => x.className + ':' + x.getBoundingClientRect().height + ':' + getComputedStyle(x).display).join(' | ') : 'none'; }));
const e = await st(); console.log('end', e.phase, JSON.stringify(e.total), JSON.stringify(e.final.done));
console.log('errors', errors);
await b.close();
