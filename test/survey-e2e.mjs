// Waiting-room survey in a local browser: two phones answer the first question in the lobby, then Crowd Pleaser should
// open with that question. Run with the local server on :8765.
import { chromium, CHROME } from '../tools/pw.mjs';
const base = (process.env.BASE || 'http://localhost:8765/');
const out = process.argv[2] || '/tmp';
const b = await chromium.launch({ executablePath: CHROME });
const ctx = await b.newContext({ viewport: { width: 1280, height: 720 } });
const errors = [];
const tv = await ctx.newPage(); tv.on('pageerror', e => errors.push('tv ' + e.message));
await tv.goto(base + 'tv.html?local=1&plainbots=1'); await tv.waitForSelector('.code');
await tv.evaluate(() => localStorage.clear()); await tv.reload(); await tv.waitForSelector('.code'); await tv.waitForTimeout(4000);
const code = (await tv.textContent('.code')).trim();
const join = async n => { const p = await ctx.newPage(); p.on('pageerror', e => errors.push(n + ' ' + e.message)); await p.setViewportSize({ width: 390, height: 800 }); await p.goto(base + 'play.html?local=1'); await p.fill('#code', code); await p.fill('#name', n); await p.click('#join'); await p.waitForSelector("text=You're in"); return p; };
const tom = await join('Tom'), ann = await join('Ann');
// Folded to one line until tapped (8 Dec, C065).
await tom.waitForSelector('.survey .svopen', { timeout: 10000 }); await tom.screenshot({ path: out + '/sv-folded.png' });
const folded = await tom.evaluate(() => document.querySelector('.survey').getBoundingClientRect().height); console.log('folded height', folded); if (folded > 70) throw new Error('survey not folded: ' + folded);
await tom.click('.survey .svopen'); await tom.waitForSelector('.survey #svt', { timeout: 5000 });
const q = await tom.textContent('.survey label'); console.log('question', q);
console.log('send off before typing', await tom.isDisabled('.survey [type=submit]'));
await tom.type('#svt', 'Pepperoni', { delay: 20 });
await tom.screenshot({ path: out + '/sv-tom.png' });
await tom.click('.survey [type=submit]');
await ann.click('.survey .svopen'); await ann.waitForSelector('.survey #svt'); await ann.fill('#svt', 'Cheese'); await ann.click('.survey [type=submit]');
await tom.waitForTimeout(800); console.log('next question for Tom', await tom.textContent('.survey label'));
const h = await tv.evaluate(() => JSON.parse(localStorage.getItem('pg-host')));
console.log('tv kept', JSON.stringify(h.survey));
await tv.evaluate(() => document.querySelector('.gcard[data-game=crowd]').click()); await tv.click('[data-host=start]');
for (let i = 0; i < 60; i++) { const x = await tv.evaluate(() => JSON.parse(localStorage.getItem('pg-host'))); if (x.state) { const first = x.state.qs[0], ans = Object.keys(h.survey || {}).map(Number); console.log('crowd first question', first, 'answered', ans, 'match', ans.includes(first)); break; } await tv.waitForTimeout(500); }
console.log('errors', errors); await b.close();
