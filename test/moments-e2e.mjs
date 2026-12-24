// Game moments: in Inner Clock, a player who never stops the clock gets no time and their character turns sad.
import { open } from './_open.mjs';
const { b, tv, phones, errs, state, until } = await open('clock');
await until(() => state(s => s.phase === 'run'));
const { t: target, g: t0 } = await state(s => ({ t: s.rounds[0].target, g: s.goAt }));
const stopAt = async (p, ms) => { await tv.waitForTimeout(Math.max(0, t0 + ms - Date.now())); await p.dispatchEvent('#ckstop', 'pointerdown'); };
await stopAt(phones.Ana, target * 1000); await stopAt(phones.Raj, target * 1000 + 1200);   // Mia never stops
// The sad face lasts under two seconds, so watch for it from the moment the round ends (not after the reveal settles).
// The faces are pictures held in memory (blob: addresses), so compare with the page's own sad picture of Mia.
const sad = await until(() => tv.evaluate(async () => { const { avatarUrl } = await import(new URL('js/avatars.js', location.href)), n = +JSON.parse(localStorage.getItem('pg-host')).players.find(p => p.name === 'Mia').face[0].slice(1), i = [...document.querySelectorAll('[data-who]')].find(x => x.dataset.who === 'Mia'); return !!i && /avpop|avhop/.test(i.className) && i.querySelector('img').src === avatarUrl(n, 'sad'); }), 45000);
const ok = !!sad && !errs.length;
if (process.argv[2]) await tv.screenshot({ path: process.argv[2] + '/moment.png' });
console.log((ok ? 'ok' : 'FAIL') + ' moments-e2e ' + JSON.stringify({ sad: !!sad, errs })); await b.close(); process.exit(ok ? 0 : 1);
