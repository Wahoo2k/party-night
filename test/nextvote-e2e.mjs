// Next-game vote in a local browser: TV, two phones and a bot. Ends a Spin & Solve game by editing the TV's saved
// state, then votes from one phone and picks from the Picker's phone. Run with the local server on :8765.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const base = 'http://localhost:8765/';
const out = process.argv[2] || '/tmp';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const ctx = await b.newContext({ viewport: { width: 1280, height: 720 } });
const errors = [];
const tv = await ctx.newPage(); tv.on('pageerror', e => errors.push('tv ' + e.message));
await tv.goto(base + 'tv.html?local=1&plainbots=1'); await tv.waitForSelector('.code');
await tv.evaluate(() => localStorage.clear()); await tv.reload(); await tv.waitForSelector('.code'); await tv.waitForTimeout(4000);
const code = (await tv.textContent('.code')).trim();
const join = async n => { const p = await ctx.newPage(); p.on('pageerror', e => errors.push(n + ' ' + e.message)); await p.setViewportSize({ width: 390, height: 800 }); await p.goto(base + 'play.html?local=1'); await p.fill('#code', code); await p.fill('#name', n); await p.click('#join'); await p.waitForSelector("text=You're in"); return p; };
const tom = await join('Tom'), ann = await join('Ann');
await tv.click('[data-host=addbot]'); await tv.evaluate(() => document.querySelector('.gcard[data-game=spin]').click()); await tv.click('[data-host=start]');
const host = () => tv.evaluate(() => JSON.parse(localStorage.getItem('pg-host')));
for (let i = 0; i < 80; i++) { const h = await host(); if (h.state?.phase === 'spin') break; await tv.waitForTimeout(500); }
await tv.evaluate(() => { const h = JSON.parse(localStorage.getItem('pg-host')); h.state.phase = 'over'; h.state.round += 9; h.state.deadline = 0; localStorage.setItem('pg-host', JSON.stringify(h)); });
await tv.reload();
await tv.waitForSelector('.after', { timeout: 20000 });
await tom.waitForSelector('.nextvote', { timeout: 15000 }); await ann.waitForSelector('.nextvote', { timeout: 15000 });
const tomPicks = await tom.$('.nextvote.picker') !== null;
const picker = tomPicks ? tom : ann, voter = tomPicks ? ann : tom;
console.log('picker is', tomPicks ? 'Tom' : 'Ann', '| options', await voter.$$eval('[data-nv]', e => e.map(x => x.dataset.nv)));
await tv.screenshot({ path: out + '/nv-tv-0.png' }); await voter.screenshot({ path: out + '/nv-voter.png' }); await picker.screenshot({ path: out + '/nv-picker.png' });
const opts = await voter.$$eval('[data-nv]', e => e.map(x => x.dataset.nv));
await voter.click(`[data-nv="${opts[1]}"]`);
await tv.waitForTimeout(1500);
console.log('tv votes', await tv.$$eval('.vcount', e => e.map(x => x.textContent)), '| clock', await tv.textContent('#nvclock').catch(() => '-'));
await tv.screenshot({ path: out + '/nv-tv-1.png' }); await picker.screenshot({ path: out + '/nv-picker-1.png' });
await picker.click(`[data-nv="${opts[2] || opts[1]}"]`);
await tv.waitForTimeout(2000);
const h = await host(); console.log('after pick: game', h.gameId, 'screen', h.screen, 'state', h.state?.phase || null, '| wanted', opts[2] || opts[1]);
console.log('errors', errors); await b.close();
