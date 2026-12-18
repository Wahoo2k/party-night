// Hint Squad (it holds the old One Word game since 5 Dec) with real phones: the guesser picks a hint card, two clue-givers type the same clue (one echo card ×2, a point off), a third is plain, a giver predicts, the guesser gets it right.
import { chromium, CHROME } from '../tools/pw.mjs';
import { ownEverything } from './_setup.mjs';
const base = (process.env.BASE || 'http://localhost:8765/'), errs = [], out = process.argv[2];
const b = await chromium.launch({ executablePath: CHROME });
const ctx = await b.newContext({ viewport: { width: 960, height: 540 } }); await ownEverything(ctx); const tv = await ctx.newPage(); tv.on('pageerror', e => errs.push('tv ' + e.message));
await tv.goto(base + 'tv.html?local=1&lite=1'); await tv.waitForSelector('.code'); const code = (await tv.textContent('.code')).trim();
const phones = {};
for (const n of ['Ana', 'Raj', 'Mia', 'Lee']) { const p = await ctx.newPage(); await p.setViewportSize({ width: 390, height: 800 }); p.on('pageerror', e => errs.push(n + ' ' + e.message)); await p.goto(base + 'play.html?local=1'); await p.fill('#code', code); await p.fill('#name', n); await p.click('#join'); phones[n] = p; }
await tv.waitForTimeout(500);
await tv.evaluate(() => document.querySelector('.gcard[data-game=crew]').click()); await tv.waitForTimeout(700);
await tv.click('[data-host=start]'); await tv.waitForTimeout(500); if (await tv.$('[data-host=start]')) await tv.click('[data-host=start]');
for (const p of Object.values(phones)) { await p.waitForTimeout(300); const r = await p.$('#rdy'); if (r) await r.click(); }
const st = () => tv.evaluate(() => { const h = JSON.parse(localStorage.getItem('pg-host')), s = h.state; return s ? { ph: s.phase, word: s.words[s.i], guesser: h.players.find(p => p.pid === s.order[s.i % s.order.length]).name, hits: s.hits, pts: s.pts, hint: s.hint, settled: s.settled } : null; });
let t0 = Date.now(); while (!(await st()) && Date.now() - t0 < 30000) await tv.waitForTimeout(200);
await tv.waitForTimeout(3500);
const s0 = await st(), givers = Object.keys(phones).filter(n => n !== s0.guesser);
const tvHidesWord = !(await tv.evaluate(w => document.body.innerText.includes(w), s0.word));
const guesserBlind = !(await phones[s0.guesser].evaluate(w => document.body.innerText.includes(w), s0.word));
await phones[s0.guesser].waitForSelector('[data-k=first]'); if (out) await phones[s0.guesser].screenshot({ path: out + '-phone-hint.png' }); await phones[s0.guesser].click('[data-k=first]'); await tv.waitForTimeout(600); if (out) await phones[s0.guesser].screenshot({ path: out + '-phone-hint2.png' }); await tv.waitForTimeout(900);
const hintOnTv = await tv.evaluate(() => document.querySelector('.owhint:not(.wait) b')?.textContent || '');
if (out) await tv.screenshot({ path: out + '-clue.png' });
const clues = ['Zzyzx', 'zzyzx', 'Qwfp'];
for (let i = 0; i < 3; i++) { const p = phones[givers[i]]; await p.waitForSelector('#owi'); await p.fill('#owi', clues[i]); await p.click('#owf button'); await tv.waitForTimeout(300); }
t0 = Date.now(); while ((await st()).ph !== 'guess' && Date.now() - t0 < 10000) await tv.waitForTimeout(100);
await tv.waitForTimeout(1500); if (out) { await tv.screenshot({ path: out + '-guess.png' }); await phones[s0.guesser].screenshot({ path: out + '-phone.png' }); }
await phones[givers[0]].waitForSelector('[data-yes="1"]'); if (out) await phones[givers[0]].screenshot({ path: out + '-phone-predict.png' }); await phones[givers[0]].click('[data-yes="1"]'); await tv.waitForTimeout(500);
const seen = await phones[s0.guesser].$$eval('.owlist span', els => els.map(e => e.textContent));
await phones[s0.guesser].fill('#owi', s0.word); await phones[s0.guesser].click('#owf button');
t0 = Date.now(); while (!(await st()).settled && Date.now() - t0 < 20000) await tv.waitForTimeout(100);
await tv.waitForTimeout(700); if (out) await tv.screenshot({ path: out + '-result.png' });
const end = await st(), echo = await tv.evaluate(() => document.querySelectorAll('.owclue.echo').length), called = await tv.evaluate(() => document.querySelector('.owcalled')?.textContent || '');
const ok = tvHidesWord && guesserBlind && JSON.stringify(seen) === '["Zzyzx ×2","Qwfp"]' && end.hits === 1 && end.pts === 2 && echo === 1 && hintOnTv === 'Starts with ' + s0.word[0].toUpperCase() && called.includes(givers[0]) && !errs.length;
console.log(ok ? 'ok crew-e2e' : 'FAIL', JSON.stringify({ tvHidesWord, guesserBlind, hintOnTv, seen, hits: end.hits, pts: end.pts, echo, called, errs }));
await b.close(); process.exit(ok ? 0 : 1);
