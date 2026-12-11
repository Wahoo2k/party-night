// Game moments: in Inner Clock, a player who never stops the clock gets no time and their character turns sad.
import { open } from './_open.mjs';
const { b, tv, phones, errs, state, until } = await open('clock');
await until(() => state(s => s.phase === 'run'));
const { t: target, g: t0 } = await state(s => ({ t: s.rounds[0].target, g: s.goAt }));
const stopAt = async (p, ms) => { await tv.waitForTimeout(Math.max(0, t0 + ms - Date.now())); await p.dispatchEvent('#ckstop', 'pointerdown'); };
await stopAt(phones.Ana, target * 1000); await stopAt(phones.Raj, target * 1000 + 1200);   // Mia never stops
// The sad face lasts under two seconds, so watch for it from the moment the round ends (not after the reveal settles).
const sad = await until(() => tv.evaluate(() => { const i = [...document.querySelectorAll('[data-who]')].find(x => x.dataset.who === 'Mia'); return !!i && /avpop|avhop/.test(i.className) && decodeURIComponent(i.querySelector('img').src).includes('avatar sad'); }), 45000);
const ok = !!sad && !errs.length;
if (process.argv[2]) await tv.screenshot({ path: process.argv[2] + '/moment.png' });
console.log((ok ? 'ok' : 'FAIL') + ' moments-e2e ' + JSON.stringify({ sad: !!sad, errs })); await b.close(); process.exit(ok ? 0 : 1);
