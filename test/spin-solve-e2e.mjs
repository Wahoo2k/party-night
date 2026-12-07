// Spin & Solve "Solve it" in a local browser: TV, two phones and a bot. Run with the local server on :8765.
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
const join = async n => { const p = await ctx.newPage(); p.on('pageerror', e => errors.push(n + ' ' + e.message)); await p.setViewportSize({ width: 390, height: 800 }); await p.goto(base + 'play.html?local=1'); await p.fill('#code', code); await p.fill('#name', n); await p.click('#join'); await p.waitForSelector("text=You're in"); return p; };
const me = await join('Tom'); const ann = await join('Ann');
await tv.evaluate(() => document.querySelector('.gcard[data-game=spin]').click()); await tv.click('[data-host=start]');
const st = () => tv.evaluate(() => JSON.parse(localStorage.getItem('pg-host')).state);
for (let i = 0; i < 60; i++) { const s = await st(); if (s && s.phase === 'spin') break; await tv.waitForTimeout(500); }
for (let i = 0; i < 120; i++) { const pages = ctx.pages().slice(1); let busy = false; for (const pg of pages) if (await pg.$('.listenbar')) busy = true; if (!busy && i > 2) break; await tv.waitForTimeout(250); }   // the host finishes the rules first
await tv.waitForTimeout(3500);
await me.screenshot({ path: out + '/p-spin-me.png' }); await ann.screenshot({ path: out + '/p-spin-ann.png' }); await tv.screenshot({ path: out + '/tv-spin.png' });
for (const p of [me, ann]) { const pad = await p.$('#spinpad'); if (pad) await pad.click(); }
for (let i = 0; i < 20; i++) { if ((await st()).phase === 'call') break; await tv.waitForTimeout(500); }
await tv.waitForTimeout(1500);
await tv.screenshot({ path: out + '/tv-call.png' }); await ann.screenshot({ path: out + '/p-call-ann.png' });
await me.click('[data-solve]');
await me.waitForSelector('#sol');
const s = await st(); const PZ = await tv.evaluate(async () => (await import('./js/games/spin.js')).PUZZLES); const ans = PZ[s.puzzles[s.r]].a;
const sz = () => tv.evaluate(() => { const b = document.querySelector('.solvebox'), st = document.querySelector('.stage'); return b ? `${Math.round(b.getBoundingClientRect().width)}x${Math.round(b.getBoundingClientRect().height)} box ${b.offsetWidth}x${b.offsetHeight} stage ${st?.offsetWidth}x${st?.offsetHeight} t=${getComputedStyle(st).transform} app=${getComputedStyle(document.getElementById('app')).transform} body=${document.body.className.slice(0,60)}` : 'none'; });
const sizes = new Set(); await tv.waitForTimeout(600); sizes.add(await sz());
for (const ch of 'WRONG ONE AND A VERY LONG GUESS') { await me.type('#sol', ch); await tv.waitForTimeout(250); sizes.add(await sz()); }
console.log('box sizes while typing', [...sizes]);
await me.fill('#sol', ''); await me.type('#sol', 'WRONG ONE', { delay: 80 });
await tv.waitForTimeout(800);
const focused = await me.evaluate(() => document.activeElement?.id);
await tv.screenshot({ path: out + '/tv-solving.png' }); await ann.screenshot({ path: out + '/p-solving-ann.png' }); await me.screenshot({ path: out + '/p-solving-me.png' });
console.log('focus kept', focused, 'value', await me.inputValue('#sol'), 'tv text', await tv.textContent('.solvetext'));
await me.click('#sf button');
await tv.waitForTimeout(1500);
console.log('after wrong', (await st()).phase, JSON.stringify((await st()).missed));
await tv.screenshot({ path: out + '/tv-miss.png' }); await ann.screenshot({ path: out + '/p-miss-ann.png' }); await me.screenshot({ path: out + '/p-miss-me.png' });
await ann.click('[data-solve]'); await ann.waitForSelector('#sol'); await ann.type('#sol', ans, { delay: 40 }); await ann.click('#sf button');
await tv.waitForTimeout(2500);
const e = await st(); console.log('after right', e.phase, e.solvedBy, JSON.stringify(e.cash));
await tv.screenshot({ path: out + '/tv-solved.png' });
const st2 = await tv.waitForSelector('.standings', { timeout: 12000 }).then(() => true).catch(() => false);
console.log('standings after the puzzle', st2); if (st2) { await tv.waitForTimeout(1500); await tv.screenshot({ path: out + '/tv-standings.png' }); }
await tv.waitForTimeout(6000); console.log('then', (await st()).phase, (await st()).r);
console.log('errors', errors);
await b.close();
