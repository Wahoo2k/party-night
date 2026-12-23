// A mistake in one game must not end the game night: errors are planted in Real or Rubbish, one kind at a time, and each
// time the TV must say so and offer a way on, the phones must keep working and the scores must stay.
import { readFileSync } from 'node:fs';
import { open } from './_open.mjs';
import { listened } from './_setup.mjs';
const out = process.argv[2];
let src = readFileSync(new URL('../js/games/fib.js', import.meta.url), 'utf8');
for (const [fn, kind] of [['tick', 'tick'], ['tvView', 'view'], ['renderTV', 'draw'], ['hostAct', 'next'], ['phoneView', 'phone']]) {
  const re = new RegExp(`(\\nexport function ${fn}\\([^\\n]*\\)\\s*\\{)`); if (!re.test(src)) throw new Error('no ' + fn + ' in fib.js');
  src = src.replace(re, `$1 if (globalThis.__boom === '${kind}') { ${kind === 'tick' ? 's.phase = "half";' : ''} throw new Error('planted ${kind}'); }`);
}
const { b, tv, phones, errs, state, until } = await open('fib', undefined, undefined, ctx => ctx.route(/js\/games\/fib\.js/, r => r.fulfill({ contentType: 'text/javascript', body: src })));
const fails = [], check = (ok, what) => { if (!ok) fails.push(what); };
const boom = k => tv.evaluate(k => { globalThis.__boom = k; }, k), step = () => state(s => s.phase + s.round + '/' + s.n);
const bar = () => tv.evaluate(() => { const e = document.getElementById('gamefault'); return e ? e.innerText.replace(/\s+/g, ' ') : ''; });
const clear = () => tv.evaluate(() => { globalThis.__boom = ''; });
const next = async () => { const was = await step(); await until(async () => { if (await step() !== was) return true; await tv.evaluate(() => (document.querySelector('#gamefault button[data-host=next]') || document.querySelector('[data-host=next]'))?.click()); await tv.waitForTimeout(700); }, 15000); return await step() !== was; };
await listened(phones.Ana); await tv.waitForTimeout(500);

await boom('tick'); check(await until(bar, 8000), 'clock error: no message'); check(await state(s => s.phase !== 'half'), 'clock error: half-done step kept');
if (out) await tv.screenshot({ path: out + '-tick.png' });
check(await next(), 'clock error: Next did not move on'); await clear(); check(await until(async () => !(await bar()), 6000), 'clock error: message stayed after recovery');

for (const kind of ['draw', 'view']) {
  await until(() => state(s => s.phase === 'ask'), 1000) || await next();
  await boom(kind); await next(); check(/Next/.test(await bar()), kind + ' error: no Next offered');
  check(!(await tv.evaluate(() => /TRUE/.test(document.querySelector('.stage')?.innerText || ''))), kind + ' error: old screen left up');
  if (out) await tv.screenshot({ path: out + `-${kind}.png` });
  check(await next(), kind + ' error: Next did not move on'); await clear(); check(await next() && !(await bar()), kind + ' error: message stayed after recovery');
}
const score = JSON.stringify(await state((s, by) => by(s.scores)));
await boom('phone'); await next(); check(!/undefined/.test(await tv.evaluate(() => document.body.innerText)), 'phone error reached the TV'); await clear();
await tv.waitForTimeout(1600); check(await phones.Ana.evaluate(() => document.body.innerText.length > 40), 'phones did not come back');
await boom('next'); await until(async () => { await tv.evaluate(() => document.querySelector('.stage [data-host=next],[data-host=next]')?.click()); await tv.waitForTimeout(500); return /All games/.test(await bar()); }, 12000);
check(/All games/.test(await bar()), 'Next error: no way back to the games'); if (out) await tv.screenshot({ path: out + '-next.png' });
check(!!(await state(s => 1)), 'Next error: game lost'); await tv.click('#gamefault button'); check(await until(async () => !(await state(s => 1)), 4000), 'All games did not leave the game');
check(!(await bar()), 'message stayed on the menu');
// Each planted error is reported once, and nothing else broke.
for (const k of ['tick', 'draw', 'view', 'phone', 'next']) check(errs.filter(e => e.includes('planted ' + k)).length === 1, `${k}: reported ${errs.filter(e => e.includes('planted ' + k)).length} times`);
const other = errs.filter(e => !e.includes('planted')); check(!other.length, 'other errors: ' + other.join('; '));
console.log(fails.length ? 'FAIL fault-e2e ' + fails.join(' | ') : 'ok fault-e2e', score); await b.close(); process.exit(fails.length ? 1 : 0);
