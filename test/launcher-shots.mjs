// Screenshots of the TV launcher with a night's tally and a "played most" row, at TV size. Local server on :8765.
import { chromium, CHROME } from '../tools/pw.mjs';
const base = (process.env.BASE || 'http://localhost:8765/');
const out = process.argv[2] || '/tmp';
const w = +(process.argv[3] || 1920), h = +(process.argv[4] || 1080);
const b = await chromium.launch({ executablePath: CHROME });
const ctx = await b.newContext({ viewport: { width: w, height: h } });
const errors = [];
const tv = await ctx.newPage(); tv.on('pageerror', e => errors.push(e.message + ' @ ' + (e.stack || '').split('\n').slice(1, 3).join(' ')));
await tv.goto(base + 'tv.html?local=1'); await tv.waitForSelector('.code');
await tv.click('[data-host=addbot]'); await tv.waitForTimeout(1000); console.log(await tv.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('pg-host') || '{}')).join(',')));
await tv.evaluate(() => {
  const hst = JSON.parse(localStorage.getItem('pg-host') || '{}');
  hst.tally = { games: [{ game: 'Spin & Solve', winners: ['Big Poppa'] }], by: { 'Big Poppa': { wins: 1, podiums: 1, games: 1, last: 0, pts: 3 }, Ava: { wins: 0, podiums: 1, games: 1, last: 1, pts: 2 } } };
  hst.played = { spin: 4, fib: 3, trivia: 2, straightface: 2, bomb: 1 };
  localStorage.setItem('pg-host', JSON.stringify(hst));
});
await tv.reload(); await tv.waitForTimeout(6000); await tv.screenshot({ path: out + '/l-first.png' }); console.log(await tv.evaluate(() => document.body.className + ' | ' + document.querySelector('#app')?.textContent.slice(0, 200)));
await tv.screenshot({ path: out + '/l-top.png' });
await tv.hover('[data-game=straight]').catch(() => {}); await tv.waitForTimeout(500); await tv.screenshot({ path: out + '/l-straight.png' });
await tv.evaluate(() => [...document.querySelectorAll('.gcard')].pop()?.focus());   // the rows glide to the last one (17 Dec: the column is moved, not scrolled)
await tv.waitForTimeout(800);
await tv.screenshot({ path: out + '/l-bottom.png' });
const sizes = await tv.evaluate(() => ({ doc: document.documentElement.scrollHeight, body: document.body.scrollHeight, win: innerHeight, scrollers: [...document.querySelectorAll('*')].filter(e => e.scrollHeight > e.clientHeight + 50 && getComputedStyle(e).overflowY !== 'visible').map(e => `${e.tagName}.${e.className}#${e.id} ${e.scrollHeight}/${e.clientHeight}`).slice(0, 8) }));
console.log(JSON.stringify(sizes));
console.log('errors', errors);
await b.close();
